namespace HotelBookingAPI.Models;

public class HotelImage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string ImageUrl { get; set; } = string.Empty;
    public string PublicId { get; set; } = string.Empty; // Cloudinary Public ID for deletion
    public bool IsPrimary { get; set; } = false;
    
    public Guid HotelId { get; set; }
    public Hotel? Hotel { get; set; }
}
