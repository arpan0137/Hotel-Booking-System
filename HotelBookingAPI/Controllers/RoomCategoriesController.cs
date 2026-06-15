using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class RoomCategoriesController : ControllerBase
{
    private readonly HotelDbContext _context;
    private readonly Cloudinary _cloudinary;

    public RoomCategoriesController(HotelDbContext context, IConfiguration config)
    {
        _context = context;
        var acc = new Account(
            config["Cloudinary:CloudName"],
            config["Cloudinary:ApiKey"],
            config["Cloudinary:ApiSecret"]
        );
        _cloudinary = new Cloudinary(acc);
    }

    // GET: api/RoomCategories/Hotel/{hotelId}
    [HttpGet("Hotel/{hotelId}")]
    public async Task<IActionResult> GetRoomCategoriesByHotel(Guid hotelId, [FromQuery] DateTime? date = null)
    {
        var categories = await _context.RoomCategories
            .Include(r => r.Images)
            .Where(r => r.HotelId == hotelId)
            .ToListAsync();

        var targetDate = (date ?? DateTime.UtcNow).Date;
        var categoryIds = categories.Select(c => c.Id).ToList();
        var availabilityByCategory = await _context.DailyRoomInventories
            .AsNoTracking()
            .Where(inv => categoryIds.Contains(inv.RoomCategoryId) && inv.Date.Date == targetDate)
            .GroupBy(inv => inv.RoomCategoryId)
            .Select(group => new
            {
                RoomCategoryId = group.Key,
                AvailableRooms = group.First().AvailableRooms
            })
            .ToDictionaryAsync(x => x.RoomCategoryId, x => x.AvailableRooms);

        var dtos = categories.Select(c => new RoomCategoryResponseDTO
        {
            Id = c.Id,
            HotelId = c.HotelId,
            Name = c.Name,
            Description = c.Description,
            BedType = c.BedType,
            ViewType = c.ViewType,
            RoomSizeSqFt = c.RoomSizeSqFt,
            PricePerNight = c.PricePerNight,
            Capacity = c.Capacity,
            Amenities = string.IsNullOrEmpty(c.Amenities) ? new List<string>() : c.Amenities.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(a => a.Trim()).ToList(),
            TotalRooms = c.TotalRooms,
            AvailableRooms = availabilityByCategory.TryGetValue(c.Id, out var availableRooms) ? availableRooms : c.TotalRooms,
            Images = c.Images.Select(i => new RoomImageResponseDTO
            {
                Id = i.Id,
                ImageUrl = i.ImageUrl,
                PublicId = i.PublicId
            }).ToList()
        }).ToList();

        return Ok(new { success = true, data = dtos });
    }

    // POST: api/RoomCategories/Hotel/{hotelId}
    [HttpPost("Hotel/{hotelId}")]
    [Authorize(Roles = "hotel_admin,super_admin")]
    public async Task<IActionResult> CreateRoomCategory(Guid hotelId, [FromBody] CreateRoomCategoryDTO dto)
    {
        var hotel = await _context.Hotels.FindAsync(hotelId);
        if (hotel == null) return NotFound(new { success = false, message = "Hotel not found" });

        var userRole = User.FindFirstValue(ClaimTypes.Role);
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? Guid.Empty.ToString());

        if (userRole == "hotel_admin" && hotel.OwnerId != userId) return Forbid();

        var category = new RoomCategory
        {
            HotelId = hotelId,
            Name = dto.Name,
            Description = dto.Description,
            BedType = dto.BedType,
            ViewType = dto.ViewType,
            RoomSizeSqFt = dto.RoomSizeSqFt,
            PricePerNight = dto.PricePerNight,
            Capacity = dto.Capacity,
            Amenities = dto.Amenities,
            TotalRooms = dto.TotalRooms,
            Images = dto.Images.Select(i => new RoomImage
            {
                ImageUrl = i.ImageUrl,
                PublicId = i.PublicId
            }).ToList()
        };

        _context.RoomCategories.Add(category);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Room category created successfully" });
    }

    // PUT: api/RoomCategories/{id}
    [HttpPut("{id}")]
    [Authorize(Roles = "hotel_admin,super_admin")]
    public async Task<IActionResult> UpdateRoomCategory(Guid id, [FromBody] UpdateRoomCategoryDTO dto)
    {
        var category = await _context.RoomCategories
            .Include(c => c.Hotel)
            .Include(c => c.Images)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null) return NotFound(new { success = false, message = "Room category not found" });

        var userRole = User.FindFirstValue(ClaimTypes.Role);
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? Guid.Empty.ToString());

        if (userRole == "hotel_admin" && category.Hotel?.OwnerId != userId) return Forbid();

        category.Name = dto.Name;
        category.Description = dto.Description;
        category.BedType = dto.BedType;
        category.ViewType = dto.ViewType;
        category.RoomSizeSqFt = dto.RoomSizeSqFt;
        category.PricePerNight = dto.PricePerNight;
        category.Capacity = dto.Capacity;
        category.Amenities = dto.Amenities;
        category.TotalRooms = dto.TotalRooms;
        category.UpdatedAt = DateTime.UtcNow;

        var currentPublicIds = category.Images.Select(i => i.PublicId).ToList();
        var newPublicIds = dto.Images.Select(i => i.PublicId).ToList();
        var toDelete = category.Images.Where(i => !newPublicIds.Contains(i.PublicId)).ToList();

        foreach (var img in toDelete)
        {
            if (!string.IsNullOrEmpty(img.PublicId))
            {
                await _cloudinary.DestroyAsync(new DeletionParams(img.PublicId));
            }
            _context.RoomImages.Remove(img);
        }

        foreach (var imgDto in dto.Images)
        {
            if (!category.Images.Any(i => i.PublicId == imgDto.PublicId))
            {
                // Add new image to the navigation collection so EF tracks it correctly
                category.Images.Add(new RoomImage
                {
                    ImageUrl = imgDto.ImageUrl,
                    PublicId = imgDto.PublicId,
                    RoomCategoryId = category.Id
                });
            }
        }

        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Room category updated successfully" });
    }

    // DELETE: api/RoomCategories/{id}
    [HttpDelete("{id}")]
    [Authorize(Roles = "hotel_admin,super_admin")]
    public async Task<IActionResult> DeleteRoomCategory(Guid id)
    {
        var category = await _context.RoomCategories
            .Include(c => c.Hotel)
            .Include(c => c.Images)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null) return NotFound(new { success = false, message = "Room category not found" });

        var userRole = User.FindFirstValue(ClaimTypes.Role);
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? Guid.Empty.ToString());

        if (userRole == "hotel_admin" && category.Hotel?.OwnerId != userId) return Forbid();

        foreach (var img in category.Images)
        {
            if (!string.IsNullOrEmpty(img.PublicId))
            {
                await _cloudinary.DestroyAsync(new DeletionParams(img.PublicId));
            }
        }

        _context.RoomCategories.Remove(category);
        await _context.SaveChangesAsync();

        return Ok(new { success = true, message = "Room category deleted successfully" });
    }
}
