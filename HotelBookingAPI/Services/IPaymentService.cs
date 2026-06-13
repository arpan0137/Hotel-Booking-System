using HotelBookingAPI.Models;

namespace HotelBookingAPI.Services
{
    public interface IPaymentService
    {
        Task<Booking?> VerifyPaymentAsync(string orderId, string paymentId, string signature);
    }
}
