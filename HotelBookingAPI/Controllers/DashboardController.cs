using System.Security.Claims;
using HotelBookingAPI.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DashboardController : ControllerBase
{
    private readonly HotelDbContext _context;

    public DashboardController(HotelDbContext context)
    {
        _context = context;
    }

    // ── Hotel Admin Stats ─────────────────────────────────────────────────────

    [HttpGet("stats")]
    [Authorize(Roles = "hotel_admin")]
    public async Task<IActionResult> GetDashboardStats([FromQuery] int? year)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var selectedYear = year ?? DateTime.UtcNow.Year;

        var hotels = await _context.Hotels
            .Where(h => h.OwnerId == userId)
            .ToListAsync();

        if (!hotels.Any())
            return Ok(new DashboardStatsDto { SelectedYear = selectedYear });

        var hotelIds = hotels.Select(h => h.Id).ToList();

        var bookings = await _context.Bookings
            .Include(b => b.Hotel)
            .Include(b => b.User)
            .Where(b => hotelIds.Contains(b.HotelId))
            .ToListAsync();

        var roomCategories = await _context.RoomCategories
            .Where(rc => hotelIds.Contains(rc.HotelId))
            .ToListAsync();

        // Current commission rate
        var commissionSetting = await _context.CommissionSettings
            .Where(c => c.IsActive)
            .OrderByDescending(c => c.Id)
            .FirstOrDefaultAsync();
        var currentCommissionRate = commissionSetting?.Rate ?? 10m;

        // All-time aggregates
        var confirmedBookings  = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();
        var cancelledBookings  = bookings.Where(b => b.Status == "Cancelled").ToList();

        var totalRevenue       = confirmedBookings.Sum(b => b.TotalPrice);
        var totalCommission    = confirmedBookings.Sum(b => b.CommissionAmount);
        var netHotelEarnings   = confirmedBookings.Sum(b => b.HotelEarnings);
        var totalBookings      = bookings.Count;
        var activeBookings     = bookings.Count(b => b.Status == "Pending" || b.Status == "Confirmed");
        var cancellationCount  = cancelledBookings.Count;
        var cancellationRate   = totalBookings > 0
            ? Math.Round((decimal)cancellationCount / totalBookings * 100, 1) : 0;
        var totalRefunds       = cancelledBookings.Sum(b => b.RefundAmount);
        var avgBookingValue    = confirmedBookings.Any()
            ? Math.Round(confirmedBookings.Average(b => b.TotalPrice), 2) : 0;

        // Occupancy rate (confirmed bookings vs total room capacity over 365 days)
        const int daysInYear   = 365;
        var totalRoomNights    = roomCategories.Sum(rc => (decimal)rc.TotalRooms * daysInYear);
        var bookedRoomNights   = confirmedBookings.Sum(b =>
            (decimal)Math.Max((b.CheckOutDate - b.CheckInDate).Days, 0) * b.NumberOfRooms);
        var occupancyRate      = totalRoomNights > 0
            ? Math.Round(bookedRoomNights / totalRoomNights * 100, 1) : 0;

        // Year-scoped monthly arrays
        var yearBookings   = bookings.Where(b => b.CreatedAt.Year == selectedYear).ToList();
        var yearConfirmed  = yearBookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();

        var monthlyEarnings      = new decimal[12];
        var monthlyBookingCounts = new int[12];

        foreach (var b in yearConfirmed)
            monthlyEarnings[b.CreatedAt.Month - 1] += b.TotalPrice;
        foreach (var b in yearBookings)
            monthlyBookingCounts[b.CreatedAt.Month - 1]++;

        // Room category performance
        var roomCategoryPerformance = roomCategories.Select(rc =>
        {
            var rcConfirmed    = confirmedBookings.Where(b => b.RoomCategoryId == rc.Id).ToList();
            var rcRevenue      = rcConfirmed.Sum(b => b.TotalPrice);
            var rcBookedNights = rcConfirmed.Sum(b =>
                (decimal)Math.Max((b.CheckOutDate - b.CheckInDate).Days, 0) * b.NumberOfRooms);
            var rcTotalNights  = (decimal)rc.TotalRooms * daysInYear;
            var rcOccupancy    = rcTotalNights > 0
                ? Math.Round(rcBookedNights / rcTotalNights * 100, 1) : 0;

            return new RoomCategoryPerformanceDto
            {
                CategoryId    = rc.Id,
                CategoryName  = rc.Name,
                HotelName     = hotels.FirstOrDefault(h => h.Id == rc.HotelId)?.Name ?? "",
                TotalRooms    = rc.TotalRooms,
                Revenue       = rcRevenue,
                Bookings      = rcConfirmed.Count,
                OccupancyRate = rcOccupancy
            };
        })
        .OrderByDescending(r => r.Revenue)
        .ToList();

        // Per-hotel breakdown (useful for admins with multiple hotels)
        var hotelBreakdown = hotels.Select(h =>
        {
            var hBookings  = bookings.Where(b => b.HotelId == h.Id).ToList();
            var hConfirmed = hBookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();
            return new HotelBreakdownDto
            {
                HotelId        = h.Id,
                HotelName      = h.Name,
                Location       = h.Location,
                Revenue        = hConfirmed.Sum(b => b.TotalPrice),
                Bookings       = hBookings.Count,
                ActiveBookings = hBookings.Count(b => b.Status == "Pending" || b.Status == "Confirmed")
            };
        })
        .OrderByDescending(h => h.Revenue)
        .ToList();

        // Recent 5 bookings
        var recentBookings = bookings
            .OrderByDescending(b => b.CreatedAt)
            .Take(5)
            .Select(b => new RecentBookingDto
            {
                Id           = b.Id,
                HotelName    = b.Hotel?.Name ?? "Unknown",
                GuestName    = b.User?.Name  ?? "Unknown",
                CheckInDate  = b.CheckInDate,
                CheckOutDate = b.CheckOutDate,
                TotalPrice   = b.TotalPrice,
                Status       = b.Status
            })
            .ToList();

        return Ok(new DashboardStatsDto
        {
            TotalRevenue            = totalRevenue,
            TotalCommission         = totalCommission,
            NetHotelEarnings        = netHotelEarnings,
            CurrentCommissionRate   = currentCommissionRate,
            TotalBookings           = totalBookings,
            ActiveBookings          = activeBookings,
            CancellationCount       = cancellationCount,
            CancellationRate        = cancellationRate,
            TotalRefundsIssued      = totalRefunds,
            AverageBookingValue     = avgBookingValue,
            OccupancyRate           = occupancyRate,
            SelectedYear            = selectedYear,
            MonthlyEarnings         = monthlyEarnings.ToList(),
            MonthlyBookingCounts    = monthlyBookingCounts.ToList(),
            RoomCategoryPerformance = roomCategoryPerformance,
            HotelBreakdown          = hotelBreakdown,
            RecentBookings          = recentBookings
        });
    }

    // ── Super Admin Stats ─────────────────────────────────────────────────────

    [HttpGet("admin-stats")]
    [Authorize(Roles = "super_admin")]
    public async Task<IActionResult> GetAdminStats([FromQuery] int? year)
    {
        var selectedYear = year ?? DateTime.UtcNow.Year;

        var allHotels   = await _context.Hotels.ToListAsync();
        var allUsers    = await _context.Users.ToListAsync();
        var allBookings = await _context.Bookings.ToListAsync();

        var confirmedBookings = allBookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();
        var cancelledBookings = allBookings.Where(b => b.Status == "Cancelled").ToList();

        var totalRevenue             = confirmedBookings.Sum(b => b.TotalPrice);
        var totalCommissionEarned    = confirmedBookings.Sum(b => b.CommissionAmount);
        var totalHotelPayouts        = confirmedBookings.Sum(b => b.HotelEarnings);
        var totalBookings            = allBookings.Count;
        var cancellationCount        = cancelledBookings.Count;

        var adminCommissionSetting = await _context.CommissionSettings
            .Where(c => c.IsActive)
            .OrderByDescending(c => c.Id)
            .FirstOrDefaultAsync();
        var currentCommissionRate = adminCommissionSetting?.Rate ?? 10m;
        var cancellationRate  = totalBookings > 0
            ? Math.Round((decimal)cancellationCount / totalBookings * 100, 1) : 0;
        var totalRefunds      = cancelledBookings.Sum(b => b.RefundAmount);

        // Year-scoped monthly arrays
        var yearBookings  = allBookings.Where(b => b.CreatedAt.Year == selectedYear).ToList();
        var yearConfirmed = yearBookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();

        var monthlyRevenue       = new decimal[12];
        var monthlyBookingCounts = new int[12];

        foreach (var b in yearConfirmed)
            monthlyRevenue[b.CreatedAt.Month - 1] += b.TotalPrice;
        foreach (var b in yearBookings)
            monthlyBookingCounts[b.CreatedAt.Month - 1]++;

        // Top 10 hotels by all-time revenue
        var topHotels = allHotels.Select(h =>
        {
            var hConfirmed = confirmedBookings.Where(b => b.HotelId == h.Id).ToList();
            return new TopHotelDto
            {
                HotelId      = h.Id,
                HotelName    = h.Name,
                Location     = h.Location,
                Revenue      = hConfirmed.Sum(b => b.TotalPrice),
                Bookings     = allBookings.Count(b => b.HotelId == h.Id),
                Rating       = (decimal)h.Rating,
                StarCategory = h.StarCategory
            };
        })
        .OrderByDescending(h => h.Revenue)
        .Take(10)
        .ToList();

        var userBreakdown = new UserBreakdownDto
        {
            TotalUsers       = allUsers.Count,
            HotelAdmins      = allUsers.Count(u => u.Role == "hotel_admin" && u.Status == "approved"),
            RegularUsers     = allUsers.Count(u => u.Role == "user"),
            PendingApprovals = allUsers.Count(u => u.Status == "pending"),
            SuperAdmins      = allUsers.Count(u => u.Role == "super_admin")
        };

        return Ok(new AdminDashboardStatsDto
        {
            TotalRevenue            = totalRevenue,
            TotalCommissionEarned   = totalCommissionEarned,
            TotalHotelPayouts       = totalHotelPayouts,
            CurrentCommissionRate   = currentCommissionRate,
            TotalBookings           = totalBookings,
            TotalHotels             = allHotels.Count,
            TotalUsers              = allUsers.Count,
            CancellationCount       = cancellationCount,
            CancellationRate        = cancellationRate,
            TotalRefundsIssued      = totalRefunds,
            SelectedYear            = selectedYear,
            MonthlyRevenue          = monthlyRevenue.ToList(),
            MonthlyBookingCounts    = monthlyBookingCounts.ToList(),
            TopHotels               = topHotels,
            UserBreakdown           = userBreakdown
        });
    }
}

// ── Hotel Admin DTOs ─────────────────────────────────────────────────────────

public class DashboardStatsDto
{
    public decimal TotalRevenue           { get; set; } = 0;
    public decimal TotalCommission        { get; set; } = 0;
    public decimal NetHotelEarnings       { get; set; } = 0;
    public decimal CurrentCommissionRate  { get; set; } = 0;
    public int     TotalBookings          { get; set; } = 0;
    public int     ActiveBookings         { get; set; } = 0;
    public int     CancellationCount    { get; set; } = 0;
    public decimal CancellationRate     { get; set; } = 0;
    public decimal TotalRefundsIssued   { get; set; } = 0;
    public decimal AverageBookingValue  { get; set; } = 0;
    public decimal OccupancyRate        { get; set; } = 0;
    public int     SelectedYear         { get; set; } = DateTime.UtcNow.Year;
    public List<decimal> MonthlyEarnings         { get; set; } = new List<decimal>(new decimal[12]);
    public List<int>     MonthlyBookingCounts     { get; set; } = new List<int>(new int[12]);
    public List<RoomCategoryPerformanceDto> RoomCategoryPerformance { get; set; } = new();
    public List<HotelBreakdownDto>          HotelBreakdown          { get; set; } = new();
    public List<RecentBookingDto>           RecentBookings          { get; set; } = new();
}

public class RoomCategoryPerformanceDto
{
    public Guid    CategoryId    { get; set; }
    public string  CategoryName  { get; set; } = string.Empty;
    public string  HotelName     { get; set; } = string.Empty;
    public int     TotalRooms    { get; set; }
    public decimal Revenue       { get; set; }
    public int     Bookings      { get; set; }
    public decimal OccupancyRate { get; set; }
}

public class HotelBreakdownDto
{
    public Guid    HotelId        { get; set; }
    public string  HotelName      { get; set; } = string.Empty;
    public string  Location       { get; set; } = string.Empty;
    public decimal Revenue        { get; set; }
    public int     Bookings       { get; set; }
    public int     ActiveBookings { get; set; }
}

public class RecentBookingDto
{
    public Guid     Id           { get; set; }
    public string   HotelName    { get; set; } = string.Empty;
    public string   GuestName    { get; set; } = string.Empty;
    public DateTime CheckInDate  { get; set; }
    public DateTime CheckOutDate { get; set; }
    public decimal  TotalPrice   { get; set; }
    public string   Status       { get; set; } = string.Empty;
}

// ── Super Admin DTOs ─────────────────────────────────────────────────────────

public class AdminDashboardStatsDto
{
    public decimal TotalRevenue           { get; set; }
    public decimal TotalCommissionEarned  { get; set; }
    public decimal TotalHotelPayouts      { get; set; }
    public decimal CurrentCommissionRate  { get; set; }
    public int     TotalBookings          { get; set; }
    public int     TotalHotels            { get; set; }
    public int     TotalUsers         { get; set; }
    public int     CancellationCount  { get; set; }
    public decimal CancellationRate   { get; set; }
    public decimal TotalRefundsIssued { get; set; }
    public int     SelectedYear       { get; set; }
    public List<decimal>     MonthlyRevenue       { get; set; } = new();
    public List<int>         MonthlyBookingCounts { get; set; } = new();
    public List<TopHotelDto> TopHotels            { get; set; } = new();
    public UserBreakdownDto  UserBreakdown         { get; set; } = new();
}

public class TopHotelDto
{
    public Guid    HotelId      { get; set; }
    public string  HotelName    { get; set; } = string.Empty;
    public string  Location     { get; set; } = string.Empty;
    public decimal Revenue      { get; set; }
    public int     Bookings     { get; set; }
    public decimal Rating       { get; set; }
    public int     StarCategory { get; set; }
}

public class UserBreakdownDto
{
    public int TotalUsers       { get; set; }
    public int HotelAdmins      { get; set; }
    public int RegularUsers     { get; set; }
    public int PendingApprovals { get; set; }
    public int SuperAdmins      { get; set; }
}
