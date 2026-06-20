using HotelBookingAPI.Data;
using HotelBookingAPI.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "super_admin")]
public class AdminController : ControllerBase
{
    private readonly HotelDbContext _context;

    public AdminController(HotelDbContext context)
    {
        _context = context;
    }

    // GET /api/admin/requests
    [HttpGet("requests")]
    public async Task<IActionResult> GetPendingRequests()
    {
        var pending = await _context.Users
            .Where(u => u.Role == "hotel_admin" && u.Status == "pending")
            .Select(u => new UserDTO
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Role = u.Role,
                Status = u.Status
            })
            .ToListAsync();

        return Ok(pending);
    }

    // GET /api/admin/users
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _context.Users
            .Select(u => new UserDTO
            {
                Id = u.Id,
                Name = u.Name,
                Email = u.Email,
                Role = u.Role,
                Status = u.Status
            })
            .ToListAsync();

        return Ok(users);
    }

    // PUT /api/admin/approve/{id}
    [HttpPut("approve/{id}")]
    public async Task<IActionResult> Approve(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        user.Status = "approved";
        await _context.SaveChangesAsync();

        return Ok(new { message = $"{user.Name} approved successfully." });
    }

    // PUT /api/admin/reject/{id}
    [HttpPut("reject/{id}")]
    public async Task<IActionResult> Reject(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        user.Status = "rejected";
        await _context.SaveChangesAsync();

        return Ok(new { message = $"{user.Name} rejected." });
    }

    // GET /api/admin/hotel-ownership
    [HttpGet("hotel-ownership")]
    public async Task<IActionResult> GetHotelOwnership()
    {
        var hotelAdmins = await _context.Users
            .Where(u => u.Role == "hotel_admin" && u.Status == "approved")
            .OrderBy(u => u.Name)
            .ToListAsync();

        var result = new List<object>();

        foreach (var admin in hotelAdmins)
        {
            var hotels = await _context.Hotels
                .Where(h => h.OwnerId == admin.Id)
                .Select(h => new
                {
                    h.Id,
                    h.Name,
                    h.Location,
                    h.StarCategory,
                    h.Rating,
                    h.PricePerNight,
                    h.AvailableRooms,
                    h.CreatedAt
                })
                .OrderBy(h => h.Name)
                .ToListAsync();

            result.Add(new
            {
                AdminId   = admin.Id,
                AdminName = admin.Name,
                AdminEmail = admin.Email,
                HotelCount = hotels.Count,
                Hotels     = hotels
            });
        }

        return Ok(result);
    }
}
