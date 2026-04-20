using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class InitialSqlServer : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    PasswordHash = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Role = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Hotels",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Location = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PricePerNight = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    AvailableRooms = table.Column<int>(type: "int", nullable: false),
                    OwnerId = table.Column<int>(type: "int", nullable: true),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Amenities = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ImageUrl = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StarCategory = table.Column<int>(type: "int", nullable: false),
                    Rating = table.Column<double>(type: "float", nullable: false),
                    ReviewCount = table.Column<int>(type: "int", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Hotels", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Hotels_Users_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.InsertData(
                table: "Hotels",
                columns: new[] { "Id", "Amenities", "AvailableRooms", "CreatedAt", "Description", "ImageUrl", "Location", "Name", "OwnerId", "PricePerNight", "Rating", "ReviewCount", "StarCategory" },
                values: new object[,]
                {
                    { 1, "", 5, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9153), "", "", "Surat", "Hotel Royal", null, 2500m, 4.0, 0, 3 },
                    { 2, "", 3, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9162), "", "", "Surat", "The Grand Palace", null, 4500m, 4.0, 0, 3 },
                    { 3, "", 10, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9163), "", "", "Surat", "Comfort Inn", null, 999m, 4.0, 0, 3 },
                    { 4, "", 8, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9164), "", "", "Surat", "Lords Inn Surat", null, 1800m, 4.0, 0, 3 },
                    { 5, "", 6, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9165), "", "", "Surat", "The Emerald Hotel", null, 3200m, 4.0, 0, 3 },
                    { 6, "", 12, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9166), "", "", "Surat", "Lemon Tree Surat", null, 2200m, 4.0, 0, 3 },
                    { 7, "", 2, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9167), "", "", "Mumbai", "Hotel Taj Residency", null, 8000m, 4.0, 0, 3 },
                    { 8, "", 7, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9168), "", "", "Mumbai", "Sea View Resort", null, 5500m, 4.0, 0, 3 },
                    { 9, "", 15, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9169), "", "", "Mumbai", "Budget Stay Mumbai", null, 1200m, 4.0, 0, 3 },
                    { 10, "", 3, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9170), "", "", "Mumbai", "The Oberoi Mumbai", null, 12000m, 4.0, 0, 3 },
                    { 11, "", 4, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9175), "", "", "Mumbai", "Trident Nariman Point", null, 9500m, 4.0, 0, 3 },
                    { 12, "", 9, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9176), "", "", "Mumbai", "Ibis Mumbai Airport", null, 3800m, 4.0, 0, 3 },
                    { 13, "", 4, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9177), "", "", "Delhi", "Heritage Hotel", null, 3500m, 4.0, 0, 3 },
                    { 14, "", 6, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9178), "", "", "Delhi", "Capitol Hotel", null, 6000m, 4.0, 0, 3 },
                    { 15, "", 2, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9179), "", "", "Delhi", "The Imperial Delhi", null, 10000m, 4.0, 0, 3 },
                    { 16, "", 5, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9180), "", "", "Delhi", "Lalit New Delhi", null, 7500m, 4.0, 0, 3 },
                    { 17, "", 11, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9181), "", "", "Delhi", "Bloom Hotel Delhi", null, 2100m, 4.0, 0, 3 },
                    { 18, "", 14, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9182), "", "", "Delhi", "Hotel City Star Delhi", null, 1500m, 4.0, 0, 3 },
                    { 19, "", 8, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9183), "", "", "Bangalore", "Green Valley Inn", null, 2800m, 4.0, 0, 3 },
                    { 20, "", 5, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9184), "", "", "Bangalore", "Tech Park Suites", null, 3200m, 4.0, 0, 3 },
                    { 21, "", 2, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9185), "", "", "Bangalore", "The Leela Palace Bangalore", null, 11000m, 4.0, 0, 3 },
                    { 22, "", 3, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9185), "", "", "Bangalore", "Taj MG Road Bangalore", null, 8500m, 4.0, 0, 3 },
                    { 23, "", 10, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9186), "", "", "Bangalore", "Ibis Bengaluru City", null, 2400m, 4.0, 0, 3 },
                    { 24, "", 7, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9187), "", "", "Ahmedabad", "Novotel Ahmedabad", null, 4200m, 4.0, 0, 3 },
                    { 25, "", 4, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9188), "", "", "Ahmedabad", "Hyatt Regency Ahmedabad", null, 6500m, 4.0, 0, 3 },
                    { 26, "", 9, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9189), "", "", "Ahmedabad", "Hotel Cama Ahmedabad", null, 2000m, 4.0, 0, 3 },
                    { 27, "", 6, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9190), "", "", "Ahmedabad", "Fortune Landmark", null, 3100m, 4.0, 0, 3 },
                    { 28, "", 5, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9191), "", "", "Ahmedabad", "Courtyard Ahmedabad", null, 5200m, 4.0, 0, 3 },
                    { 29, "", 11, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9192), "", "", "Ahmedabad", "Fern Ahmedabad", null, 1900m, 4.0, 0, 3 },
                    { 30, "", 8, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9204), "", "", "Ahmedabad", "Hotel Regenta Inn", null, 2700m, 4.0, 0, 3 },
                    { 31, "", 1, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9210), "", "", "Jaipur", "Rambagh Palace", null, 15000m, 4.0, 0, 3 },
                    { 32, "", 13, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9211), "", "", "Jaipur", "Hotel Pearl Palace", null, 1800m, 4.0, 0, 3 },
                    { 33, "", 5, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9277), "", "", "Jaipur", "Trident Jaipur", null, 7000m, 4.0, 0, 3 },
                    { 34, "", 8, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9279), "", "", "Jaipur", "Lemon Tree Jaipur", null, 2600m, 4.0, 0, 3 },
                    { 35, "", 2, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9280), "", "", "Goa", "Taj Fort Aguada Goa", null, 13000m, 4.0, 0, 3 },
                    { 36, "", 6, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9281), "", "", "Goa", "Aloft North Goa", null, 5800m, 4.0, 0, 3 },
                    { 37, "", 11, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9282), "", "", "Goa", "Beach Nest Goa", null, 2200m, 4.0, 0, 3 },
                    { 38, "", 3, new DateTime(2026, 4, 20, 16, 37, 5, 856, DateTimeKind.Utc).AddTicks(9283), "", "", "Goa", "W Goa", null, 9000m, 4.0, 0, 3 }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Email", "Name", "PasswordHash", "Role", "Status" },
                values: new object[] { 1, "admin@hotelbooking.com", "Super Admin", "$2a$11$.2M22I2DFlmHI/.G1oPJwuCcze8CF2CDUiRFZmFusZ3ReWX/pbIpm", "super_admin", "approved" });

            migrationBuilder.CreateIndex(
                name: "IX_Hotels_OwnerId",
                table: "Hotels",
                column: "OwnerId");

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
