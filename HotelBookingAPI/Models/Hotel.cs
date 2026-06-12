namespace HotelBookingAPI.Models;

public class Hotel
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public decimal PricePerNight { get; set; }
    public int AvailableRooms { get; set; }

    // New Fields
    public Guid? OwnerId { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Amenities { get; set; } = string.Empty; // Comma separated
    public string ImageUrl { get; set; } = string.Empty;
    public int StarCategory { get; set; } = 3;
    public double Rating { get; set; } = 4.0;
    public int ReviewCount { get; set; } = 0;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Navigation Property
    public User? Owner { get; set; }
    public List<HotelImage> Images { get; set; } = new();
    public List<Review> Reviews { get; set; } = new();
    public List<Booking> Bookings { get; set; } = new();
    public List<RoomCategory> RoomCategories { get; set; } = new();
}
