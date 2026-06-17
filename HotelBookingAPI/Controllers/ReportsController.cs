using System.Security.Claims;
using System.Text;
using HotelBookingAPI.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "hotel_admin,super_admin")]
public class ReportsController : ControllerBase
{
    private readonly HotelDbContext _context;

    public ReportsController(HotelDbContext context)
    {
        _context = context;
    }

    // ── Preview (JSON) ────────────────────────────────────────────────────────

    [HttpGet("preview")]
    public async Task<IActionResult> Preview(
        [FromQuery] string type,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] Guid? hotelId)
    {
        var (bookings, hotels, error) = await GetScopedData(startDate, endDate, hotelId);
        if (error != null) return error;

        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var result = type.ToLower() switch
        {
            "revenue"     => BuildRevenueReport(bookings!, hotels!),
            "booking"     => BuildBookingReport(bookings!, hotels!),
            "occupancy"   => await BuildOccupancyReport(bookings!, hotels!),
            "performance" => await BuildPerformanceReport(bookings!, hotels!),
            "commission"  => role == "super_admin" ? BuildCommissionReport(bookings!, hotels!) : null,
            _             => null
        };

        if (result == null)
            return BadRequest(new { message = "Invalid report type. Use: revenue, booking, occupancy, performance, commission" });

        return Ok(result);
    }

    // ── CSV Export ────────────────────────────────────────────────────────────

    [HttpGet("export/csv")]
    public async Task<IActionResult> ExportCsv(
        [FromQuery] string type,
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] Guid? hotelId)
    {
        var (bookings, hotels, error) = await GetScopedData(startDate, endDate, hotelId);
        if (error != null) return error;

        var csvRole = User.FindFirst(ClaimTypes.Role)?.Value;
        string csv = type.ToLower() switch
        {
            "revenue"     => BuildRevenueCsv(bookings!, hotels!),
            "booking"     => BuildBookingCsv(bookings!, hotels!),
            "occupancy"   => await BuildOccupancyCsv(bookings!, hotels!),
            "performance" => await BuildPerformanceCsv(bookings!, hotels!),
            "commission"  => csvRole == "super_admin" ? BuildCommissionCsv(bookings!, hotels!) : "",
            _             => ""
        };

        if (string.IsNullOrEmpty(csv))
            return BadRequest(new { message = "Invalid report type." });

        var fileName = $"{type}-report-{DateTime.UtcNow:yyyyMMdd}.csv";
        var bytes    = Encoding.UTF8.GetBytes(csv);
        return File(bytes, "text/csv", fileName);
    }

    // ── Scoped data helper ────────────────────────────────────────────────────

    private async Task<(List<BookingReportRow>? bookings, List<HotelSummary>? hotels, IActionResult? error)>
        GetScopedData(DateTime? startDate, DateTime? endDate, Guid? hotelId)
    {
        var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!Guid.TryParse(userIdStr, out Guid userId))
            return (null, null, Unauthorized());

        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        var start = startDate ?? new DateTime(DateTime.UtcNow.Year, 1, 1);
        var end   = (endDate ?? DateTime.UtcNow).AddDays(1).Date; // inclusive end

        // Determine which hotels this user can access
        IQueryable<Models.Hotel> hotelQuery = _context.Hotels;

        if (role == "hotel_admin")
            hotelQuery = hotelQuery.Where(h => h.OwnerId == userId);

        if (hotelId.HasValue)
            hotelQuery = hotelQuery.Where(h => h.Id == hotelId.Value);

        var hotels = await hotelQuery.ToListAsync();
        if (!hotels.Any())
            return (new List<BookingReportRow>(), new List<HotelSummary>(), null);

        var hotelIds = hotels.Select(h => h.Id).ToList();

        var rawBookings = await _context.Bookings
            .Include(b => b.Hotel)
            .Include(b => b.User)
            .Include(b => b.RoomCategory)
            .Where(b => hotelIds.Contains(b.HotelId) && b.CreatedAt >= start && b.CreatedAt < end)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

        var rows = rawBookings.Select(b => new BookingReportRow
        {
            BookingId         = b.Id,
            HotelName         = b.Hotel?.Name     ?? "",
            Location          = b.Hotel?.Location ?? "",
            GuestName         = b.User?.Name       ?? "",
            GuestEmail        = b.User?.Email      ?? "",
            RoomCategory      = b.RoomCategory?.Name ?? "N/A",
            CheckInDate       = b.CheckInDate,
            CheckOutDate      = b.CheckOutDate,
            Nights            = Math.Max((b.CheckOutDate - b.CheckInDate).Days, 0),
            NumberOfRooms     = b.NumberOfRooms,
            TotalPrice        = b.TotalPrice,
            CommissionRate    = b.CommissionRate,
            CommissionAmount  = b.CommissionAmount,
            HotelEarnings     = b.HotelEarnings,
            RefundAmount      = b.RefundAmount,
            Status            = b.Status,
            CreatedAt         = b.CreatedAt,
            RazorpayPaymentId = b.RazorpayPaymentId ?? ""
        }).ToList();

        var hotelSummaries = hotels.Select(h => new HotelSummary
        {
            Id       = h.Id,
            Name     = h.Name,
            Location = h.Location,
            Rating   = h.Rating,
            Stars    = h.StarCategory
        }).ToList();

        return (rows, hotelSummaries, null);
    }

    // ── Revenue Report ────────────────────────────────────────────────────────

    private object BuildRevenueReport(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var confirmed = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();

        var byHotel = confirmed
            .GroupBy(b => b.HotelName)
            .Select(g => new
            {
                hotelName    = g.Key,
                revenue      = g.Sum(b => b.TotalPrice),
                bookings     = g.Count(),
                avgBookingValue = g.Any() ? Math.Round(g.Average(b => b.TotalPrice), 2) : 0
            })
            .OrderByDescending(x => x.revenue)
            .ToList();

        var byMonth = confirmed
            .GroupBy(b => new { b.CreatedAt.Year, b.CreatedAt.Month })
            .Select(g => new
            {
                period   = $"{g.Key.Year}-{g.Key.Month:D2}",
                revenue  = g.Sum(b => b.TotalPrice),
                bookings = g.Count()
            })
            .OrderBy(x => x.period)
            .ToList();

        return new
        {
            type             = "revenue",
            totalRevenue     = confirmed.Sum(b => b.TotalPrice),
            totalRefunds     = bookings.Where(b => b.Status == "Cancelled").Sum(b => b.RefundAmount),
            netRevenue       = confirmed.Sum(b => b.TotalPrice) - bookings.Where(b => b.Status == "Cancelled").Sum(b => b.RefundAmount),
            confirmedCount   = confirmed.Count,
            avgBookingValue  = confirmed.Any() ? Math.Round(confirmed.Average(b => b.TotalPrice), 2) : 0,
            byHotel,
            byMonth,
            rows = confirmed.Select(b => new
            {
                b.BookingId, b.HotelName, b.GuestName, b.RoomCategory,
                checkIn  = b.CheckInDate.ToString("yyyy-MM-dd"),
                checkOut = b.CheckOutDate.ToString("yyyy-MM-dd"),
                b.Nights, b.NumberOfRooms, b.TotalPrice, b.Status,
                created = b.CreatedAt.ToString("yyyy-MM-dd")
            })
        };
    }

    private string BuildRevenueCsv(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var confirmed = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();
        var sb = new StringBuilder();
        sb.AppendLine("Booking ID,Hotel,Guest,Room Category,Check In,Check Out,Nights,Rooms,Total Price,Status,Created At,Payment ID");
        foreach (var b in confirmed)
            sb.AppendLine($"{b.BookingId},{Esc(b.HotelName)},{Esc(b.GuestName)},{Esc(b.RoomCategory)}," +
                          $"{b.CheckInDate:yyyy-MM-dd},{b.CheckOutDate:yyyy-MM-dd},{b.Nights},{b.NumberOfRooms}," +
                          $"{b.TotalPrice},{b.Status},{b.CreatedAt:yyyy-MM-dd},{Esc(b.RazorpayPaymentId)}");
        return sb.ToString();
    }

    // ── Booking Report ────────────────────────────────────────────────────────

    private object BuildBookingReport(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var statusBreakdown = bookings
            .GroupBy(b => b.Status)
            .Select(g => new { status = g.Key, count = g.Count() })
            .ToList();

        var byHotel = bookings
            .GroupBy(b => b.HotelName)
            .Select(g => new
            {
                hotelName  = g.Key,
                total      = g.Count(),
                confirmed  = g.Count(b => b.Status == "Confirmed" || b.Status == "Completed"),
                cancelled  = g.Count(b => b.Status == "Cancelled"),
                pending    = g.Count(b => b.Status == "Pending")
            })
            .OrderByDescending(x => x.total)
            .ToList();

        var byMonth = bookings
            .GroupBy(b => new { b.CreatedAt.Year, b.CreatedAt.Month })
            .Select(g => new
            {
                period    = $"{g.Key.Year}-{g.Key.Month:D2}",
                total     = g.Count(),
                confirmed = g.Count(b => b.Status == "Confirmed" || b.Status == "Completed"),
                cancelled = g.Count(b => b.Status == "Cancelled")
            })
            .OrderBy(x => x.period)
            .ToList();

        return new
        {
            type               = "booking",
            totalBookings      = bookings.Count,
            confirmedBookings  = bookings.Count(b => b.Status == "Confirmed" || b.Status == "Completed"),
            cancelledBookings  = bookings.Count(b => b.Status == "Cancelled"),
            pendingBookings    = bookings.Count(b => b.Status == "Pending"),
            cancellationRate   = bookings.Any()
                ? Math.Round((decimal)bookings.Count(b => b.Status == "Cancelled") / bookings.Count * 100, 1) : 0,
            statusBreakdown,
            byHotel,
            byMonth,
            rows = bookings.Select(b => new
            {
                b.BookingId, b.HotelName, b.GuestName, b.GuestEmail, b.RoomCategory,
                checkIn  = b.CheckInDate.ToString("yyyy-MM-dd"),
                checkOut = b.CheckOutDate.ToString("yyyy-MM-dd"),
                b.Nights, b.NumberOfRooms, b.TotalPrice, b.RefundAmount, b.Status,
                created  = b.CreatedAt.ToString("yyyy-MM-dd")
            })
        };
    }

    private string BuildBookingCsv(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var sb = new StringBuilder();
        sb.AppendLine("Booking ID,Hotel,Guest,Email,Room Category,Check In,Check Out,Nights,Rooms,Total Price,Refund Amount,Status,Created At");
        foreach (var b in bookings)
            sb.AppendLine($"{b.BookingId},{Esc(b.HotelName)},{Esc(b.GuestName)},{Esc(b.GuestEmail)},{Esc(b.RoomCategory)}," +
                          $"{b.CheckInDate:yyyy-MM-dd},{b.CheckOutDate:yyyy-MM-dd},{b.Nights},{b.NumberOfRooms}," +
                          $"{b.TotalPrice},{b.RefundAmount},{b.Status},{b.CreatedAt:yyyy-MM-dd}");
        return sb.ToString();
    }

    // ── Occupancy Report ──────────────────────────────────────────────────────

    private async Task<object> BuildOccupancyReport(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var hotelIds      = hotels.Select(h => h.Id).ToList();
        var roomCategories = await _context.RoomCategories
            .Where(rc => hotelIds.Contains(rc.HotelId))
            .ToListAsync();

        const int daysInPeriod = 365;
        var confirmed = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();

        var hotelOccupancy = hotels.Select(h =>
        {
            var hRooms     = roomCategories.Where(rc => rc.HotelId == h.Id).ToList();
            var totalCap   = (decimal)hRooms.Sum(rc => rc.TotalRooms) * daysInPeriod;
            var booked     = confirmed
                .Where(b => b.HotelName == h.Name)
                .Sum(b => (decimal)b.Nights * b.NumberOfRooms);
            return new
            {
                hotelName     = h.Name,
                location      = h.Location,
                totalRooms    = hRooms.Sum(rc => rc.TotalRooms),
                bookedNights  = booked,
                occupancyRate = totalCap > 0 ? Math.Round(booked / totalCap * 100, 1) : 0
            };
        }).ToList();

        var roomOccupancy = roomCategories.Select(rc =>
        {
            var hotelName = hotels.FirstOrDefault(h => h.Id == rc.HotelId)?.Name ?? "";
            var totalCap  = (decimal)rc.TotalRooms * daysInPeriod;
            var booked    = confirmed
                .Where(b => b.RoomCategory == rc.Name && b.HotelName == hotelName)
                .Sum(b => (decimal)b.Nights * b.NumberOfRooms);
            return new
            {
                categoryName  = rc.Name,
                hotelName,
                totalRooms    = rc.TotalRooms,
                bookedNights  = booked,
                occupancyRate = totalCap > 0 ? Math.Round(booked / totalCap * 100, 1) : 0
            };
        }).ToList();

        return new { type = "occupancy", hotelOccupancy, roomOccupancy };
    }

    private async Task<string> BuildOccupancyCsv(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var report = (dynamic)await BuildOccupancyReport(bookings, hotels);
        var sb     = new StringBuilder();
        sb.AppendLine("Hotel,Location,Total Rooms,Booked Nights,Occupancy Rate (%)");
        foreach (var h in report.hotelOccupancy)
            sb.AppendLine($"{Esc(h.hotelName)},{Esc(h.location)},{h.totalRooms},{h.bookedNights},{h.occupancyRate}");
        sb.AppendLine();
        sb.AppendLine("Room Category,Hotel,Total Rooms,Booked Nights,Occupancy Rate (%)");
        foreach (var r in report.roomOccupancy)
            sb.AppendLine($"{Esc(r.categoryName)},{Esc(r.hotelName)},{r.totalRooms},{r.bookedNights},{r.occupancyRate}");
        return sb.ToString();
    }

    // ── Performance Report ────────────────────────────────────────────────────

    private async Task<object> BuildPerformanceReport(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var hotelIds       = hotels.Select(h => h.Id).ToList();
        var roomCategories = await _context.RoomCategories
            .Where(rc => hotelIds.Contains(rc.HotelId))
            .ToListAsync();

        var confirmed = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();

        var performance = hotels.Select(h =>
        {
            var hBookings  = bookings.Where(b => b.HotelName == h.Name).ToList();
            var hConfirmed = hBookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();
            var hCancelled = hBookings.Count(b => b.Status == "Cancelled");
            var revenue    = hConfirmed.Sum(b => b.TotalPrice);
            var hRooms     = roomCategories.Where(rc => rc.HotelId == h.Id).ToList();
            var totalCap   = (decimal)hRooms.Sum(rc => rc.TotalRooms) * 365;
            var bookedN    = hConfirmed.Sum(b => (decimal)b.Nights * b.NumberOfRooms);

            return new
            {
                hotelName        = h.Name,
                location         = h.Location,
                stars            = h.Stars,
                rating           = h.Rating,
                totalBookings    = hBookings.Count,
                confirmedBookings = hConfirmed.Count,
                cancelledBookings = hCancelled,
                cancellationRate  = hBookings.Any()
                    ? Math.Round((decimal)hCancelled / hBookings.Count * 100, 1) : 0,
                revenue,
                avgBookingValue   = hConfirmed.Any() ? Math.Round(hConfirmed.Average(b => b.TotalPrice), 2) : 0,
                occupancyRate     = totalCap > 0 ? Math.Round(bookedN / totalCap * 100, 1) : 0,
                roomCategories    = hRooms.Select(rc =>
                {
                    var rcConf = hConfirmed.Where(b => b.RoomCategory == rc.Name).ToList();
                    return new
                    {
                        name     = rc.Name,
                        revenue  = rcConf.Sum(b => b.TotalPrice),
                        bookings = rcConf.Count
                    };
                }).ToList()
            };
        })
        .OrderByDescending(h => h.revenue)
        .ToList();

        return new { type = "performance", performance };
    }

    private async Task<string> BuildPerformanceCsv(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var report = (dynamic)await BuildPerformanceReport(bookings, hotels);
        var sb     = new StringBuilder();
        sb.AppendLine("Hotel,Location,Stars,Rating,Total Bookings,Confirmed,Cancelled,Cancellation Rate (%),Revenue,Avg Booking Value,Occupancy Rate (%)");
        foreach (var h in report.performance)
            sb.AppendLine($"{Esc(h.hotelName)},{Esc(h.location)},{h.stars},{h.rating}," +
                          $"{h.totalBookings},{h.confirmedBookings},{h.cancelledBookings},{h.cancellationRate}," +
                          $"{h.revenue},{h.avgBookingValue},{h.occupancyRate}");
        return sb.ToString();
    }

    // ── Commission Report (super_admin only) ──────────────────────────────────

    private object BuildCommissionReport(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var confirmed = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();

        var byHotel = confirmed
            .GroupBy(b => b.HotelName)
            .Select(g => new
            {
                hotelName        = g.Key,
                bookings         = g.Count(),
                grossRevenue     = g.Sum(b => b.TotalPrice),
                totalCommission  = g.Sum(b => b.CommissionAmount),
                hotelEarnings    = g.Sum(b => b.HotelEarnings),
                avgCommissionRate = g.Any() ? Math.Round(g.Average(b => b.CommissionRate), 2) : 0
            })
            .OrderByDescending(x => x.totalCommission)
            .ToList();

        return new
        {
            type                  = "commission",
            totalGrossRevenue     = confirmed.Sum(b => b.TotalPrice),
            totalCommission       = confirmed.Sum(b => b.CommissionAmount),
            totalHotelEarnings    = confirmed.Sum(b => b.HotelEarnings),
            avgCommissionRate     = confirmed.Any() ? Math.Round(confirmed.Average(b => b.CommissionRate), 2) : 0,
            confirmedBookings     = confirmed.Count,
            byHotel,
            rows = confirmed.Select(b => new
            {
                b.BookingId, b.HotelName, b.GuestName, b.RoomCategory,
                checkIn         = b.CheckInDate.ToString("yyyy-MM-dd"),
                checkOut        = b.CheckOutDate.ToString("yyyy-MM-dd"),
                b.Nights, b.NumberOfRooms, b.TotalPrice,
                b.CommissionRate, b.CommissionAmount, b.HotelEarnings,
                b.Status, created = b.CreatedAt.ToString("yyyy-MM-dd")
            })
        };
    }

    private string BuildCommissionCsv(List<BookingReportRow> bookings, List<HotelSummary> hotels)
    {
        var confirmed = bookings.Where(b => b.Status == "Confirmed" || b.Status == "Completed").ToList();
        var sb = new StringBuilder();
        sb.AppendLine("Booking ID,Hotel,Guest,Room Category,Check In,Check Out,Nights,Rooms,Gross Revenue,Commission Rate (%),Commission Amount,Hotel Earnings,Status,Created At");
        foreach (var b in confirmed)
            sb.AppendLine($"{b.BookingId},{Esc(b.HotelName)},{Esc(b.GuestName)},{Esc(b.RoomCategory)}," +
                          $"{b.CheckInDate:yyyy-MM-dd},{b.CheckOutDate:yyyy-MM-dd},{b.Nights},{b.NumberOfRooms}," +
                          $"{b.TotalPrice},{b.CommissionRate},{b.CommissionAmount},{b.HotelEarnings},{b.Status},{b.CreatedAt:yyyy-MM-dd}");
        return sb.ToString();
    }

    // ── CSV escape helper ─────────────────────────────────────────────────────
    private static string Esc(string s) =>
        s.Contains(',') || s.Contains('"') || s.Contains('\n')
            ? $"\"{s.Replace("\"", "\"\"")}\"" : s;
}

// ── Internal models ───────────────────────────────────────────────────────────

public class BookingReportRow
{
    public Guid     BookingId         { get; set; }
    public string   HotelName         { get; set; } = "";
    public string   Location          { get; set; } = "";
    public string   GuestName         { get; set; } = "";
    public string   GuestEmail        { get; set; } = "";
    public string   RoomCategory      { get; set; } = "";
    public DateTime CheckInDate       { get; set; }
    public DateTime CheckOutDate      { get; set; }
    public int      Nights            { get; set; }
    public int      NumberOfRooms     { get; set; }
    public decimal  TotalPrice        { get; set; }
    public decimal  CommissionRate    { get; set; }
    public decimal  CommissionAmount  { get; set; }
    public decimal  HotelEarnings     { get; set; }
    public decimal  RefundAmount      { get; set; }
    public string   Status            { get; set; } = "";
    public DateTime CreatedAt         { get; set; }
    public string   RazorpayPaymentId { get; set; } = "";
}

public class HotelSummary
{
    public Guid   Id       { get; set; }
    public string Name     { get; set; } = "";
    public string Location { get; set; } = "";
    public double Rating   { get; set; }
    public int    Stars    { get; set; }
}
