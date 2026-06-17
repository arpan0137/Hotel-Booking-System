using System.Security.Claims;
using HotelBookingAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/recommendations")]
public class RecommendationsController : ControllerBase
{
    private readonly IRecommendationService _recommendations;

    public RecommendationsController(IRecommendationService recommendations)
    {
        _recommendations = recommendations;
    }

    // GET /api/recommendations/personalized
    // Returns hotels scored against the logged-in user's booking history.
    // Falls back to featured hotels if the user has no history.
    [HttpGet("personalized")]
    [Authorize(Roles = "user")]
    public async Task<IActionResult> GetPersonalized([FromQuery] int count = 8)
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdStr, out var userId))
            return Unauthorized();

        var result = await _recommendations.GetPersonalizedAsync(userId, Math.Clamp(count, 1, 12));
        return Ok(result);
    }

    // GET /api/recommendations/similar/{hotelId}
    // Returns hotels similar to the given hotel (content-based).
    [HttpGet("similar/{hotelId:guid}")]
    public async Task<IActionResult> GetSimilar(Guid hotelId, [FromQuery] int count = 4)
    {
        var result = await _recommendations.GetSimilarAsync(hotelId, Math.Clamp(count, 1, 8));
        return Ok(result);
    }

    // GET /api/recommendations/trending
    // Returns hotels ranked by recent booking activity + rating.
    [HttpGet("trending")]
    public async Task<IActionResult> GetTrending([FromQuery] int count = 8)
    {
        var result = await _recommendations.GetTrendingAsync(Math.Clamp(count, 1, 12));
        return Ok(result);
    }

    // GET /api/recommendations/featured
    // Returns top-rated / recently-added hotels for new / anonymous visitors.
    [HttpGet("featured")]
    public async Task<IActionResult> GetFeatured([FromQuery] int count = 8)
    {
        var result = await _recommendations.GetFeaturedAsync(Math.Clamp(count, 1, 12));
        return Ok(result);
    }
}
