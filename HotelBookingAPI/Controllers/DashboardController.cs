using System.Security.Claims;
using HotelBookingAPI.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "hotel_admin")]
public class DashboardController : ControllerBase
{
    private readonly HotelDbContext _context;

    public DashboardController(HotelDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetDashboardStats()
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        // Get hotels owned by the admin
        var hotelIds = await _context.Hotels
            .Where(h => h.OwnerId == userId)
            .Select(h => h.Id)
            .ToListAsync();

        if (!hotelIds.Any())
        {
            return Ok(new DashboardStatsDto());
        }

        var currentYear = DateTime.UtcNow.Year;

        // Fetch all bookings for these hotels
        var bookings = await _context.Bookings
            .Include(b => b.Hotel)
            .Include(b => b.User)
            .Where(b => hotelIds.Contains(b.HotelId))
            .ToListAsync();

        var totalRevenue = bookings
            .Where(b => b.Status == "Confirmed" || b.Status == "Completed")
            .Sum(b => b.TotalPrice);

        var totalBookings = bookings.Count;
        var activeBookings = bookings.Count(b => b.Status == "Pending" || b.Status == "Confirmed");

        // Monthly Earnings for current year
        var monthlyEarnings = new List<decimal>(new decimal[12]);
        foreach (var booking in bookings.Where(b => (b.Status == "Confirmed" || b.Status == "Completed") && b.CreatedAt.Year == currentYear))
        {
            var monthIndex = booking.CreatedAt.Month - 1;
            monthlyEarnings[monthIndex] += booking.TotalPrice;
        }

        var recentBookings = bookings
            .OrderByDescending(b => b.CreatedAt)
            .Take(5)
            .Select(b => new RecentBookingDto
            {
                Id = b.Id,
                HotelName = b.Hotel?.Name ?? "Unknown",
                GuestName = b.User?.Name ?? "Unknown",
                CheckInDate = b.CheckInDate,
                CheckOutDate = b.CheckOutDate,
                TotalPrice = b.TotalPrice,
                Status = b.Status
            }).ToList();

        return Ok(new DashboardStatsDto
        {
            TotalRevenue = totalRevenue,
            TotalBookings = totalBookings,
            ActiveBookings = activeBookings,
            MonthlyEarnings = monthlyEarnings,
            RecentBookings = recentBookings
        });
    }
}

public class DashboardStatsDto
{
    public decimal TotalRevenue { get; set; } = 0;
    public int TotalBookings { get; set; } = 0;
    public int ActiveBookings { get; set; } = 0;
    public List<decimal> MonthlyEarnings { get; set; } = new List<decimal>(new decimal[12]);
    public List<RecentBookingDto> RecentBookings { get; set; } = new List<RecentBookingDto>();
}

public class RecentBookingDto
{
    public Guid Id { get; set; }
    public string HotelName { get; set; } = string.Empty;
    public string GuestName { get; set; } = string.Empty;
    public DateTime CheckInDate { get; set; }
    public DateTime CheckOutDate { get; set; }
    public decimal TotalPrice { get; set; }
    public string Status { get; set; } = string.Empty;
}
