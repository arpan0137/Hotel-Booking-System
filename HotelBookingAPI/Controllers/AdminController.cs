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
}
