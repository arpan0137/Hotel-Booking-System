using HotelBookingAPI.Data;
using HotelBookingAPI.Email.Services;
using HotelBookingAPI.Models;
using HotelBookingAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace HotelBookingAPI.Services
{
    public class BookingService : IBookingService
    {
        private readonly HotelDbContext _context;
        private readonly IEmailService _emailService;
        private readonly ILogger<BookingService> _logger;

        public BookingService(HotelDbContext context, IEmailService emailService, ILogger<BookingService> logger)
        {
            _context = context;
            _emailService = emailService;
            _logger = logger;
        }

        public async Task<Booking?> CreateBookingAsync(Guid userId, BookingRequestDto request)
        {
            var hotel = await _context.Hotels.FindAsync(request.HotelId);
            if (hotel == null) return null;

            var roomCategory = await _context.RoomCategories.FindAsync(request.RoomCategoryId);
            if (roomCategory == null || roomCategory.HotelId != request.HotelId) return null;

            if (request.CheckInDate.Date < DateTime.UtcNow.Date || request.CheckInDate >= request.CheckOutDate)
                return null;

            if (request.NumberOfRooms <= 0) return null;

            var days = (request.CheckOutDate - request.CheckInDate).Days;

            // Date-based availability check
            for (int i = 0; i < days; i++)
            {
                var date = request.CheckInDate.AddDays(i).Date;
                var dailyInv = await _context.DailyRoomInventories
                    .FirstOrDefaultAsync(d => d.RoomCategoryId == request.RoomCategoryId && d.Date.Date == date);

                int availableRooms = dailyInv != null ? dailyInv.AvailableRooms : roomCategory.TotalRooms;

                if (availableRooms < request.NumberOfRooms)
                    return null;
            }

            // Deduct inventory
            for (int i = 0; i < days; i++)
            {
                var date = request.CheckInDate.AddDays(i).Date;
                var dailyInv = await _context.DailyRoomInventories
                    .FirstOrDefaultAsync(d => d.RoomCategoryId == request.RoomCategoryId && d.Date.Date == date);

                if (dailyInv == null)
                {
                    dailyInv = new DailyRoomInventory
                    {
                        RoomCategoryId = request.RoomCategoryId,
                        Date = date,
                        AvailableRooms = roomCategory.TotalRooms - request.NumberOfRooms
                    };
                    _context.DailyRoomInventories.Add(dailyInv);
                }
                else
                {
                    dailyInv.AvailableRooms -= request.NumberOfRooms;
                }
            }

            var totalPrice = days * roomCategory.PricePerNight * request.NumberOfRooms;

            var booking = new Booking
            {
                HotelId = request.HotelId,
                RoomCategoryId = request.RoomCategoryId,
                UserId = userId,
                CheckInDate = request.CheckInDate,
                CheckOutDate = request.CheckOutDate,
                NumberOfRooms = request.NumberOfRooms,
                TotalPrice = totalPrice,
                Status = "Pending"
            };

            _context.Bookings.Add(booking);
            await _context.SaveChangesAsync();

            // Fetch users before background task to prevent DbContext disposal issues
            var user = await _context.Users.FindAsync(userId);
            var hotelOwner = await _context.Users.FindAsync(hotel.OwnerId);
            
            var userEmail = user?.Email;
            var userName = user?.Name;
            var hotelOwnerEmail = hotelOwner?.Email;
            var hotelOwnerName = hotelOwner?.Name;
            var hotelName = hotel.Name;
            var bookingIdStr = booking.Id.ToString();
            var checkInStr = booking.CheckInDate.ToString("MMM dd, yyyy");
            var checkOutStr = booking.CheckOutDate.ToString("MMM dd, yyyy");
            var roomsStr = booking.NumberOfRooms.ToString();
            var priceStr = booking.TotalPrice.ToString("N2");

            // Send confirmation emails asynchronously in background
            _ = Task.Run(async () =>
            {
                try
                {
                    if (!string.IsNullOrEmpty(userEmail))
                    {
                        await _emailService.SendTemplateEmailAsync(userEmail, "Booking Confirmed! 🎉", "BookingConfirmation", new Dictionary<string, string>
                        {
                            { "userName", userName ?? "Guest" },
                            { "hotelName", hotelName },
                            { "bookingId", bookingIdStr },
                            { "checkInDate", checkInStr },
                            { "checkOutDate", checkOutStr },
                            { "rooms", roomsStr },
                            { "totalPrice", priceStr }
                        });
                    }

                    if (!string.IsNullOrEmpty(hotelOwnerEmail))
                    {
                        await _emailService.SendTemplateEmailAsync(hotelOwnerEmail, "New Booking Received! 📥", "NewBookingReceived", new Dictionary<string, string>
                        {
                            { "adminName", hotelOwnerName ?? "Admin" },
                            { "hotelName", hotelName },
                            { "bookingId", bookingIdStr },
                            { "userName", userName ?? "Guest" },
                            { "checkInDate", checkInStr },
                            { "checkOutDate", checkOutStr },
                            { "rooms", roomsStr },
                            { "totalPrice", priceStr }
                        });
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to send booking confirmation emails for Booking {BookingId}", bookingIdStr);
                }
            });

            return booking;
        }

        public async Task<Booking?> CancelBookingAsync(Guid userId, Guid bookingId)
        {
            var booking = await _context.Bookings.Include(b => b.Hotel).FirstOrDefaultAsync(b => b.Id == bookingId);
            if (booking == null || booking.UserId != userId) return null;

            if (booking.Status == "Cancelled" || booking.Status == "Completed")
                return null;

            // Calculate refund
            decimal refundAmount = CalculateRefund(booking);
            booking.RefundAmount = refundAmount;

            // Restore inventory
            if (booking.RoomCategoryId.HasValue)
            {
                var days = (booking.CheckOutDate - booking.CheckInDate).Days;
                for (int i = 0; i < days; i++)
                {
                    var date = booking.CheckInDate.AddDays(i).Date;
                    var dailyInv = await _context.DailyRoomInventories
                        .FirstOrDefaultAsync(d => d.RoomCategoryId == booking.RoomCategoryId.Value && d.Date.Date == date);

                    if (dailyInv != null)
                    {
                        dailyInv.AvailableRooms += booking.NumberOfRooms;
                    }
                }
            }

            booking.Status = "Cancelled";
            await _context.SaveChangesAsync();

            // Fetch users before background task
            var user = await _context.Users.FindAsync(booking.UserId);
            var hotelOwner = await _context.Users.FindAsync(booking.Hotel!.OwnerId);

            var userEmail = user?.Email;
            var userName = user?.Name;
            var hotelOwnerEmail = hotelOwner?.Email;
            var hotelOwnerName = hotelOwner?.Name;
            var hotelName = booking.Hotel.Name;
            var bookingIdStr = booking.Id.ToString();
            var refundAmountStr = booking.RefundAmount.ToString("N2");
            var isRefundProcessed = booking.RefundAmount > 0;
            var paymentIdStr = booking.RazorpayPaymentId ?? "N/A";

            // Send cancellation emails in background
            _ = Task.Run(async () =>
            {
                try
                {
                    if (!string.IsNullOrEmpty(userEmail))
                    {
                        // Send Booking Cancelled Email
                        await _emailService.SendTemplateEmailAsync(userEmail, "Booking Cancelled", "BookingCancelled", new Dictionary<string, string>
                        {
                            { "userName", userName ?? "Guest" },
                            { "hotelName", hotelName },
                            { "bookingId", bookingIdStr },
                            { "refundAmount", refundAmountStr }
                        });

                        // If refund processed, send RefundProcessed Email
                        if (isRefundProcessed)
                        {
                            await _emailService.SendTemplateEmailAsync(userEmail, "Refund Processed Successfully", "RefundProcessed", new Dictionary<string, string>
                            {
                                { "userName", userName ?? "Guest" },
                                { "bookingId", bookingIdStr },
                                { "refundAmount", refundAmountStr },
                                { "paymentId", paymentIdStr }
                            });
                        }
                    }

                    if (!string.IsNullOrEmpty(hotelOwnerEmail))
                    {
                        await _emailService.SendTemplateEmailAsync(hotelOwnerEmail, "Booking Cancelled by Guest", "BookingCancelledAdmin", new Dictionary<string, string>
                        {
                            { "adminName", hotelOwnerName ?? "Admin" },
                            { "hotelName", hotelName },
                            { "bookingId", bookingIdStr },
                            { "userName", userName ?? "Guest" },
                            { "refundAmount", refundAmountStr }
                        });
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to send cancellation emails for Booking {BookingId}", bookingIdStr);
                }
            });

            return booking;
        }

        public async Task<Booking?> UpdateBookingStatusAsync(Guid adminUserId, string role, Guid bookingId, string newStatus)
        {
            var booking = await _context.Bookings.Include(b => b.Hotel).FirstOrDefaultAsync(b => b.Id == bookingId);
            if (booking == null) return null;

            if (role != "super_admin" && booking.Hotel!.OwnerId != adminUserId)
                return null;

            var validStatuses = new[] { "Pending", "Confirmed", "Cancelled", "Completed" };
            if (!validStatuses.Contains(newStatus))
                return null;

            if (newStatus == "Cancelled" && booking.Status != "Cancelled")
            {
                // Calculate refund
                decimal refundAmount = CalculateRefund(booking);
                booking.RefundAmount = refundAmount;

                // Restore inventory
                if (booking.RoomCategoryId.HasValue)
                {
                    var days = (booking.CheckOutDate - booking.CheckInDate).Days;
                    for (int i = 0; i < days; i++)
                    {
                        var date = booking.CheckInDate.AddDays(i).Date;
                        var dailyInv = await _context.DailyRoomInventories
                            .FirstOrDefaultAsync(d => d.RoomCategoryId == booking.RoomCategoryId.Value && d.Date.Date == date);

                        if (dailyInv != null)
                        {
                            dailyInv.AvailableRooms += booking.NumberOfRooms;
                        }
                    }
                }

                // Fetch users before background task
                var user = await _context.Users.FindAsync(booking.UserId);
                var hotelOwner = await _context.Users.FindAsync(booking.Hotel!.OwnerId);

                var userEmail = user?.Email;
                var userName = user?.Name;
                var hotelOwnerEmail = hotelOwner?.Email;
                var hotelOwnerName = hotelOwner?.Name;
                var hotelName = booking.Hotel.Name;
                var bookingIdStr = booking.Id.ToString();
                var refundAmountStr = booking.RefundAmount.ToString("N2");
                var isRefundProcessed = booking.RefundAmount > 0;
                var paymentIdStr = booking.RazorpayPaymentId ?? "N/A";

                // Send cancellation emails in background
                _ = Task.Run(async () =>
                {
                    try
                    {
                        if (!string.IsNullOrEmpty(userEmail))
                        {
                            await _emailService.SendTemplateEmailAsync(userEmail, "Booking Cancelled", "BookingCancelled", new Dictionary<string, string>
                            {
                                { "userName", userName ?? "Guest" },
                                { "hotelName", hotelName },
                                { "bookingId", bookingIdStr },
                                { "refundAmount", refundAmountStr }
                            });

                            if (isRefundProcessed)
                            {
                                await _emailService.SendTemplateEmailAsync(userEmail, "Refund Processed Successfully", "RefundProcessed", new Dictionary<string, string>
                                {
                                    { "userName", userName ?? "Guest" },
                                    { "bookingId", bookingIdStr },
                                    { "refundAmount", refundAmountStr },
                                    { "paymentId", paymentIdStr }
                                });
                            }
                        }

                        if (!string.IsNullOrEmpty(hotelOwnerEmail))
                        {
                            await _emailService.SendTemplateEmailAsync(hotelOwnerEmail, "Booking Cancelled", "BookingCancelledAdmin", new Dictionary<string, string>
                            {
                                { "adminName", hotelOwnerName ?? "Admin" },
                                { "hotelName", hotelName },
                                { "bookingId", bookingIdStr },
                                { "userName", userName ?? "Guest" },
                                { "refundAmount", refundAmountStr }
                            });
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to send status cancellation emails for Booking {BookingId}", bookingIdStr);
                    }
                });
            }

            booking.Status = newStatus;
            await _context.SaveChangesAsync();

            return booking;
        }

        private decimal CalculateRefund(Booking booking)
        {
            if (booking.Hotel == null) return 0;

            if (booking.Hotel.CancellationType == "NonRefundable")
            {
                return 0;
            }
            else if (booking.Hotel.CancellationType == "Free24H")
            {
                if (DateTime.UtcNow < booking.CheckInDate.AddDays(-1))
                {
                    return booking.TotalPrice;
                }
                else
                {
                    return 0;
                }
            }
            else if (booking.Hotel.CancellationType == "Partial50")
            {
                return booking.TotalPrice * 0.50m;
            }
            else if (booking.Hotel.CancellationType == "Custom")
            {
                if (DateTime.UtcNow < booking.CheckInDate.AddDays(-booking.Hotel.CustomFreeCancellationDays))
                {
                    return booking.TotalPrice;
                }
                else
                {
                    return booking.TotalPrice * (booking.Hotel.CustomPartialRefundPercentage / 100);
                }
            }

            return 0;
        }
    }
}
