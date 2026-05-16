using System;
using System.ComponentModel.DataAnnotations;

namespace HotelBookingAPI.Models
{
    public class Review
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        
        [Required]
        public Guid HotelId { get; set; }
        public Hotel? Hotel { get; set; }
        
        [Required]
        public Guid UserId { get; set; }
        public User? User { get; set; }
        
        [Range(1, 5)]
        public int Rating { get; set; }
        
        [Required]
        [MaxLength(1000)]
        public string Comment { get; set; } = string.Empty;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
