using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddDailyRoomInventory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "RoomCategoryId",
                table: "Bookings",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "DailyRoomInventories",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    RoomCategoryId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Date = table.Column<DateTime>(type: "datetime2", nullable: false),
                    AvailableRooms = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DailyRoomInventories", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DailyRoomInventories_RoomCategories_RoomCategoryId",
                        column: x => x.RoomCategoryId,
                        principalTable: "RoomCategories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$oFwWzvEfH9CZ9BtPTPJUbuqsDk4bMqKDN4cArtXSyL8dOr6kLWHZq");

            migrationBuilder.CreateIndex(
                name: "IX_Bookings_RoomCategoryId",
                table: "Bookings",
                column: "RoomCategoryId");

            migrationBuilder.CreateIndex(
                name: "IX_DailyRoomInventories_RoomCategoryId",
                table: "DailyRoomInventories",
                column: "RoomCategoryId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bookings_RoomCategories_RoomCategoryId",
                table: "Bookings",
                column: "RoomCategoryId",
                principalTable: "RoomCategories",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bookings_RoomCategories_RoomCategoryId",
                table: "Bookings");

            migrationBuilder.DropTable(
                name: "DailyRoomInventories");

            migrationBuilder.DropIndex(
                name: "IX_Bookings_RoomCategoryId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RoomCategoryId",
                table: "Bookings");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$h.bJAy/48vBnLtcAsugOxe0I3UQSYY1BNy4SHfb44bw4Ih3cfmPhO");
        }
    }
}
