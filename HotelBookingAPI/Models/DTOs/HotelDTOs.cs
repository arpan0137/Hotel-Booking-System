namespace HotelBookingAPI.Models.DTOs;

public class CreateHotelDTO
{
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public decimal PricePerNight { get; set; }
    public int AvailableRooms { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Amenities { get; set; } = string.Empty;
    public string ImageUrl { get; set; } = string.Empty;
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
    public string ImageUrl { get; set; } = string.Empty;
    public int StarCategory { get; set; } = 3;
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
    public string ImageUrl { get; set; } = string.Empty;
    public int StarCategory { get; set; }
    public double Rating { get; set; }
    public int ReviewCount { get; set; }
    public int? OwnerId { get; set; }
}
