using HotelBookingAPI.Data;
using HotelBookingAPI.Email.Services;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Services
{
    public class AuthService : IAuthService
    {
        private readonly HotelDbContext _context;
        private readonly IEmailService _emailService;
        private readonly ILogger<AuthService> _logger;

        public AuthService(HotelDbContext context, IEmailService emailService, ILogger<AuthService> logger)
        {
            _context = context;
            _emailService = emailService;
            _logger = logger;
        }

        public async Task<bool> RegisterUserAsync(RegisterDTO dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                return false;

            var user = new User
            {
                Name = dto.Name,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = "user",
                Status = "approved"
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            try
            {
                await _emailService.SendTemplateEmailAsync(user.Email, "Welcome to HotelLux! 🎉", "RegistrationSuccess", new Dictionary<string, string>
                {
                    { "userName", user.Name }
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send registration success email to {Email}", user.Email);
            }

            return true;
        }

        public async Task<bool> RegisterHotelAdminAsync(RegisterDTO dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email == dto.Email))
                return false;

            var user = new User
            {
                Name = dto.Name,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = "hotel_admin",
                Status = "pending"
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            try
            {
                // Send registration pending success to hotel admin
                await _emailService.SendTemplateEmailAsync(user.Email, "Hotel Admin Registration Received", "RegistrationSuccess", new Dictionary<string, string>
                {
                    { "userName", user.Name }
                });

                // Inform super admins
                var superAdmins = await _context.Users.Where(u => u.Role == "super_admin").ToListAsync();
                foreach (var sa in superAdmins)
                {
                    await _emailService.SendTemplateEmailAsync(sa.Email, "New Hotel Admin Request Awaiting Approval", "NewHotelAdminRequest", new Dictionary<string, string>
                    {
                        { "adminName", sa.Name },
                        { "userName", user.Name },
                        { "userEmail", user.Email }
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send notifications for hotel admin registration {Email}", user.Email);
            }

            return true;
        }
    }
}
