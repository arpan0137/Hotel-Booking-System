using HotelBookingAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Data;

public class HotelDbContext : DbContext
{
    public HotelDbContext(DbContextOptions<HotelDbContext> options) : base(options) { }

    public DbSet<Hotel> Hotels => Set<Hotel>();
    public DbSet<User> Users => Set<User>();
    public DbSet<HotelImage> HotelImages => Set<HotelImage>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<RoomCategory> RoomCategories => Set<RoomCategory>();
    public DbSet<RoomImage> RoomImages => Set<RoomImage>();
    public DbSet<DailyRoomInventory> DailyRoomInventories => Set<DailyRoomInventory>();
    public DbSet<CommissionSetting> CommissionSettings => Set<CommissionSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<Hotel>()
            .Property(h => h.PricePerNight)
            .HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Hotel>()
            .HasOne(h => h.Owner)
            .WithMany()
            .HasForeignKey(h => h.OwnerId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Hotel>()
            .HasMany(h => h.Images)
            .WithOne(i => i.Hotel)
            .HasForeignKey(i => i.HotelId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Review>()
            .HasOne(r => r.Hotel)
            .WithMany(h => h.Reviews)
            .HasForeignKey(r => r.HotelId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Review>()
            .HasOne(r => r.User)
            .WithMany()
            .HasForeignKey(r => r.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Booking>()
            .Property(b => b.TotalPrice)
            .HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Booking>()
            .Property(b => b.CommissionRate)
            .HasColumnType("decimal(5,2)");

        modelBuilder.Entity<Booking>()
            .Property(b => b.CommissionAmount)
            .HasColumnType("decimal(18,2)");

        modelBuilder.Entity<Booking>()
            .Property(b => b.HotelEarnings)
            .HasColumnType("decimal(18,2)");

        modelBuilder.Entity<CommissionSetting>()
            .Property(c => c.Rate)
            .HasColumnType("decimal(5,2)");

        modelBuilder.Entity<CommissionSetting>()
            .HasOne(c => c.UpdatedByUser)
            .WithMany()
            .HasForeignKey(c => c.UpdatedByUserId)
            .OnDelete(DeleteBehavior.SetNull);

        // Seed default commission setting (10%)
        modelBuilder.Entity<CommissionSetting>().HasData(
            new CommissionSetting
            {
                Id = 1,
                Rate = 10.00m,
                IsActive = true,
                UpdatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                UpdatedByUserId = null
            }
        );

        modelBuilder.Entity<Booking>()
            .HasOne(b => b.Hotel)
            .WithMany(h => h.Bookings)
            .HasForeignKey(b => b.HotelId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Booking>()
            .HasOne(b => b.User)
            .WithMany(u => u.Bookings)
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<RoomCategory>()
            .Property(r => r.PricePerNight)
            .HasColumnType("decimal(18,2)");

        modelBuilder.Entity<RoomCategory>()
            .HasOne(r => r.Hotel)
            .WithMany(h => h.RoomCategories)
            .HasForeignKey(r => r.HotelId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<RoomCategory>()
            .HasMany(r => r.Images)
            .WithOne(i => i.RoomCategory)
            .HasForeignKey(i => i.RoomCategoryId)
            .OnDelete(DeleteBehavior.Cascade);

        // Seed Super Admin (password: Admin@123)
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = Guid.Parse("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                Name = "Super Admin",
                Email = "admin@hotelbooking.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "super_admin",
                Status = "approved"
            }
        );
    }
}
