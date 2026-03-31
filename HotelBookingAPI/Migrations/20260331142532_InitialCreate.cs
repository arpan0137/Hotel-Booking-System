using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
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

            migrationBuilder.InsertData(
                table: "Hotels",
                columns: new[] { "Id", "AvailableRooms", "Location", "Name", "PricePerNight" },
                values: new object[,]
                {
                    { 1, 5, "Surat", "Hotel Royal", 2500m },
                    { 2, 3, "Surat", "The Grand Palace", 4500m },
                    { 3, 10, "Surat", "Comfort Inn", 999m },
                    { 4, 2, "Mumbai", "Hotel Taj Residency", 8000m },
                    { 5, 7, "Mumbai", "Sea View Resort", 5500m },
                    { 6, 15, "Mumbai", "Budget Stay", 1200m },
                    { 7, 4, "Delhi", "Heritage Hotel", 3500m },
                    { 8, 6, "Delhi", "Capitol Hotel", 6000m },
                    { 9, 8, "Bangalore", "Green Valley Inn", 2800m },
                    { 10, 5, "Bangalore", "Tech Park Suites", 3200m }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Hotels");
        }
    }
}
