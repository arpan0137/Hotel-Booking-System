using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using HotelBookingAPI.Email.Configuration;
using HotelBookingAPI.Email.Models;
using Microsoft.Extensions.Options;

namespace HotelBookingAPI.Email.Services
{
    public class ResendEmailService : IEmailService
    {
        private readonly ResendSettings _settings;
        private readonly ILogger<ResendEmailService> _logger;
        private readonly IWebHostEnvironment _env;
        private readonly HttpClient _httpClient;

        private const string ResendApiUrl = "https://api.resend.com/emails";

        public ResendEmailService(
            IOptions<ResendSettings> settings,
            ILogger<ResendEmailService> logger,
            IWebHostEnvironment env,
            HttpClient httpClient)
        {
            _settings = settings.Value;
            _logger = logger;
            _env = env;
            _httpClient = httpClient;
        }

        public async Task SendEmailAsync(string to, string subject, string htmlContent)
        {
            if (!_settings.IsConfigured)
            {
                LogMockEmail(to, subject, htmlContent);
                return;
            }

            ValidateSenderConfig();

            try
            {
                var emailRequest = new ResendEmailRequest
                {
                    From = _settings.FormattedFrom,
                    To = new List<string> { to },
                    Subject = subject,
                    Html = htmlContent
                };

                var request = new HttpRequestMessage(HttpMethod.Post, ResendApiUrl);
                request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _settings.ApiKey);

                var json = JsonSerializer.Serialize(emailRequest);
                request.Content = new StringContent(json, Encoding.UTF8, "application/json");

                _logger.LogInformation("Sending email → To: {To} | Subject: {Subject} | From: {From}", 
                    to, subject, _settings.FormattedFrom);

                var response = await _httpClient.SendAsync(request);

                if (!response.IsSuccessStatusCode)
                {
                    var errorBody = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Resend API error → Status: {Status} | Body: {Body}", 
                        response.StatusCode, errorBody);
                    throw new HttpRequestException($"Resend API returned {response.StatusCode}: {errorBody}");
                }

                _logger.LogInformation("Email sent successfully → To: {To} | Subject: {Subject}", to, subject);
            }
            catch (HttpRequestException)
            {
                throw; // already logged above
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected error sending email to {To}", to);
                throw;
            }
        }

        public async Task SendTemplateEmailAsync(
            string to,
            string subject,
            string templateName,
            Dictionary<string, string> placeholders)
        {
            try
            {
                var templatePath = Path.Combine(
                    _env.ContentRootPath, "Email", "Templates", $"{templateName}.html");

                if (!File.Exists(templatePath))
                {
                    _logger.LogError("Email template not found: {Path}", templatePath);
                    throw new FileNotFoundException($"Template '{templateName}' not found.", templatePath);
                }

                var html = await File.ReadAllTextAsync(templatePath);

                // Replace all {{placeholder}} tokens with their values
                foreach (var (key, value) in placeholders)
                {
                    html = html.Replace($"{{{{{key}}}}}", value);
                }

                await SendEmailAsync(to, subject, html);
            }
            catch (Exception ex) when (ex is not FileNotFoundException && ex is not HttpRequestException)
            {
                _logger.LogError(ex, "Error rendering template '{Template}' for {To}", templateName, to);
                throw;
            }
        }

        // ─── Private helpers ──────────────────────────────────────────────────────

        private void LogMockEmail(string to, string subject, string htmlContent)
        {
            _logger.LogInformation(
                "\n╔══════════════════════════════════════════════════╗\n" +
                "║            [RESEND EMAIL - MOCK MODE]            ║\n" +
                "║  (Set Resend:ApiKey in config to send real mail) ║\n" +
                "╠══════════════════════════════════════════════════╣\n" +
                "║  From   : {From}\n" +
                "║  To     : {To}\n" +
                "║  Subject: {Subject}\n" +
                "╚══════════════════════════════════════════════════╝",
                _settings.FormattedFrom.Length > 0 ? _settings.FormattedFrom : "onboarding@resend.dev",
                to,
                subject);
        }

        private void ValidateSenderConfig()
        {
            if (string.IsNullOrWhiteSpace(_settings.FromEmail))
            {
                throw new InvalidOperationException(
                    "Resend:FromEmail is not configured. " +
                    "Set it to 'onboarding@resend.dev' for development or your verified domain email for production.");
            }
        }
    }
}
