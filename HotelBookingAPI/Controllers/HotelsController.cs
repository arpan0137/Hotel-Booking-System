using System.Security.Claims;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Controllers;

[ApiController]
[Route("api/hotels")]
public class HotelsController : ControllerBase
{
    private readonly HotelDbContext _context;
    private readonly Cloudinary _cloudinary;

    public HotelsController(HotelDbContext context, IConfiguration config)
    {
        _context = context;
        var acc = new Account(
            config["Cloudinary:CloudName"],
            config["Cloudinary:ApiKey"],
            config["Cloudinary:ApiSecret"]
        );
        _cloudinary = new Cloudinary(acc);
    }

    private HotelResponseDTO MapToResponseDTO(Hotel hotel)
    {
        return new HotelResponseDTO
        {
            Id = hotel.Id,
            Name = hotel.Name,
            Location = hotel.Location,
            PricePerNight = hotel.PricePerNight,
            AvailableRooms = hotel.AvailableRooms,
            Description = hotel.Description,
            Amenities = string.IsNullOrWhiteSpace(hotel.Amenities) 
                ? new List<string>() 
                : hotel.Amenities.Split(',').Select(a => a.Trim()).ToList(),
            ImageUrl = hotel.Images.FirstOrDefault(i => i.IsPrimary)?.ImageUrl 
                       ?? hotel.Images.FirstOrDefault()?.ImageUrl 
                       ?? string.Empty,
            Images = hotel.Images.Select(i => new HotelImageDTO 
            { 
                Id = i.Id, 
                ImageUrl = i.ImageUrl, 
                IsPrimary = i.IsPrimary 
            }).ToList(),
            StarCategory = hotel.StarCategory,
            Rating = hotel.Rating,
            ReviewCount = hotel.ReviewCount,
            OwnerId = hotel.OwnerId
        };
    }

    // GET /api/hotels/search?location=Ahmedabad
    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] string location)
    {
        var query = _context.Hotels.Include(h => h.Images).AsQueryable();

        if (!string.IsNullOrWhiteSpace(location))
        {
            query = query.Where(h => h.Location.ToLower().Contains(location.ToLower()));
        }

        var hotels = await query.ToListAsync();
        return Ok(hotels.Select(MapToResponseDTO));
    }

    // GET /api/hotels/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var hotel = await _context.Hotels.Include(h => h.Images).FirstOrDefaultAsync(h => h.Id == id);
        if (hotel == null) return NotFound(new { message = "Hotel not found" });

        return Ok(MapToResponseDTO(hotel));
    }

    // GET /api/hotels/my
    [Authorize(Roles = "hotel_admin")]
    [HttpGet("my")]
    public async Task<IActionResult> GetMyHotels()
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var hotels = await _context.Hotels.Include(h => h.Images).Where(h => h.OwnerId == userId).ToListAsync();
        return Ok(hotels.Select(MapToResponseDTO));
    }

    // POST /api/hotels
    [Authorize(Roles = "hotel_admin")]
    [HttpPost]
    public async Task<IActionResult> CreateHotel([FromBody] CreateHotelDTO dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

        var hotel = new Hotel
        {
            Name = dto.Name,
            Location = dto.Location,
            PricePerNight = dto.PricePerNight,
            AvailableRooms = dto.AvailableRooms,
            Description = dto.Description,
            Amenities = dto.Amenities,
            StarCategory = dto.StarCategory,
            OwnerId = userId,
            Images = dto.Images.Select(i => new HotelImage 
            { 
                ImageUrl = i.ImageUrl, 
                PublicId = i.PublicId, 
                IsPrimary = i.IsPrimary 
            }).ToList()
        };

        _context.Hotels.Add(hotel);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = hotel.Id }, MapToResponseDTO(hotel));
    }

    // PUT /api/hotels/{id}
    [Authorize(Roles = "hotel_admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateHotel(int id, [FromBody] UpdateHotelDTO dto)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var hotel = await _context.Hotels.Include(h => h.Images).FirstOrDefaultAsync(h => h.Id == id);

        if (hotel == null) return NotFound(new { message = "Hotel not found" });
        if (hotel.OwnerId != userId) return Forbid(); // Check ownership

        hotel.Name = dto.Name;
        hotel.Location = dto.Location;
        hotel.PricePerNight = dto.PricePerNight;
        hotel.AvailableRooms = dto.AvailableRooms;
        hotel.Description = dto.Description;
        hotel.Amenities = dto.Amenities;
        hotel.StarCategory = dto.StarCategory;

        // Update Images
        // 1. Identify images to delete from Cloudinary
        var currentPublicIds = hotel.Images.Select(i => i.PublicId).ToList();
        var newPublicIds = dto.Images.Select(i => i.PublicId).ToList();
        var toDelete = hotel.Images.Where(i => !newPublicIds.Contains(i.PublicId)).ToList();

        foreach (var img in toDelete)
        {
            await _cloudinary.DestroyAsync(new DeletionParams(img.PublicId));
            _context.HotelImages.Remove(img);
        }

        // 2. Add new images or update existing ones
        foreach (var imgDto in dto.Images)
        {
            var existingImg = hotel.Images.FirstOrDefault(i => i.PublicId == imgDto.PublicId);
            if (existingImg == null)
            {
                hotel.Images.Add(new HotelImage 
                { 
                    ImageUrl = imgDto.ImageUrl, 
                    PublicId = imgDto.PublicId, 
                    IsPrimary = imgDto.IsPrimary 
                });
            }
            else
            {
                existingImg.IsPrimary = imgDto.IsPrimary;
            }
        }

        await _context.SaveChangesAsync();
        return Ok(MapToResponseDTO(hotel));
    }

    // DELETE /api/hotels/{id}
    [Authorize(Roles = "hotel_admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteHotel(int id)
    {
        var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var hotel = await _context.Hotels.Include(h => h.Images).FirstOrDefaultAsync(h => h.Id == id);

        if (hotel == null) return NotFound(new { message = "Hotel not found" });
        if (hotel.OwnerId != userId) return Forbid(); // Check ownership

        // Delete images from Cloudinary
        foreach (var img in hotel.Images)
        {
            if (!string.IsNullOrEmpty(img.PublicId))
            {
                await _cloudinary.DestroyAsync(new DeletionParams(img.PublicId));
            }
        }

        _context.Hotels.Remove(hotel);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Hotel deleted successfully" });
    }

    // POST /api/hotels/upload-image
    [Authorize(Roles = "hotel_admin")]
    [HttpPost("upload-image")]
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file uploaded" });

        using var stream = file.OpenReadStream();
        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Transformation = new Transformation().Width(800).Height(600).Crop("fill")
        };

        var uploadResult = await _cloudinary.UploadAsync(uploadParams);

        if (uploadResult.Error != null)
            return BadRequest(new { message = uploadResult.Error.Message });

        return Ok(new 
        { 
            imageUrl = uploadResult.SecureUrl.ToString(),
            publicId = uploadResult.PublicId 
        });
    }
}
