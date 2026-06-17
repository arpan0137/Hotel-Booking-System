using System.Security.Claims;
using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/commission")]
[Authorize(Roles = "super_admin")]
public class CommissionController : ControllerBase
{
    private readonly HotelDbContext _context;

    public CommissionController(HotelDbContext context)
    {
        _context = context;
    }

    // GET /api/commission/current
    [HttpGet("current")]
    public async Task<IActionResult> GetCurrent()
    {
        var setting = await _context.CommissionSettings
            .Where(c => c.IsActive)
            .OrderByDescending(c => c.Id)
            .Select(c => new { c.Id, c.Rate, c.UpdatedAt })
            .FirstOrDefaultAsync();

        return Ok(setting ?? new { Id = 0, Rate = 10.0m, UpdatedAt = DateTime.UtcNow });
    }

    // PUT /api/commission/rate
    [HttpPut("rate")]
    public async Task<IActionResult> UpdateRate([FromBody] UpdateCommissionRateDto dto)
    {
        if (dto.Rate < 0 || dto.Rate > 50)
            return BadRequest(new { message = "Rate must be between 0 and 50." });

        var adminId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // Deactivate current
        var existing = await _context.CommissionSettings.Where(c => c.IsActive).ToListAsync();
        foreach (var s in existing) s.IsActive = false;

        // Insert new active setting
        var newSetting = new CommissionSetting
        {
            Rate = dto.Rate,
            IsActive = true,
            UpdatedAt = DateTime.UtcNow,
            UpdatedByUserId = adminId
        };
        _context.CommissionSettings.Add(newSetting);
        await _context.SaveChangesAsync();

        return Ok(new { newSetting.Id, newSetting.Rate, newSetting.UpdatedAt });
    }

    // GET /api/commission/summary
    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary([FromQuery] int? year)
    {
        var targetYear = year ?? DateTime.UtcNow.Year;

        var confirmed = await _context.Bookings
            .Where(b => b.Status == "Confirmed" && b.CreatedAt.Year == targetYear)
            .ToListAsync();

        var totalRevenue     = confirmed.Sum(b => b.TotalPrice);
        var totalCommission  = confirmed.Sum(b => b.CommissionAmount);
        var totalHotelPayout = confirmed.Sum(b => b.HotelEarnings);
        var avgRate          = confirmed.Count > 0 ? confirmed.Average(b => b.CommissionRate) : 0;

        // Per-hotel breakdown
        var hotelIds = confirmed.Select(b => b.HotelId).Distinct().ToList();
        var hotels   = await _context.Hotels
            .Where(h => hotelIds.Contains(h.Id))
            .Select(h => new { h.Id, h.Name })
            .ToListAsync();

        var hotelBreakdown = hotels.Select(h =>
        {
            var hBookings = confirmed.Where(b => b.HotelId == h.Id).ToList();
            return new
            {
                hotelId       = h.Id,
                hotelName     = h.Name,
                bookings      = hBookings.Count,
                grossRevenue  = hBookings.Sum(b => b.TotalPrice),
                commission    = hBookings.Sum(b => b.CommissionAmount),
                hotelEarnings = hBookings.Sum(b => b.HotelEarnings),
            };
        }).OrderByDescending(h => h.commission).ToList();

        // Monthly breakdown
        var monthly = Enumerable.Range(1, 12).Select(m =>
        {
            var mb = confirmed.Where(b => b.CreatedAt.Month == m).ToList();
            return new
            {
                month      = m,
                commission = mb.Sum(b => b.CommissionAmount),
                revenue    = mb.Sum(b => b.TotalPrice),
            };
        }).ToList();

        return Ok(new
        {
            year             = targetYear,
            totalRevenue,
            totalCommission,
            totalHotelPayout,
            avgCommissionRate = Math.Round(avgRate, 2),
            confirmedBookings = confirmed.Count,
            hotelBreakdown,
            monthly,
        });
    }
}

public class UpdateCommissionRateDto
{
    public decimal Rate { get; set; }
}
