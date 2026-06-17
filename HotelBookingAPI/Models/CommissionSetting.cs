namespace HotelBookingAPI.Models;

public class CommissionSetting
{
    public int Id { get; set; }
    public decimal Rate { get; set; } = 10.00m; // percentage, e.g. 10.00 = 10%
    public bool IsActive { get; set; } = true;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public Guid? UpdatedByUserId { get; set; }
    public User? UpdatedByUser { get; set; }
}
