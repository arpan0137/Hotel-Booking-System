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

        var roomCategory = await _context.RoomCategories.FindAsync(request.RoomCategoryId);
        if (roomCategory == null)
            return NotFound("Room category not found.");

        if (roomCategory.HotelId != request.HotelId)
            return BadRequest(new { message = "Invalid hotel for this room category." });

        if (request.CheckInDate.Date < DateTime.UtcNow.Date || request.CheckInDate >= request.CheckOutDate)
            return BadRequest(new { message = "Invalid check-in or check-out dates." });

        if (request.NumberOfRooms <= 0)
            return BadRequest(new { message = "Please select at least one room." });

        var days = (request.CheckOutDate - request.CheckInDate).Days;

        // Date-based availability check
        for (int i = 0; i < days; i++)
        {
            var date = request.CheckInDate.AddDays(i).Date;
            var dailyInv = await _context.DailyRoomInventories
                .FirstOrDefaultAsync(d => d.RoomCategoryId == request.RoomCategoryId && d.Date.Date == date);
                
            int availableRooms = dailyInv != null ? dailyInv.AvailableRooms : roomCategory.TotalRooms;
            
            if (availableRooms < request.NumberOfRooms)
            {
                return BadRequest(new { message = $"Not enough rooms available on {date:MMM dd, yyyy}." });
            }
        }

        // Deduct inventory
        for (int i = 0; i < days; i++)
        {
            var date = request.CheckInDate.AddDays(i).Date;
            var dailyInv = await _context.DailyRoomInventories
                .FirstOrDefaultAsync(d => d.RoomCategoryId == request.RoomCategoryId && d.Date.Date == date);
                
            if (dailyInv == null)
            {
                dailyInv = new DailyRoomInventory
                {
                    RoomCategoryId = request.RoomCategoryId,
                    Date = date,
                    AvailableRooms = roomCategory.TotalRooms - request.NumberOfRooms
                };
                _context.DailyRoomInventories.Add(dailyInv);
            }
            else
            {
                dailyInv.AvailableRooms -= request.NumberOfRooms;
            }
        }

        var totalPrice = days * roomCategory.PricePerNight * request.NumberOfRooms;

        var booking = new Booking
        {
            HotelId = request.HotelId,
            RoomCategoryId = request.RoomCategoryId,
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

        if (dto.Status == "Cancelled" && booking.Status != "Cancelled")
        {
            // Calculate Refund
            if (booking.Hotel!.CancellationType == "NonRefundable")
            {
                booking.RefundAmount = 0;
            }
            else if (booking.Hotel.CancellationType == "Free24H")
            {
                if (DateTime.UtcNow < booking.CheckInDate.AddDays(-1))
                {
                    booking.RefundAmount = booking.TotalPrice;
                }
                else
                {
                    booking.RefundAmount = 0;
                }
            }
            else if (booking.Hotel.CancellationType == "Partial50")
            {
                booking.RefundAmount = booking.TotalPrice * 0.50m;
            }
            else if (booking.Hotel.CancellationType == "Custom")
            {
                if (DateTime.UtcNow < booking.CheckInDate.AddDays(-booking.Hotel.CustomFreeCancellationDays))
                {
                    booking.RefundAmount = booking.TotalPrice;
                }
                else
                {
                    booking.RefundAmount = booking.TotalPrice * (booking.Hotel.CustomPartialRefundPercentage / 100);
                }
            }

            // Restore Inventory
            if (booking.RoomCategoryId.HasValue)
            {
                var days = (booking.CheckOutDate - booking.CheckInDate).Days;
                for (int i = 0; i < days; i++)
                {
                    var date = booking.CheckInDate.AddDays(i).Date;
                    var dailyInv = await _context.DailyRoomInventories
                        .FirstOrDefaultAsync(d => d.RoomCategoryId == booking.RoomCategoryId.Value && d.Date.Date == date);
                        
                    if (dailyInv != null)
                    {
                        dailyInv.AvailableRooms += booking.NumberOfRooms;
                    }
                }
            }
        }

        booking.Status = dto.Status;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Booking status updated successfully" });
    }

    [HttpPatch("{id}/cancel")]
    [Authorize]
    public async Task<IActionResult> CancelBooking(Guid id)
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

        // Refund calculation
        if (booking.Hotel!.CancellationType == "NonRefundable")
        {
            booking.RefundAmount = 0;
        }
        else if (booking.Hotel.CancellationType == "Free24H")
        {
            if (DateTime.UtcNow < booking.CheckInDate.AddDays(-1))
            {
                booking.RefundAmount = booking.TotalPrice;
            }
            else
            {
                booking.RefundAmount = 0;
            }
        }
        else if (booking.Hotel.CancellationType == "Partial50")
        {
            booking.RefundAmount = booking.TotalPrice * 0.50m;
        }
        else if (booking.Hotel.CancellationType == "Custom")
        {
            if (DateTime.UtcNow < booking.CheckInDate.AddDays(-booking.Hotel.CustomFreeCancellationDays))
            {
                booking.RefundAmount = booking.TotalPrice;
            }
            else
            {
                booking.RefundAmount = booking.TotalPrice * (booking.Hotel.CustomPartialRefundPercentage / 100);
            }
        }

        // Restore inventory
        if (booking.RoomCategoryId.HasValue)
        {
            var days = (booking.CheckOutDate - booking.CheckInDate).Days;
            for (int i = 0; i < days; i++)
            {
                var date = booking.CheckInDate.AddDays(i).Date;
                var dailyInv = await _context.DailyRoomInventories
                    .FirstOrDefaultAsync(d => d.RoomCategoryId == booking.RoomCategoryId.Value && d.Date.Date == date);
                    
                if (dailyInv != null)
                {
                    dailyInv.AvailableRooms += booking.NumberOfRooms;
                }
            }
        }

        booking.Status = "Cancelled";
        await _context.SaveChangesAsync();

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
