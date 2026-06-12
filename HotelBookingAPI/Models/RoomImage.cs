namespace HotelBookingAPI.Models;

public class RoomImage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid RoomCategoryId { get; set; }
    public RoomCategory? RoomCategory { get; set; }

    public string ImageUrl { get; set; } = string.Empty;
    public string PublicId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
