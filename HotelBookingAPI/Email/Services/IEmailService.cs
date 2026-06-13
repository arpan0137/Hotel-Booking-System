namespace HotelBookingAPI.Email.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string to, string subject, string htmlContent);
        Task SendTemplateEmailAsync(string to, string subject, string templateName, Dictionary<string, string> placeholders);
    }
}
