namespace HotelBookingAPI.Models;

public class RoomCategory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid HotelId { get; set; }
    public Hotel? Hotel { get; set; }

    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string BedType { get; set; } = string.Empty;
    public string ViewType { get; set; } = string.Empty;
    public int RoomSizeSqFt { get; set; }
    public decimal PricePerNight { get; set; }
    public int Capacity { get; set; } = 2;
    public string Amenities { get; set; } = string.Empty;
    public int TotalRooms { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public List<RoomImage> Images { get; set; } = new();
}
