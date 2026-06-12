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
            OwnerId = hotel.OwnerId,
            CancellationType = hotel.CancellationType,
            CustomFreeCancellationDays = hotel.CustomFreeCancellationDays,
            CustomPartialRefundPercentage = hotel.CustomPartialRefundPercentage,
            CustomPolicyDescription = hotel.CustomPolicyDescription
        };
    }

    // GET /api/hotels/search?location=Ahmedabad&minPrice=1000&maxPrice=5000&minRating=4&amenities=Wifi,Pool&sortBy=price_asc&page=1&pageSize=10
    [HttpGet("search")]
    public async Task<IActionResult> Search([FromQuery] HotelSearchDTO search)
    {
        var query = _context.Hotels.Include(h => h.Images).AsQueryable();

        // 1. Filtering
        if (!string.IsNullOrWhiteSpace(search.Location))
        {
            query = query.Where(h => h.Location.ToLower().Contains(search.Location.ToLower()));
        }

        if (search.MinPrice.HasValue)
        {
            query = query.Where(h => h.PricePerNight >= search.MinPrice.Value);
        }

        if (search.MaxPrice.HasValue)
        {
            query = query.Where(h => h.PricePerNight <= search.MaxPrice.Value);
        }

        if (search.MinRating.HasValue)
        {
            query = query.Where(h => h.Rating >= search.MinRating.Value);
        }

        if (!string.IsNullOrWhiteSpace(search.Amenities))
        {
            var amenityList = search.Amenities.Split(',').Select(a => a.Trim().ToLower()).ToList();
            foreach (var amenity in amenityList)
            {
                query = query.Where(h => h.Amenities.ToLower().Contains(amenity));
            }
        }

        // 2. Availability Filtering
        if (search.CheckIn.HasValue && search.CheckOut.HasValue && search.Rooms.HasValue)
        {
            var checkIn = search.CheckIn.Value;
            var checkOut = search.CheckOut.Value;
            var requiredRooms = search.Rooms.Value;

            query = query.Where(h => h.AvailableRooms - (h.Bookings
                .Where(b => b.Status != "Cancelled" && b.CheckInDate.Date < checkOut.Date && b.CheckOutDate.Date > checkIn.Date)
                .Sum(b => (int?)b.NumberOfRooms) ?? 0) >= requiredRooms);
        }

        // 3. Sorting
        query = search.SortBy switch
        {
            "price_asc" => query.OrderBy(h => h.PricePerNight),
            "price_desc" => query.OrderByDescending(h => h.PricePerNight),
            "rating_desc" => query.OrderByDescending(h => h.Rating),
            _ => query.OrderByDescending(h => h.Id) // Default sort
        };

        // 3. Pagination
        var totalCount = await query.CountAsync();
        var hotels = await query
            .Skip((search.Page - 1) * search.PageSize)
            .Take(search.PageSize)
            .ToListAsync();

        var response = new PagedResponseDTO<HotelResponseDTO>
        {
            Items = hotels.Select(MapToResponseDTO).ToList(),
            TotalCount = totalCount,
            Page = search.Page,
            PageSize = search.PageSize
        };

        return Ok(response);
    }

    // GET /api/hotels/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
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
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        var hotels = await _context.Hotels.Include(h => h.Images).Where(h => h.OwnerId == userId).ToListAsync();
        return Ok(hotels.Select(MapToResponseDTO));
    }

    // POST /api/hotels
    [Authorize(Roles = "hotel_admin")]
    [HttpPost]
    public async Task<IActionResult> CreateHotel([FromBody] CreateHotelDTO dto)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

        var hotel = new Hotel
        {
            Name = dto.Name,
            Location = dto.Location,
            PricePerNight = dto.PricePerNight,
            AvailableRooms = dto.AvailableRooms,
            Description = dto.Description,
            Amenities = dto.Amenities,
            StarCategory = dto.StarCategory,
            CancellationType = dto.CancellationType,
            CustomFreeCancellationDays = dto.CustomFreeCancellationDays,
            CustomPartialRefundPercentage = dto.CustomPartialRefundPercentage,
            CustomPolicyDescription = dto.CustomPolicyDescription,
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
    public async Task<IActionResult> UpdateHotel(Guid id, [FromBody] UpdateHotelDTO dto)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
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
        hotel.CancellationType = dto.CancellationType;
        hotel.CustomFreeCancellationDays = dto.CustomFreeCancellationDays;
        hotel.CustomPartialRefundPercentage = dto.CustomPartialRefundPercentage;
        hotel.CustomPolicyDescription = dto.CustomPolicyDescription;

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
                _context.HotelImages.Add(new HotelImage 
                { 
                    ImageUrl = imgDto.ImageUrl, 
                    PublicId = imgDto.PublicId, 
                    IsPrimary = imgDto.IsPrimary,
                    HotelId = hotel.Id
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
    public async Task<IActionResult> DeleteHotel(Guid id)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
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
