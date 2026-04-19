using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddHotelDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Amenities",
                table: "Hotels",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Hotels",
                type: "TEXT",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<string>(
                name: "Description",
                table: "Hotels",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ImageUrl",
                table: "Hotels",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "OwnerId",
                table: "Hotels",
                type: "INTEGER",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Rating",
                table: "Hotels",
                type: "REAL",
                nullable: false,
                defaultValue: 0.0);

            migrationBuilder.AddColumn<int>(
                name: "ReviewCount",
                table: "Hotels",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "StarCategory",
                table: "Hotels",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6412), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6427), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6429), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6432), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6434), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6436), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6438), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6441), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 9,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6442), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 10,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6444), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 11,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6446), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 12,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6448), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 13,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6449), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 14,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6450), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 15,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6452), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 16,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6453), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 17,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6454), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 18,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6455), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 19,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6460), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 20,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6461), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 21,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6463), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 22,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6645), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 23,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6650), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 24,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6652), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 25,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6653), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 26,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6655), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 27,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6656), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 28,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6658), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 29,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6659), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 30,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6687), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 31,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6703), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 32,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6704), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 33,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6708), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 34,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6710), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 35,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6711), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 36,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6713), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 37,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6714), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 38,
                columns: new[] { "Amenities", "CreatedAt", "Description", "ImageUrl", "OwnerId", "Rating", "ReviewCount", "StarCategory" },
                values: new object[] { "", new DateTime(2026, 4, 19, 14, 49, 37, 568, DateTimeKind.Utc).AddTicks(6716), "", "", null, 4.0, 0, 3 });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$5d40bloeea8NWBvMeYLXluBopQM0T0fzXXbrrxHh2hxFMvk0m9qJC");

            migrationBuilder.CreateIndex(
                name: "IX_Hotels_OwnerId",
                table: "Hotels",
                column: "OwnerId");

            migrationBuilder.AddForeignKey(
                name: "FK_Hotels_Users_OwnerId",
                table: "Hotels",
                column: "OwnerId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Hotels_Users_OwnerId",
                table: "Hotels");

            migrationBuilder.DropIndex(
                name: "IX_Hotels_OwnerId",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "Amenities",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "Description",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "ImageUrl",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "OwnerId",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "Rating",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "ReviewCount",
                table: "Hotels");

            migrationBuilder.DropColumn(
                name: "StarCategory",
                table: "Hotels");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$bj2a0v392lwcerQbqY9NfenOH28CY96btZ5y76qbbSFWa6jkiiyT.");
        }
    }
}
