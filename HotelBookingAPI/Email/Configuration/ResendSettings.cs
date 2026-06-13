using System.ComponentModel.DataAnnotations;

namespace HotelBookingAPI.Email.Configuration
{
    /// <summary>
    /// Resend email provider configuration.
    /// 
    /// Configuration sources (highest priority first — ASP.NET Core default order):
    ///   1. Environment variables  →  Resend__ApiKey, Resend__FromEmail, Resend__FromName
    ///   2. User Secrets (Development only)
    ///   3. appsettings.Development.json
    ///   4. appsettings.json
    ///
    /// To switch from Resend test sender to a verified custom domain, update ONLY
    /// FromEmail and FromName in configuration — zero code changes required.
    ///
    /// Development (Resend test sender — no domain verification needed):
    ///   ApiKey  : your Resend API key from https://resend.com/api-keys
    ///   FromEmail: onboarding@resend.dev
    ///   FromName : HotelLux
    ///
    /// Production (after domain verification at https://resend.com/domains):
    ///   ApiKey  : your production Resend API key (via env var)
    ///   FromEmail: noreply@yourdomain.com
    ///   FromName : HotelLux
    /// </summary>
    public class ResendSettings
    {
        public const string SectionName = "Resend";

        /// <summary>Resend API key. Set via User Secrets or environment variable in production.</summary>
        public string ApiKey { get; set; } = string.Empty;

        /// <summary>
        /// Sender email address.
        /// Development: "onboarding@resend.dev" (Resend test sender, no domain needed).
        /// Production: "noreply@yourdomain.com" (requires domain verification on Resend).
        /// </summary>
        [EmailAddress]
        public string FromEmail { get; set; } = string.Empty;

        /// <summary>Sender display name shown in email clients.</summary>
        public string FromName { get; set; } = string.Empty;

        /// <summary>Returns the fully formatted "From" header value.</summary>
        public string FormattedFrom => string.IsNullOrEmpty(FromName)
            ? FromEmail
            : $"{FromName} <{FromEmail}>";

        /// <summary>True if a real Resend API key is configured.</summary>
        public bool IsConfigured => !string.IsNullOrWhiteSpace(ApiKey);
    }
}
