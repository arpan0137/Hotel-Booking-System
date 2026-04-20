namespace HotelBookingAPI.Models.DTOs;

public class ImageInputDTO
{
    public string ImageUrl { get; set; } = string.Empty;
    public string PublicId { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
}

public class CreateHotelDTO
{
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public decimal PricePerNight { get; set; }
    public int AvailableRooms { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Amenities { get; set; } = string.Empty;
    public List<ImageInputDTO> Images { get; set; } = new(); // Multiple images with metadata
    public int StarCategory { get; set; } = 3;
}

public class UpdateHotelDTO
{
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public decimal PricePerNight { get; set; }
    public int AvailableRooms { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Amenities { get; set; } = string.Empty;
    public List<ImageInputDTO> Images { get; set; } = new(); // Multiple images with metadata
    public int StarCategory { get; set; } = 3;
}

public class HotelImageDTO
{
    public int Id { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
}

public class HotelResponseDTO
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public decimal PricePerNight { get; set; }
    public int AvailableRooms { get; set; }
    public string Description { get; set; } = string.Empty;
    public List<string> Amenities { get; set; } = new();
    public string ImageUrl { get; set; } = string.Empty; // Primary image URL
    public List<HotelImageDTO> Images { get; set; } = new(); // All images
    public int StarCategory { get; set; }
    public double Rating { get; set; }
    public int ReviewCount { get; set; }
    public int? OwnerId { get; set; }
}
