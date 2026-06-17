namespace HotelBookingAPI.Models.DTOs;

public class RecommendationDto
{
    public Guid     Id            { get; set; }
    public string   Name          { get; set; } = string.Empty;
    public string   Location      { get; set; } = string.Empty;
    public decimal  PricePerNight { get; set; }
    public int      StarCategory  { get; set; }
    public double   Rating        { get; set; }
    public int      ReviewCount   { get; set; }
    public string   ImageUrl      { get; set; } = string.Empty;
    public List<string> Amenities { get; set; } = new();
    public string   ReasonTag     { get; set; } = string.Empty;  // e.g. "Trending now"
    public double   Score         { get; set; }
}
