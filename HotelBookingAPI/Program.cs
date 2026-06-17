using System.Text;
using HotelBookingAPI.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<HotelDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.Configure<HotelBookingAPI.Email.Configuration.ResendSettings>(
    builder.Configuration.GetSection(HotelBookingAPI.Email.Configuration.ResendSettings.SectionName));
builder.Services.AddHttpClient<HotelBookingAPI.Email.Services.IEmailService, HotelBookingAPI.Email.Services.ResendEmailService>();

builder.Services.AddScoped<HotelBookingAPI.Services.IAuthService, HotelBookingAPI.Services.AuthService>();
builder.Services.AddScoped<HotelBookingAPI.Services.IBookingService, HotelBookingAPI.Services.BookingService>();
builder.Services.AddScoped<HotelBookingAPI.Services.IPaymentService, HotelBookingAPI.Services.PaymentService>();
builder.Services.AddScoped<HotelBookingAPI.Services.IRecommendationService, HotelBookingAPI.Services.RecommendationService>();

// JWT Authentication
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();

// Auto-create and seed the database on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<HotelDbContext>();
    db.Database.Migrate();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowReactApp");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
