using System.Security.Claims;
using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using HotelBookingAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class BookingsController : ControllerBase
{
    private readonly HotelDbContext _context;
    private readonly IBookingService _bookingService;

    public BookingsController(HotelDbContext context, IBookingService bookingService)
    {
        _context = context;
        _bookingService = bookingService;
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateBooking([FromBody] BookingRequestDto request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var booking = await _bookingService.CreateBookingAsync(userId, request);
        if (booking == null)
        {
            return BadRequest(new { message = "Booking could not be created. Please verify room availability, dates and room category." });
        }

        return Ok(new { message = "Booking created successfully", bookingId = booking.Id });
    }

    [HttpGet("my-bookings")]
    [Authorize]
    public async Task<IActionResult> GetMyBookings()
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var bookings = await _context.Bookings
            .Include(b => b.Hotel)
            .Include(b => b.RoomCategory)
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BookingResponseDto
            {
                Id = b.Id,
                HotelId = b.HotelId,
                HotelName = b.Hotel!.Name,
                RoomCategoryId = b.RoomCategoryId,
                RoomCategoryName = b.RoomCategory != null ? b.RoomCategory.Name : "Standard Room",
                Location = b.Hotel.Location,
                UserId = b.UserId,
                UserName = b.User!.Name,
                CheckInDate = b.CheckInDate,
                CheckOutDate = b.CheckOutDate,
                NumberOfRooms = b.NumberOfRooms,
                TotalPrice = b.TotalPrice,
                RefundAmount = b.RefundAmount,
                Status = b.Status,
                CreatedAt = b.CreatedAt
            })
            .ToListAsync();

        return Ok(bookings);
    }

    [HttpGet("hotel/{hotelId}")]
    [Authorize(Roles = "hotel_admin,super_admin")]
    public async Task<IActionResult> GetHotelBookings(Guid hotelId)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var hotel = await _context.Hotels.FindAsync(hotelId);
        if (hotel == null) return NotFound("Hotel not found");

        if (role != "super_admin" && hotel.OwnerId != userId)
        {
            return Forbid();
        }

        var bookings = await _context.Bookings
            .Include(b => b.User)
            .Include(b => b.Hotel)
            .Include(b => b.RoomCategory)
            .Where(b => b.HotelId == hotelId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BookingResponseDto
            {
                Id = b.Id,
                HotelId = b.HotelId,
                HotelName = b.Hotel!.Name,
                RoomCategoryId = b.RoomCategoryId,
                RoomCategoryName = b.RoomCategory != null ? b.RoomCategory.Name : "Standard Room",
                Location = b.Hotel.Location,
                UserId = b.UserId,
                UserName = b.User!.Name,
                CheckInDate = b.CheckInDate,
                CheckOutDate = b.CheckOutDate,
                NumberOfRooms = b.NumberOfRooms,
                TotalPrice = b.TotalPrice,
                RefundAmount = b.RefundAmount,
                Status = b.Status,
                CreatedAt = b.CreatedAt
            })
            .ToListAsync();

        return Ok(bookings);
    }

    [HttpPatch("{id}/status")]
    [Authorize(Roles = "hotel_admin,super_admin")]
    public async Task<IActionResult> UpdateBookingStatus(Guid id, [FromBody] UpdateBookingStatusDto dto)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var role = User.FindFirst(ClaimTypes.Role)?.Value;

        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId) || string.IsNullOrEmpty(role))
            return Unauthorized();

        var booking = await _bookingService.UpdateBookingStatusAsync(userId, role, id, dto.Status);
        if (booking == null)
        {
            return BadRequest(new { message = "Could not update booking status. Verify permissions and status value." });
        }

        return Ok(new { message = "Booking status updated successfully" });
    }

    [HttpPatch("{id}/cancel")]
    [Authorize]
    public async Task<IActionResult> CancelBooking(Guid id)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var booking = await _bookingService.CancelBookingAsync(userId, id);
        if (booking == null)
        {
            return BadRequest(new { message = "Booking cannot be cancelled in its current state." });
        }

        return Ok(new { message = "Booking cancelled successfully", refundAmount = booking.RefundAmount });
    }

    [HttpGet("{id}/refund-preview")]
    [Authorize]
    public async Task<IActionResult> GetRefundPreview(Guid id)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var booking = await _context.Bookings.Include(b => b.Hotel).FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return NotFound("Booking not found");

        if (booking.UserId != userId)
        {
            return Forbid();
        }

        if (booking.Status == "Cancelled" || booking.Status == "Completed")
        {
            return BadRequest(new { message = "Booking cannot be cancelled in its current state." });
        }

        decimal refundAmount = 0;

        if (booking.Hotel!.CancellationType == "NonRefundable")
        {
            refundAmount = 0;
        }
        else if (booking.Hotel.CancellationType == "Free24H")
        {
            if (DateTime.UtcNow < booking.CheckInDate.AddDays(-1))
            {
                refundAmount = booking.TotalPrice;
            }
            else
            {
                refundAmount = 0;
            }
        }
        else if (booking.Hotel.CancellationType == "Partial50")
        {
            refundAmount = booking.TotalPrice * 0.50m;
        }
        else if (booking.Hotel.CancellationType == "Custom")
        {
            if (DateTime.UtcNow < booking.CheckInDate.AddDays(-booking.Hotel.CustomFreeCancellationDays))
            {
                refundAmount = booking.TotalPrice;
            }
            else
            {
                refundAmount = booking.TotalPrice * (booking.Hotel.CustomPartialRefundPercentage / 100);
            }
        }

        return Ok(new { refundAmount = refundAmount, totalPrice = booking.TotalPrice });
    }
}

public class UpdateBookingStatusDto
{
    public string Status { get; set; } = string.Empty;
}
