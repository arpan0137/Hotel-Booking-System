namespace HotelBookingAPI.Models;

public class User
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "user"; // user | hotel_admin | super_admin
    public string Status { get; set; } = "approved"; // approved | pending | rejected
}
