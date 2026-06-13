using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;

namespace HotelBookingAPI.Services
{
    public interface IBookingService
    {
        Task<Booking?> CreateBookingAsync(Guid userId, BookingRequestDto request);
        Task<Booking?> CancelBookingAsync(Guid userId, Guid bookingId);
        Task<Booking?> UpdateBookingStatusAsync(Guid adminUserId, string role, Guid bookingId, string newStatus);
    }
}
