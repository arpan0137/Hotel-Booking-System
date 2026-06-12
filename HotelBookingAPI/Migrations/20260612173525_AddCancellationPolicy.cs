using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddCancellationPolicy : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CancellationType",
                table: "Hotels",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "CustomFreeCancellationDays",
                table: "Hotels",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "CustomPartialRefundPercentage",
                table: "Hotels",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "CustomPolicyDescription",
                table: "Hotels",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<decimal>(
                name: "RefundAmount",
                table: "Bookings",
                type: "decimal(18,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$1XrKYRI3UFeRpTMeC94WN.T.TI5e3Al.ZW0wdJMgd7xg6oyKIFg6C");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CancellationType",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "CustomFreeCancellationDays",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "CustomPartialRefundPercentage",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "CustomPolicyDescription",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "RefundAmount",
                table: "Bookings");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$oFwWzvEfH9CZ9BtPTPJUbuqsDk4bMqKDN4cArtXSyL8dOr6kLWHZq");
        }
    }
}
