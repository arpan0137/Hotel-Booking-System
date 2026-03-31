using HotelBookingAPI.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/hotels")]
public class HotelsController : ControllerBase
{
    private readonly HotelDbContext _context;

    public HotelsController(HotelDbContext context)
    {
        _context = context;
    }

    // GET /api/hotels/search?location=Ahmedabad
    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string location)
    {
        if (string.IsNullOrWhiteSpace(location))
            return BadRequest("Location is required.");

        var hotels = await _context.Hotels
            .Where(h => h.Location.ToLower().Contains(location.ToLower()))
            .ToListAsync();

        return Ok(hotels);
    }
}
