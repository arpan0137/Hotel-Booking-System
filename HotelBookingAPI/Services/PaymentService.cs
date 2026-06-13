using HotelBookingAPI.Data;
using HotelBookingAPI.Email.Services;
using HotelBookingAPI.Models;
using Microsoft.EntityFrameworkCore;
using Razorpay.Api;

namespace HotelBookingAPI.Services
{
    public class PaymentService : IPaymentService
    {
        private readonly HotelDbContext _context;
        private readonly IConfiguration _config;
        private readonly IEmailService _emailService;
        private readonly ILogger<PaymentService> _logger;

        public PaymentService(
            HotelDbContext context,
            IConfiguration config,
            IEmailService emailService,
            ILogger<PaymentService> logger)
        {
            _context = context;
            _config = config;
            _emailService = emailService;
            _logger = logger;
        }

        public async Task<Booking?> VerifyPaymentAsync(string orderId, string paymentId, string signature)
        {
            var keySecret = _config["Razorpay:KeySecret"];
            if (string.IsNullOrEmpty(keySecret))
            {
                _logger.LogError("Razorpay KeySecret is not configured.");
                throw new InvalidOperationException("Razorpay is not configured.");
            }

            // Verify Signature
            Dictionary<string, string> attributes = new Dictionary<string, string>
            {
                { "razorpay_order_id", orderId },
                { "razorpay_payment_id", paymentId },
                { "razorpay_signature", signature }
            };

            Utils.verifyPaymentSignature(attributes);

            var booking = await _context.Bookings
                .Include(b => b.User)
                .Include(b => b.Hotel)
                .FirstOrDefaultAsync(b => b.RazorpayOrderId == orderId);

            if (booking == null) return null;

            booking.Status = "Confirmed";
            booking.RazorpayPaymentId = paymentId;
            await _context.SaveChangesAsync();

            // Send Payment Success Email asynchronously
            _ = Task.Run(async () =>
            {
                try
                {
                    if (booking.User != null)
                    {
                        await _emailService.SendTemplateEmailAsync(booking.User.Email, "Payment Received Successfully! 💳", "PaymentSuccess", new Dictionary<string, string>
                        {
                            { "userName", booking.User.Name },
                            { "paymentId", paymentId },
                            { "orderId", orderId },
                            { "amount", booking.TotalPrice.ToString("N2") }
                        });
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to send PaymentSuccess email for Booking {BookingId}", booking.Id);
                }
            });

            return booking;
        }
    }
}
