export const queryKeys = {
  hotels: {
    all: ['hotels'],
    search: (params) => ['hotels', 'search', params],
    details: (id) => ['hotels', id],
  },
  bookings: {
    all: ['bookings'],
    details: (id) => ['bookings', id],
    user: (userId) => ['bookings', 'user', userId],
    hotel: (hotelId) => ['bookings', 'hotel', hotelId],
  },
  dashboard: {
    admin: ['dashboard', 'admin'],
    stats: (year) => ['dashboard', 'stats', year],
    adminStats: (year) => ['dashboard', 'admin-stats', year],
  },
  reports: {
    preview: (params) => ['reports', 'preview', params],
  },
  commission: {
    current: ['commission', 'current'],
    summary: (year) => ['commission', 'summary', year],
  },
  recommendations: {
    personalized: ['recommendations', 'personalized'],
    similar: (hotelId) => ['recommendations', 'similar', hotelId],
    trending: ['recommendations', 'trending'],
    featured: ['recommendations', 'featured'],
  },
  admin: {
    pendingRequests: ['admin', 'pendingRequests'],
    allUsers: ['admin', 'allUsers'],
    hotelOwnership: ['admin', 'hotelOwnership'],
  },
  reviews: {
    hotel: (hotelId) => ['reviews', 'hotel', hotelId],
  },
  roomCategories: {
    hotel: (hotelId, availabilityDate = null) => (
      availabilityDate
        ? ['roomCategories', 'hotel', hotelId, availabilityDate]
        : ['roomCategories', 'hotel', hotelId]
    ),
  },
  users: {
    profile: ['users', 'profile'],
  }
};
