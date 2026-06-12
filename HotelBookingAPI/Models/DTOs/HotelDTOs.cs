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
    public string CancellationType { get; set; } = "Free24H";
    public int CustomFreeCancellationDays { get; set; } = 1;
    public decimal CustomPartialRefundPercentage { get; set; } = 50.0m;
    public string CustomPolicyDescription { get; set; } = string.Empty;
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
    public string CancellationType { get; set; } = "Free24H";
    public int CustomFreeCancellationDays { get; set; } = 1;
    public decimal CustomPartialRefundPercentage { get; set; } = 50.0m;
    public string CustomPolicyDescription { get; set; } = string.Empty;
}

public class HotelImageDTO
{
    public Guid Id { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsPrimary { get; set; }
}

public class HotelResponseDTO
{
    public Guid Id { get; set; }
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
    public Guid? OwnerId { get; set; }
    public string CancellationType { get; set; } = "Free24H";
    public int CustomFreeCancellationDays { get; set; } = 1;
    public decimal CustomPartialRefundPercentage { get; set; } = 50.0m;
    public string CustomPolicyDescription { get; set; } = string.Empty;
}

public class HotelSearchDTO
{
    public string? Location { get; set; }
    public decimal? MinPrice { get; set; }
    public decimal? MaxPrice { get; set; }
    public double? MinRating { get; set; }
    public string? Amenities { get; set; } // Comma separated
    public DateTime? CheckIn { get; set; }
    public DateTime? CheckOut { get; set; }
    public int? Rooms { get; set; }
    public string? SortBy { get; set; } // price_asc, price_desc, rating_desc
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

public class PagedResponseDTO<T>
{
    public List<T> Items { get; set; } = new();
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages => (int)Math.Ceiling((double)TotalCount / (PageSize > 0 ? PageSize : 10));
}
