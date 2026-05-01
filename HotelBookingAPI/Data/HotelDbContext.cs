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

        // Seed Super Admin (password: Admin@123)
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1,
                Name = "Super Admin",
                Email = "admin@hotelbooking.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "super_admin",
                Status = "approved"
            }
        );

        // Seed Hotels
        modelBuilder.Entity<Hotel>().HasData(
            // Surat
            new Hotel { Id = 1,  Name = "Hotel Royal",              Location = "Surat",     PricePerNight = 2500,  AvailableRooms = 5  },
            new Hotel { Id = 2,  Name = "The Grand Palace",          Location = "Surat",     PricePerNight = 4500,  AvailableRooms = 3  },
            new Hotel { Id = 3,  Name = "Comfort Inn",               Location = "Surat",     PricePerNight = 999,   AvailableRooms = 10 },
            new Hotel { Id = 4,  Name = "Lords Inn Surat",           Location = "Surat",     PricePerNight = 1800,  AvailableRooms = 8  },
            new Hotel { Id = 5,  Name = "The Emerald Hotel",         Location = "Surat",     PricePerNight = 3200,  AvailableRooms = 6  },
            new Hotel { Id = 6,  Name = "Lemon Tree Surat",          Location = "Surat",     PricePerNight = 2200,  AvailableRooms = 12 },

            // Mumbai
            new Hotel { Id = 7,  Name = "Hotel Taj Residency",       Location = "Mumbai",    PricePerNight = 8000,  AvailableRooms = 2  },
            new Hotel { Id = 8,  Name = "Sea View Resort",           Location = "Mumbai",    PricePerNight = 5500,  AvailableRooms = 7  },
            new Hotel { Id = 9,  Name = "Budget Stay Mumbai",        Location = "Mumbai",    PricePerNight = 1200,  AvailableRooms = 15 },
            new Hotel { Id = 10, Name = "The Oberoi Mumbai",         Location = "Mumbai",    PricePerNight = 12000, AvailableRooms = 3  },
            new Hotel { Id = 11, Name = "Trident Nariman Point",     Location = "Mumbai",    PricePerNight = 9500,  AvailableRooms = 4  },
            new Hotel { Id = 12, Name = "Ibis Mumbai Airport",       Location = "Mumbai",    PricePerNight = 3800,  AvailableRooms = 9  },

            // Delhi
            new Hotel { Id = 13, Name = "Heritage Hotel",            Location = "Delhi",     PricePerNight = 3500,  AvailableRooms = 4  },
            new Hotel { Id = 14, Name = "Capitol Hotel",             Location = "Delhi",     PricePerNight = 6000,  AvailableRooms = 6  },
            new Hotel { Id = 15, Name = "The Imperial Delhi",        Location = "Delhi",     PricePerNight = 10000, AvailableRooms = 2  },
            new Hotel { Id = 16, Name = "Lalit New Delhi",           Location = "Delhi",     PricePerNight = 7500,  AvailableRooms = 5  },
            new Hotel { Id = 17, Name = "Bloom Hotel Delhi",         Location = "Delhi",     PricePerNight = 2100,  AvailableRooms = 11 },
            new Hotel { Id = 18, Name = "Hotel City Star Delhi",     Location = "Delhi",     PricePerNight = 1500,  AvailableRooms = 14 },

            // Bangalore
            new Hotel { Id = 19, Name = "Green Valley Inn",          Location = "Bangalore", PricePerNight = 2800,  AvailableRooms = 8  },
            new Hotel { Id = 20, Name = "Tech Park Suites",          Location = "Bangalore", PricePerNight = 3200,  AvailableRooms = 5  },
            new Hotel { Id = 21, Name = "The Leela Palace Bangalore", Location = "Bangalore", PricePerNight = 11000, AvailableRooms = 2  },
            new Hotel { Id = 22, Name = "Taj MG Road Bangalore",     Location = "Bangalore", PricePerNight = 8500,  AvailableRooms = 3  },
            new Hotel { Id = 23, Name = "Ibis Bengaluru City",       Location = "Bangalore", PricePerNight = 2400,  AvailableRooms = 10 },

            // Ahmedabad
            new Hotel { Id = 24, Name = "Novotel Ahmedabad",         Location = "Ahmedabad", PricePerNight = 4200,  AvailableRooms = 7  },
            new Hotel { Id = 25, Name = "Hyatt Regency Ahmedabad",   Location = "Ahmedabad", PricePerNight = 6500,  AvailableRooms = 4  },
            new Hotel { Id = 26, Name = "Hotel Cama Ahmedabad",      Location = "Ahmedabad", PricePerNight = 2000,  AvailableRooms = 9  },
            new Hotel { Id = 27, Name = "Fortune Landmark",          Location = "Ahmedabad", PricePerNight = 3100,  AvailableRooms = 6  },
            new Hotel { Id = 28, Name = "Courtyard Ahmedabad",       Location = "Ahmedabad", PricePerNight = 5200,  AvailableRooms = 5  },
            new Hotel { Id = 29, Name = "Fern Ahmedabad",            Location = "Ahmedabad", PricePerNight = 1900,  AvailableRooms = 11 },
            new Hotel { Id = 30, Name = "Hotel Regenta Inn",         Location = "Ahmedabad", PricePerNight = 2700,  AvailableRooms = 8  },

            // Jaipur
            new Hotel { Id = 31, Name = "Rambagh Palace",            Location = "Jaipur",    PricePerNight = 15000, AvailableRooms = 1  },
            new Hotel { Id = 32, Name = "Hotel Pearl Palace",        Location = "Jaipur",    PricePerNight = 1800,  AvailableRooms = 13 },
            new Hotel { Id = 33, Name = "Trident Jaipur",            Location = "Jaipur",    PricePerNight = 7000,  AvailableRooms = 5  },
            new Hotel { Id = 34, Name = "Lemon Tree Jaipur",         Location = "Jaipur",    PricePerNight = 2600,  AvailableRooms = 8  },

            // Goa
            new Hotel { Id = 35, Name = "Taj Fort Aguada Goa",       Location = "Goa",       PricePerNight = 13000, AvailableRooms = 2  },
            new Hotel { Id = 36, Name = "Aloft North Goa",           Location = "Goa",       PricePerNight = 5800,  AvailableRooms = 6  },
            new Hotel { Id = 37, Name = "Beach Nest Goa",            Location = "Goa",       PricePerNight = 2200,  AvailableRooms = 11 },
            new Hotel { Id = 38, Name = "W Goa",                     Location = "Goa",       PricePerNight = 9000,  AvailableRooms = 3  }
        );

        // Seed Hotel Images (Placeholder images)
        modelBuilder.Entity<HotelImage>().HasData(
            new HotelImage { Id = 1, HotelId = 1, ImageUrl = "https://res.cloudinary.com/dgf21p2dp/image/upload/v1713632225/samples/landscapes/architecture-signs.jpg", IsPrimary = true },
            new HotelImage { Id = 2, HotelId = 2, ImageUrl = "https://res.cloudinary.com/dgf21p2dp/image/upload/v1713632225/samples/landscapes/beach-boat.jpg", IsPrimary = true },
            new HotelImage { Id = 3, HotelId = 3, ImageUrl = "https://res.cloudinary.com/dgf21p2dp/image/upload/v1713632225/samples/landscapes/nature-mountains.jpg", IsPrimary = true }
        );
    }
}
