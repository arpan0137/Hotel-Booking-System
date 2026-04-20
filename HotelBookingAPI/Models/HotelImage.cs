namespace HotelBookingAPI.Models;

public class HotelImage
{
    public int Id { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string PublicId { get; set; } = string.Empty; // Cloudinary Public ID for deletion
    public bool IsPrimary { get; set; } = false;
    
    public int HotelId { get; set; }
    public Hotel? Hotel { get; set; }
}
