using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreateWithAuth : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Hotels",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Location = table.Column<string>(type: "TEXT", nullable: false),
                    PricePerNight = table.Column<decimal>(type: "TEXT", nullable: false),
                    AvailableRooms = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Hotels", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Email = table.Column<string>(type: "TEXT", nullable: false),
                    PasswordHash = table.Column<string>(type: "TEXT", nullable: false),
                    Role = table.Column<string>(type: "TEXT", nullable: false),
                    Status = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "Hotels",
                columns: new[] { "Id", "AvailableRooms", "Location", "Name", "PricePerNight" },
                values: new object[,]
                {
                    { 1, 5, "Surat", "Hotel Royal", 2500m },
                    { 2, 3, "Surat", "The Grand Palace", 4500m },
                    { 3, 10, "Surat", "Comfort Inn", 999m },
                    { 4, 8, "Surat", "Lords Inn Surat", 1800m },
                    { 5, 6, "Surat", "The Emerald Hotel", 3200m },
                    { 6, 12, "Surat", "Lemon Tree Surat", 2200m },
                    { 7, 2, "Mumbai", "Hotel Taj Residency", 8000m },
                    { 8, 7, "Mumbai", "Sea View Resort", 5500m },
                    { 9, 15, "Mumbai", "Budget Stay Mumbai", 1200m },
                    { 10, 3, "Mumbai", "The Oberoi Mumbai", 12000m },
                    { 11, 4, "Mumbai", "Trident Nariman Point", 9500m },
                    { 12, 9, "Mumbai", "Ibis Mumbai Airport", 3800m },
                    { 13, 4, "Delhi", "Heritage Hotel", 3500m },
                    { 14, 6, "Delhi", "Capitol Hotel", 6000m },
                    { 15, 2, "Delhi", "The Imperial Delhi", 10000m },
                    { 16, 5, "Delhi", "Lalit New Delhi", 7500m },
                    { 17, 11, "Delhi", "Bloom Hotel Delhi", 2100m },
                    { 18, 14, "Delhi", "Hotel City Star Delhi", 1500m },
                    { 19, 8, "Bangalore", "Green Valley Inn", 2800m },
                    { 20, 5, "Bangalore", "Tech Park Suites", 3200m },
                    { 21, 2, "Bangalore", "The Leela Palace Bangalore", 11000m },
                    { 22, 3, "Bangalore", "Taj MG Road Bangalore", 8500m },
                    { 23, 10, "Bangalore", "Ibis Bengaluru City", 2400m },
                    { 24, 7, "Ahmedabad", "Novotel Ahmedabad", 4200m },
                    { 25, 4, "Ahmedabad", "Hyatt Regency Ahmedabad", 6500m },
                    { 26, 9, "Ahmedabad", "Hotel Cama Ahmedabad", 2000m },
                    { 27, 6, "Ahmedabad", "Fortune Landmark", 3100m },
                    { 28, 5, "Ahmedabad", "Courtyard Ahmedabad", 5200m },
                    { 29, 11, "Ahmedabad", "Fern Ahmedabad", 1900m },
                    { 30, 8, "Ahmedabad", "Hotel Regenta Inn", 2700m },
                    { 31, 1, "Jaipur", "Rambagh Palace", 15000m },
                    { 32, 13, "Jaipur", "Hotel Pearl Palace", 1800m },
                    { 33, 5, "Jaipur", "Trident Jaipur", 7000m },
                    { 34, 8, "Jaipur", "Lemon Tree Jaipur", 2600m },
                    { 35, 2, "Goa", "Taj Fort Aguada Goa", 13000m },
                    { 36, 6, "Goa", "Aloft North Goa", 5800m },
                    { 37, 11, "Goa", "Beach Nest Goa", 2200m },
                    { 38, 3, "Goa", "W Goa", 9000m }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Email", "Name", "PasswordHash", "Role", "Status" },
                values: new object[] { 1, "admin@hotelbooking.com", "Super Admin", "$2a$11$bj2a0v392lwcerQbqY9NfenOH28CY96btZ5y76qbbSFWa6jkiiyT.", "super_admin", "approved" });

            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Hotels");

            migrationBuilder.DropTable(
                name: "Users");
        }
    }
}
