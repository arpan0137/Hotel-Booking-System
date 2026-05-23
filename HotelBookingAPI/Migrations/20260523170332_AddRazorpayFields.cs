using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddRazorpayFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "RazorpayOrderId",
                table: "Bookings",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RazorpayPaymentId",
                table: "Bookings",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$GGumIWgBj8jGOvJyoCPU1uISqVlamnOnYczuLXhq6j5/q4zl5Tj8.");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "RazorpayOrderId",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "RazorpayPaymentId",
                table: "Bookings");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$ZuhSgQXwu.3ea2eB1wTa/OR4sHerzdbQAQr2mftgxqd3qg0WLI3qe");
        }
    }
}
