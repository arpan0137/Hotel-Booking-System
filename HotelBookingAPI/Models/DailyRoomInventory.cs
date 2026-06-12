namespace HotelBookingAPI.Models;

public class DailyRoomInventory
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid RoomCategoryId { get; set; }
    public RoomCategory? RoomCategory { get; set; }
    
    public DateTime Date { get; set; }
    
    public int AvailableRooms { get; set; }
}
