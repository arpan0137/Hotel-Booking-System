using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddPublicIdToRoomImages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PublicId",
                table: "RoomImages",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$h.bJAy/48vBnLtcAsugOxe0I3UQSYY1BNy4SHfb44bw4Ih3cfmPhO");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PublicId",
                table: "RoomImages");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("70c2cb13-0e31-45c0-b1f4-166af8c13dd6"),
                column: "PasswordHash",
                value: "$2a$11$YAGLn5M88oObiD7WxMk5ku.C9RQw987vKxiaiolvnhLhcAtj.2u9u");
        }
    }
}
