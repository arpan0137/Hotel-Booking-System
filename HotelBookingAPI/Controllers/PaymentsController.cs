using HotelBookingAPI.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Razorpay.Api;
using Razorpay.Api.Errors;
using System.Security.Claims;

namespace HotelBookingAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class PaymentsController : ControllerBase
{
    private readonly HotelDbContext _context;
    private readonly IConfiguration _config;

    public PaymentsController(HotelDbContext context, IConfiguration config)
    {
        _context = context;
        _config = config;
    }

    [HttpPost("create-order")]
    [Authorize]
    public async Task<IActionResult> CreateOrder([FromBody] CreateOrderRequest request)
    {
        var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
            return Unauthorized();

        var booking = await _context.Bookings.Include(b => b.Hotel).FirstOrDefaultAsync(b => b.Id == request.BookingId);
        if (booking == null) return NotFound("Booking not found");

        if (booking.UserId != userId) return Forbid();
        if (booking.Status != "Pending") return BadRequest("Only pending bookings can be paid for.");

        var keyId = _config["Razorpay:KeyId"];
        var keySecret = _config["Razorpay:KeySecret"];

        if (string.IsNullOrEmpty(keyId) || string.IsNullOrEmpty(keySecret))
        {
            return StatusCode(500, "Razorpay keys are not configured.");
        }

        try
        {
            RazorpayClient client = new RazorpayClient(keyId, keySecret);
            
            decimal amountInPaise = booking.TotalPrice * 100;

            Dictionary<string, object> options = new Dictionary<string, object>();
            options.Add("amount", (int)amountInPaise); 
            options.Add("currency", "INR");
            options.Add("receipt", booking.Id.ToString());

            Order order = client.Order.Create(options);
            string orderId = order["id"].ToString();

            booking.RazorpayOrderId = orderId;
            await _context.SaveChangesAsync();

            return Ok(new { 
                orderId = orderId, 
                amount = amountInPaise,
                currency = "INR",
                hotelName = booking.Hotel?.Name
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"Error creating Razorpay order: {ex.Message}");
        }
    }

    [HttpPost("verify")]
    [Authorize]
    public async Task<IActionResult> VerifyPayment([FromBody] VerifyPaymentRequest request)
    {
        var keySecret = _config["Razorpay:KeySecret"];

        try
        {
            Dictionary<string, string> attributes = new Dictionary<string, string>
            {
                { "razorpay_order_id", request.RazorpayOrderId },
                { "razorpay_payment_id", request.RazorpayPaymentId },
                { "razorpay_signature", request.RazorpaySignature }
            };

            Utils.verifyPaymentSignature(attributes);

            var booking = await _context.Bookings.FirstOrDefaultAsync(b => b.RazorpayOrderId == request.RazorpayOrderId);
            if (booking == null) return NotFound("Booking not found");

            booking.Status = "Confirmed";
            booking.RazorpayPaymentId = request.RazorpayPaymentId;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Payment successful and booking confirmed!" });
        }
        catch (SignatureVerificationError ex)
        {
            return BadRequest(new { message = "Invalid payment signature", error = ex.Message });
        }
        catch (Exception ex)
        {
            return StatusCode(500, $"An error occurred during verification: {ex.Message}");
        }
    }
}

public class CreateOrderRequest
{
    public Guid BookingId { get; set; }
}

public class VerifyPaymentRequest
{
    public string RazorpayOrderId { get; set; } = string.Empty;
    public string RazorpayPaymentId { get; set; } = string.Empty;
    public string RazorpaySignature { get; set; } = string.Empty;
}
