using HotelBookingAPI.Data;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace HotelBookingAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReviewsController : ControllerBase
    {
        private readonly HotelDbContext _context;

        public ReviewsController(HotelDbContext context)
        {
            _context = context;
        }

        [HttpGet("hotel/{hotelId}")]
        public async Task<ActionResult<IEnumerable<ReviewReadDTO>>> GetHotelReviews(Guid hotelId)
        {
            var reviews = await _context.Reviews
                .Include(r => r.User)
                .Where(r => r.HotelId == hotelId)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReviewReadDTO
                {
                    Id = r.Id,
                    HotelId = r.HotelId,
                    UserId = r.UserId,
                    UserName = r.User != null ? r.User.Name : "Anonymous",
                    Rating = r.Rating,
                    Comment = r.Comment,
                    CreatedAt = r.CreatedAt
                })
                .ToListAsync();

            return Ok(reviews);
        }

        [Authorize]
        [HttpPost]
        public async Task<ActionResult<ReviewReadDTO>> CreateReview(ReviewCreateDTO reviewDto)
        {
            var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            // Check if hotel exists
            var hotel = await _context.Hotels.FindAsync(reviewDto.HotelId);
            if (hotel == null) return NotFound("Hotel not found");

            var review = new Review
            {
                HotelId = reviewDto.HotelId,
                UserId = userId,
                Rating = reviewDto.Rating,
                Comment = reviewDto.Comment,
                CreatedAt = DateTime.UtcNow
            };

            _context.Reviews.Add(review);

            // Update Hotel Average Rating
            var allReviews = await _context.Reviews
                .Where(r => r.HotelId == reviewDto.HotelId)
                .Select(r => r.Rating)
                .ToListAsync();
            
            allReviews.Add(review.Rating);
            
            hotel.Rating = Math.Round(allReviews.Average(), 1);
            hotel.ReviewCount = allReviews.Count;

            await _context.SaveChangesAsync();

            // Fetch user for name
            var user = await _context.Users.FindAsync(userId);

            var readDto = new ReviewReadDTO
            {
                Id = review.Id,
                HotelId = review.HotelId,
                UserId = review.UserId,
                UserName = user?.Name ?? "Anonymous",
                Rating = review.Rating,
                Comment = review.Comment,
                CreatedAt = review.CreatedAt
            };

            return CreatedAtAction(nameof(GetHotelReviews), new { hotelId = review.HotelId }, readDto);
        }
    }
}
