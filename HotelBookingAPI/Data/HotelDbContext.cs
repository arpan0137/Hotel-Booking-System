using HotelBookingAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Data;

public class HotelDbContext : DbContext
{
    public HotelDbContext(DbContextOptions<HotelDbContext> options) : base(options) { }

    public DbSet<Hotel> Hotels => Set<Hotel>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Hotel>().HasData(
            new Hotel { Id = 1,  Name = "Hotel Royal",         Location = "Surat",     PricePerNight = 2500, AvailableRooms = 5  },
            new Hotel { Id = 2,  Name = "The Grand Palace",    Location = "Surat",     PricePerNight = 4500, AvailableRooms = 3  },
            new Hotel { Id = 3,  Name = "Comfort Inn",         Location = "Surat",     PricePerNight = 999,  AvailableRooms = 10 },
            new Hotel { Id = 4,  Name = "Hotel Taj Residency", Location = "Mumbai",    PricePerNight = 8000, AvailableRooms = 2  },
            new Hotel { Id = 5,  Name = "Sea View Resort",     Location = "Mumbai",    PricePerNight = 5500, AvailableRooms = 7  },
            new Hotel { Id = 6,  Name = "Budget Stay",         Location = "Mumbai",    PricePerNight = 1200, AvailableRooms = 15 },
            new Hotel { Id = 7,  Name = "Heritage Hotel",      Location = "Delhi",     PricePerNight = 3500, AvailableRooms = 4  },
            new Hotel { Id = 8,  Name = "Capitol Hotel",       Location = "Delhi",     PricePerNight = 6000, AvailableRooms = 6  },
            new Hotel { Id = 9,  Name = "Green Valley Inn",    Location = "Bangalore", PricePerNight = 2800, AvailableRooms = 8  },
            new Hotel { Id = 10, Name = "Tech Park Suites",    Location = "Bangalore", PricePerNight = 3200, AvailableRooms = 5  }
        );
    }
}
