using HotelBookingAPI.Models.DTOs;

namespace HotelBookingAPI.Services
{
    public interface IAuthService
    {
        Task<bool> RegisterUserAsync(RegisterDTO dto);
        Task<bool> RegisterHotelAdminAsync(RegisterDTO dto);
    }
}
