using System.Security.Claims;
using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class BookingsController : ControllerBase
{
    private readonly HotelDbContext _context;

    public BookingsController(HotelDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateBooking([FromBody] BookingRequestDto request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var hotel = await _context.Hotels.FindAsync(request.HotelId);
        if (hotel == null)
            return NotFound("Hotel not found.");

        if (request.CheckInDate.Date < DateTime.UtcNow.Date || request.CheckInDate >= request.CheckOutDate)
            return BadRequest(new { message = "Invalid check-in or check-out dates." });

        if (request.NumberOfRooms <= 0)
            return BadRequest(new { message = "Please select at least one room." });

        // Check availability
        var overlappingBookingsRooms = await _context.Bookings
            .Where(b => b.HotelId == request.HotelId &&
                        b.Status != "Cancelled" &&
                        b.CheckInDate < request.CheckOutDate &&
                        b.CheckOutDate > request.CheckInDate)
            .SumAsync(b => b.NumberOfRooms);

        if (overlappingBookingsRooms + request.NumberOfRooms > hotel.AvailableRooms)
        {
            return BadRequest(new { message = "Not enough rooms available for the selected dates." });
        }

        var days = (request.CheckOutDate - request.CheckInDate).Days;
        var totalPrice = days * hotel.PricePerNight * request.NumberOfRooms;

        var booking = new Booking
        {
            HotelId = request.HotelId,
            UserId = userId,
            CheckInDate = request.CheckInDate,
            CheckOutDate = request.CheckOutDate,
            NumberOfRooms = request.NumberOfRooms,
            TotalPrice = totalPrice,
            Status = "Pending"
        };

        _context.Bookings.Add(booking);
        await _context.SaveChangesAsync();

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
            .Where(b => b.UserId == userId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BookingResponseDto
            {
                Id = b.Id,
                HotelId = b.HotelId,
                HotelName = b.Hotel!.Name,
                Location = b.Hotel.Location,
                UserId = b.UserId,
                UserName = b.User!.Name,
                CheckInDate = b.CheckInDate,
                CheckOutDate = b.CheckOutDate,
                NumberOfRooms = b.NumberOfRooms,
                TotalPrice = b.TotalPrice,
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
            .Where(b => b.HotelId == hotelId)
            .OrderByDescending(b => b.CreatedAt)
            .Select(b => new BookingResponseDto
            {
                Id = b.Id,
                HotelId = b.HotelId,
                HotelName = b.Hotel!.Name,
                Location = b.Hotel.Location,
                UserId = b.UserId,
                UserName = b.User!.Name,
                CheckInDate = b.CheckInDate,
                CheckOutDate = b.CheckOutDate,
                NumberOfRooms = b.NumberOfRooms,
                TotalPrice = b.TotalPrice,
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

        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var booking = await _context.Bookings.Include(b => b.Hotel).FirstOrDefaultAsync(b => b.Id == id);
        if (booking == null) return NotFound("Booking not found");

        if (role != "super_admin" && booking.Hotel!.OwnerId != userId)
        {
            return Forbid();
        }

        var validStatuses = new[] { "Pending", "Confirmed", "Cancelled", "Completed" };
        if (!validStatuses.Contains(dto.Status))
        {
            return BadRequest("Invalid status");
        }

        booking.Status = dto.Status;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Booking status updated successfully" });
    }
}

public class UpdateBookingStatusDto
{
    public string Status { get; set; } = string.Empty;
}
