using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Services;

public class RecommendationService : IRecommendationService
{
    private readonly HotelDbContext _context;

    public RecommendationService(HotelDbContext context)
    {
        _context = context;
    }

    // ── Personalized ─────────────────────────────────────────────────────────
    // Strategy: content-based filtering derived from the user's booking history.
    // If the user has no history, falls back to GetFeaturedAsync.
    //
    // Scoring weights (total ≈ 100 pts per dimension):
    //   Location match     35 pts
    //   Price compatibility 25 pts
    //   Amenity overlap    20 pts (Jaccard-style against user preferences)
    //   Star category      15 pts
    //   Rating bonus        3 pts × rating  (≤ 15)
    //   Recent activity     1 pt × bookings (≤ 10, last 60 days)

    public async Task<List<RecommendationDto>> GetPersonalizedAsync(Guid userId, int count = 8)
    {
        // 1. User's confirmed booking history (last 20 bookings)
        var history = await _context.Bookings
            .Include(b => b.Hotel).ThenInclude(h => h!.Images)
            .Where(b => b.UserId == userId
                     && (b.Status == "Confirmed" || b.Status == "Completed")
                     && b.Hotel != null)
            .OrderByDescending(b => b.CreatedAt)
            .Take(20)
            .ToListAsync();

        if (!history.Any())
            return await GetFeaturedAsync(count);

        // 2. Build preference profile
        var bookedIds = history.Select(b => b.HotelId).ToHashSet();

        // Preferred locations (top 3 by booking frequency)
        var preferredLocations = history
            .GroupBy(b => b.Hotel!.Location.ToLowerInvariant())
            .OrderByDescending(g => g.Count())
            .Take(3)
            .Select(g => g.Key)
            .ToHashSet();

        // Price range: ±40% around the per-night average of past bookings
        var pricePerNightSamples = history
            .Select(b =>
            {
                var nights = Math.Max((b.CheckOutDate - b.CheckInDate).Days, 1);
                return b.TotalPrice / (nights * b.NumberOfRooms);
            })
            .ToList();

        var avgPPN       = pricePerNightSamples.Average();
        var minThreshold = avgPPN * 0.5m;
        var maxThreshold = avgPPN * 1.8m;

        // Preferred amenities (top 5)
        var preferredAmenities = history
            .SelectMany(b => ParseAmenities(b.Hotel!.Amenities))
            .GroupBy(a => a)
            .OrderByDescending(g => g.Count())
            .Take(5)
            .Select(g => g.Key)
            .ToHashSet();

        // Preferred star category (mode)
        var preferredStars = history
            .GroupBy(b => b.Hotel!.StarCategory)
            .OrderByDescending(g => g.Count())
            .Select(g => g.Key)
            .FirstOrDefault(3);

        // 3. Load candidates (hotels not yet booked by this user)
        var candidates = await _context.Hotels
            .Include(h => h.Images)
            .Where(h => !bookedIds.Contains(h.Id))
            .ToListAsync();

        // Recent booking counts (last 60 days) for activity signal
        var since = DateTime.UtcNow.AddDays(-60);
        var activity = await _context.Bookings
            .Where(b => b.CreatedAt >= since && (b.Status == "Confirmed" || b.Status == "Completed"))
            .GroupBy(b => b.HotelId)
            .Select(g => new { g.Key, Cnt = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Cnt);

        // 4. Score
        var scored = candidates.Select(h =>
        {
            double score  = 0;
            string reason = "Recommended for you";

            if (preferredLocations.Contains(h.Location.ToLowerInvariant()))
            {
                score  += 35;
                reason  = "Near your past stays";
            }

            if (h.PricePerNight >= minThreshold && h.PricePerNight <= maxThreshold)
                score += 25;

            var hotelAmenities = ParseAmenities(h.Amenities);
            if (preferredAmenities.Count > 0)
            {
                var overlap = hotelAmenities.Intersect(preferredAmenities).Count();
                score += 20.0 * overlap / preferredAmenities.Count;
                if (overlap > 0 && reason == "Recommended for you")
                    reason = "Matches your preferences";
            }

            var starDiff = Math.Abs(h.StarCategory - preferredStars);
            score += starDiff == 0 ? 15 : starDiff == 1 ? 7 : 0;

            score += h.Rating * 3;

            if (activity.TryGetValue(h.Id, out var cnt))
                score += Math.Min(cnt, 10);

            return (Hotel: h, Score: score, Reason: reason);
        })
        .OrderByDescending(x => x.Score)
        .Take(count);

        return scored.Select(x => MapToDto(x.Hotel, x.Reason, x.Score)).ToList();
    }

    // ── Similar ───────────────────────────────────────────────────────────────
    // Strategy: content-based filtering using amenity Jaccard similarity,
    //           location, star category, and price proximity.
    //
    // Scoring weights:
    //   Same city        40 pts
    //   Star proximity   0–30 pts
    //   Price proximity  20 pts  (within ±40%)
    //   Amenity Jaccard  0–25 pts
    //   Rating bonus     2 pts × rating  (≤ 10)

    public async Task<List<RecommendationDto>> GetSimilarAsync(Guid hotelId, int count = 4)
    {
        var pivot = await _context.Hotels
            .Include(h => h.Images)
            .FirstOrDefaultAsync(h => h.Id == hotelId);

        if (pivot == null) return new List<RecommendationDto>();

        var pivotAmenities = ParseAmenities(pivot.Amenities);

        var candidates = await _context.Hotels
            .Include(h => h.Images)
            .Where(h => h.Id != hotelId && h.Location.ToLower() == pivot.Location.ToLower())
            .ToListAsync();

        var scored = candidates.Select(h =>
        {
            double score = 0;

            // Location
            if (h.Location.Equals(pivot.Location, StringComparison.OrdinalIgnoreCase))
                score += 40;

            // Star proximity
            var starDiff = Math.Abs(h.StarCategory - pivot.StarCategory);
            score += starDiff == 0 ? 30 : starDiff == 1 ? 15 : 0;

            // Price proximity (within ±40%)
            if (pivot.PricePerNight > 0)
            {
                var ratio = (double)h.PricePerNight / (double)pivot.PricePerNight;
                if (ratio >= 0.6 && ratio <= 1.6) score += 20;
            }

            // Amenity Jaccard similarity
            var hAmenities = ParseAmenities(h.Amenities);
            var union      = pivotAmenities.Union(hAmenities).Count();
            var intersect  = pivotAmenities.Intersect(hAmenities).Count();
            if (union > 0) score += 25.0 * intersect / union;

            // Rating
            score += h.Rating * 2;

            return (Hotel: h, Score: score);
        })
        .OrderByDescending(x => x.Score)
        .Take(count);

        return scored.Select(x => MapToDto(x.Hotel, "Similar hotel", x.Score)).ToList();
    }

    // ── Trending ──────────────────────────────────────────────────────────────
    // Strategy: aggregate signal over the last 30 days.
    //
    // Score = (recent_bookings × 5) + (rating × 8) + (min(reviewCount, 50) × 0.4)
    // Hotels with zero bookings and rating < 3.5 are filtered out.

    public async Task<List<RecommendationDto>> GetTrendingAsync(int count = 8)
    {
        var since = DateTime.UtcNow.AddDays(-30);

        var hotels = await _context.Hotels
            .Include(h => h.Images)
            .ToListAsync();

        var activity = await _context.Bookings
            .Where(b => b.CreatedAt >= since && (b.Status == "Confirmed" || b.Status == "Completed"))
            .GroupBy(b => b.HotelId)
            .Select(g => new { g.Key, Cnt = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.Cnt);

        var scored = hotels
            .Select(h =>
            {
                activity.TryGetValue(h.Id, out var bookings);
                double score = bookings * 5 + h.Rating * 8 + Math.Min(h.ReviewCount, 50) * 0.4;
                return (Hotel: h, Score: score);
            })
            .Where(x => x.Score > 0 || x.Hotel.Rating >= 3.5)
            .OrderByDescending(x => x.Score)
            .Take(count);

        return scored.Select(x => MapToDto(x.Hotel, "Trending now", x.Score)).ToList();
    }

    // ── Featured ──────────────────────────────────────────────────────────────
    // Strategy: high-rated + star-category + recency bonus.
    // Used for new / anonymous visitors.
    //
    // Score = (rating × 12) + (starCategory × 3) + (new hotel within 90 days → +8) + (has images → +5)

    public async Task<List<RecommendationDto>> GetFeaturedAsync(int count = 8)
    {
        var newCutoff = DateTime.UtcNow.AddDays(-90);

        var hotels = await _context.Hotels
            .Include(h => h.Images)
            .ToListAsync();

        var scored = hotels
            .Select(h =>
            {
                double score = h.Rating * 12
                             + h.StarCategory * 3
                             + (h.CreatedAt >= newCutoff ? 8 : 0)
                             + (h.Images.Any() ? 5 : 0);
                return (Hotel: h, Score: score);
            })
            .OrderByDescending(x => x.Score)
            .Take(count);

        return scored.Select(x => MapToDto(x.Hotel, "Featured", x.Score)).ToList();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static HashSet<string> ParseAmenities(string? raw) =>
        string.IsNullOrWhiteSpace(raw)
            ? new HashSet<string>()
            : raw.Split(',')
                 .Select(a => a.Trim().ToLowerInvariant())
                 .Where(a => a.Length > 0)
                 .ToHashSet();

    private static RecommendationDto MapToDto(Hotel hotel, string reason, double score) =>
        new()
        {
            Id            = hotel.Id,
            Name          = hotel.Name,
            Location      = hotel.Location,
            PricePerNight = hotel.PricePerNight,
            StarCategory  = hotel.StarCategory,
            Rating        = hotel.Rating,
            ReviewCount   = hotel.ReviewCount,
            ImageUrl      = hotel.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl
                         ?? hotel.Images.FirstOrDefault()?.ImageUrl
                         ?? string.Empty,
            Amenities     = string.IsNullOrWhiteSpace(hotel.Amenities)
                              ? new List<string>()
                              : hotel.Amenities.Split(',')
                                    .Select(a => a.Trim())
                                    .Where(a => a.Length > 0)
                                    .ToList(),
            ReasonTag     = reason,
            Score         = Math.Round(score, 2),
        };
}
