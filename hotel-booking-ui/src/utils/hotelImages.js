// Curated Unsplash hotel photo IDs — consistent per hotel ID
const hotelImageIds = [
  'photo-1455587973-def20a3b5b39', // hotel exterior night
  'photo-1542314831-068cd1dbfeeb', // hotel facade
  'photo-1566073771565-7e07b5a75e7c', // resort pool
  'photo-1571896349842-33c89424de2d', // luxury room
  'photo-1551882547-ff40c63fe0f2',    // hotel bed
  'photo-1520250497591-112f2f40a3f4', // infinity pool
  'photo-1578683010236-d716f9a3f461', // hotel room interior
  'photo-1496417263034-38ec4f0b665a', // hotel lobby
  'photo-1618773928121-c32242e63f39', // modern hotel exterior
  'photo-1564501049412-61c2a3083791', // hotel suite
  'photo-1563911302283-d2bc129e7570', // resort beach
  'photo-1584132967334-10e028bd69f7', // hotel corridor
  'photo-1631049307264-da0ec9d70304', // hotel room white
  'photo-1560347876-aeef00ee58a1',    // hotel view
  'photo-1445019980597-93fa8acb246c', // hotel pool night
]

export function getHotelImage(hotelId, width = 400, height = 220) {
  const photoId = hotelImageIds[hotelId % hotelImageIds.length]
  return `https://images.unsplash.com/${photoId}?w=${width}&h=${height}&fit=crop&auto=format&q=80`
}
