namespace HotelBookingAPI.Models.DTOs;

public class RoomImageInputDTO
{
    public string ImageUrl { get; set; } = string.Empty;
    public string PublicId { get; set; } = string.Empty;
}

public class CreateRoomCategoryDTO
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string BedType { get; set; } = string.Empty;
    public string ViewType { get; set; } = string.Empty;
    public int RoomSizeSqFt { get; set; }
    public decimal PricePerNight { get; set; }
    public int Capacity { get; set; } = 2;
    public string Amenities { get; set; } = string.Empty;
    public int TotalRooms { get; set; }
    public List<RoomImageInputDTO> Images { get; set; } = new();
}

public class UpdateRoomCategoryDTO
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string BedType { get; set; } = string.Empty;
    public string ViewType { get; set; } = string.Empty;
    public int RoomSizeSqFt { get; set; }
    public decimal PricePerNight { get; set; }
    public int Capacity { get; set; } = 2;
    public string Amenities { get; set; } = string.Empty;
    public int TotalRooms { get; set; }
    public List<RoomImageInputDTO> Images { get; set; } = new();
}

public class RoomImageResponseDTO
{
    public Guid Id { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string PublicId { get; set; } = string.Empty;
}

public class RoomCategoryResponseDTO
{
    public Guid Id { get; set; }
    public Guid HotelId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string BedType { get; set; } = string.Empty;
    public string ViewType { get; set; } = string.Empty;
    public int RoomSizeSqFt { get; set; }
    public decimal PricePerNight { get; set; }
    public int Capacity { get; set; }
    public List<string> Amenities { get; set; } = new();
    public int TotalRooms { get; set; }
    public int AvailableRooms { get; set; }
    public List<RoomImageResponseDTO> Images { get; set; } = new();
}
