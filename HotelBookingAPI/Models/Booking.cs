namespace HotelBookingAPI.Models;

public class Booking
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid HotelId { get; set; }
    public Hotel? Hotel { get; set; }

    public Guid UserId { get; set; }
    public User? User { get; set; }

    public Guid? RoomCategoryId { get; set; }
    public RoomCategory? RoomCategory { get; set; }

    public DateTime CheckInDate { get; set; }
    public DateTime CheckOutDate { get; set; }
    
    public int NumberOfRooms { get; set; } = 1;
    public decimal TotalPrice { get; set; }
    
    public string Status { get; set; } = "Pending"; // Pending, Confirmed, Cancelled, Completed

    public decimal RefundAmount { get; set; } = 0;

    public string? RazorpayOrderId { get; set; }
    public string? RazorpayPaymentId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
