using HotelBookingAPI.Models.DTOs;

namespace HotelBookingAPI.Services;

public interface IRecommendationService
{
    /// <summary>Content-based + booking-history filtering for logged-in users.</summary>
    Task<List<RecommendationDto>> GetPersonalizedAsync(Guid userId, int count = 8);

    /// <summary>Content-based filtering: amenity overlap, location, star, price proximity.</summary>
    Task<List<RecommendationDto>> GetSimilarAsync(Guid hotelId, int count = 4);

    /// <summary>Aggregate scoring: recent bookings + rating + review count.</summary>
    Task<List<RecommendationDto>> GetTrendingAsync(int count = 8);

    /// <summary>High-rated + recently added hotels — used for new / anonymous visitors.</summary>
    Task<List<RecommendationDto>> GetFeaturedAsync(int count = 8);
}
