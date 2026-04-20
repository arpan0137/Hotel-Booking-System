using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace HotelBookingAPI.Migrations
{
    /// <inheritdoc />
    public partial class SeedHotelImages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "HotelImages",
                columns: new[] { "Id", "HotelId", "ImageUrl", "IsPrimary", "PublicId" },
                values: new object[,]
                {
                    { 1, 1, "https://res.cloudinary.com/dgf21p2dp/image/upload/v1713632225/samples/landscapes/architecture-signs.jpg", true, "" },
                    { 2, 2, "https://res.cloudinary.com/dgf21p2dp/image/upload/v1713632225/samples/landscapes/beach-boat.jpg", true, "" },
                    { 3, 3, "https://res.cloudinary.com/dgf21p2dp/image/upload/v1713632225/samples/landscapes/nature-mountains.jpg", true, "" }
                });

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8734));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8753));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 3,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8756));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 4,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8759));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 5,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8763));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 6,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8765));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 7,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8768));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 8,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8769));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 9,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8771));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 10,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8773));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 11,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8774));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 12,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8776));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 13,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8778));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 14,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8780));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 15,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8782));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 16,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8783));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 17,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8786));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 18,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8788));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 19,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8791));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 20,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8794));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 21,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8796));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 22,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8797));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 23,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8799));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 24,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8801));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 25,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8802));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 26,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8804));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 27,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8806));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 28,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8988));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 29,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(8991));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 30,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9012));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 31,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9032));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 32,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9034));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 33,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9036));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 34,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9038));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 35,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9040));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 36,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9041));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 37,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9043));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 38,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 30, 41, 446, DateTimeKind.Utc).AddTicks(9045));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$gx7tZmCwpkRBKHvK9e1o8.DEoJDsjBOGC.kx5YXSHT6gMeUHXJdbS");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "HotelImages",
                keyColumn: "Id",
                keyValue: 1);

            migrationBuilder.DeleteData(
                table: "HotelImages",
                keyColumn: "Id",
                keyValue: 2);

            migrationBuilder.DeleteData(
                table: "HotelImages",
                keyColumn: "Id",
                keyValue: 3);

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2047));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2060));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 3,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2061));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 4,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2062));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 5,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2063));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 6,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2064));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 7,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2065));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 8,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2066));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 9,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2067));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 10,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2069));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 11,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2070));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 12,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2071));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 13,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2072));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 14,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2073));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 15,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2074));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 16,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2075));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 17,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2076));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 18,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2077));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 19,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2078));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 20,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2079));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 21,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2080));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 22,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2186));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 23,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2188));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 24,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2189));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 25,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2268));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 26,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2269));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 27,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2270));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 28,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2271));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 29,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2272));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 30,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2305));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 31,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2312));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 32,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2313));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 33,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2314));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 34,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2315));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 35,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2318));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 36,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2319));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 37,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2320));

            migrationBuilder.UpdateData(
                table: "Hotels",
                keyColumn: "Id",
                keyValue: 38,
                column: "CreatedAt",
                value: new DateTime(2026, 4, 20, 17, 4, 8, 695, DateTimeKind.Utc).AddTicks(2321));

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$Y2NUnM31wt2wVwZyGXWTauA12Mv/GoA0GBblWQqQN2xCnQ8dpJMly");
        }
    }
}
