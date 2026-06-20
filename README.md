# Hotel Booking System

A full-stack hotel booking and management platform built with **ASP.NET Core 8 Web API** and **React 19**.

## Tech Stack

**Backend**
- ASP.NET Core 8.0 Web API (C#)
- Entity Framework Core 8 with SQL Server (LocalDB)
- JWT Bearer authentication (BCrypt password hashing)
- Swagger / Swashbuckle for API docs

**Frontend**
- React 19 + Vite
- TanStack Query v5 (server state)
- React Router DOM v7
- Tailwind CSS v4, Radix UI, Lucide-React, Sonner
- Recharts — analytics charts
- jsPDF + jspdf-autotable — PDF export
- react-datepicker — date range filters

**External Services**
- Cloudinary — image upload & optimization
- Razorpay — payment gateway (INR)
- Resend — transactional email delivery

---

## Features

### Authentication & Authorization
- JWT-based auth with 7-day token expiry
- Three roles: `user`, `hotel_admin`, `super_admin`
- Hotel admins require super admin approval before login (`pending` → `approved`/`rejected`)

### Hotel Management
- Hotel admins: full CRUD on their own properties
- Cloudinary image upload with automatic 800×600 optimization
- Hotel attributes: name, city, price, description, amenities, star category, ratings

### Room Categories
- Multiple room types per hotel (name, description, bed type, view type, room size, capacity, price, amenities, images)
- Daily room inventory tracking for date-based availability
- Rich room-category modal on the hotel details page with image carousel and direct selection into booking

### Search & Booking
- City search with filters: price range, minimum rating, amenities, dates, room count
- Sorting by price (asc/desc) or rating; paginated results
- Booking flow: create → Razorpay payment → confirmation → emails sent

### Cancellations & Refunds
Four cancellation policy types per hotel:
| Policy | Refund |
|---|---|
| `NonRefundable` | 0% |
| `Free24H` | 100% if cancelled 24+ hours before check-in |
| `Partial50` | Fixed 50% |
| `Custom` | Configurable free-cancel window + partial refund % |

### Email Notifications (via Resend)
Automated emails for: registration, booking confirmation, payment success, booking cancellation, refund processed, new booking alert to hotel owner, hotel admin approval request.

### Dashboards & Analytics
- **Hotel Admin**: booking analytics, revenue, occupancy, monthly earnings bar/line charts with animated draw-in effect
- **Super Admin**: user management, pending admin approvals, platform-wide analytics (revenue, bookings, hotel stats), commission tracking
- Charts use animated entrance effects (SVG stroke-dashoffset draw) on load and year filter changes

### Commission System
- Platform-wide configurable commission rate (super admin controlled)
- Commission Report: gross revenue vs hotel earnings breakdown by hotel
- **Commission Policy page** (`/commission-policy`): full public-facing page detailing revenue models, payout cycles, and FAQs
- Commission transparency notice shown during hotel admin registration

### Hotel Ownership Tracking (Super Admin)
- New **Ownership tab** in the Super Admin panel listing every approved hotel admin alongside their registered properties
- Expandable detail cards showing room count, star rating, nightly price, and location per hotel
- Backed by `GET /api/admin/hotel-ownership` endpoint

### Reports
- Filter by date range, report type, and hotel (admin-scoped)
- Report types: Revenue, Booking, Occupancy, Performance, Commission (super admin only)
- Preview table rendered in-page before export
- Export as **CSV** (server-generated) or **PDF** (client-side via jsPDF)
- PDF export encodes all currency and rating symbols to ASCII-safe equivalents (`₹` → `Rs.`, `★★★★` → `4 Stars`) to prevent font rendering issues in standard PDF viewers

### UX & Navigation
- `ScrollToTop` component automatically resets scroll position on route changes
- Horizontal scroll sections (e.g. Similar Hotels, Trending) show **smart scroll buttons**: disabled with `cursor: not-allowed` and reduced opacity when no further content can be scrolled in that direction; determined dynamically via `ResizeObserver` + scroll event tracking
- Chart areas display `cursor: pointer` on hover for interactive feel
- Report type selector cards show `cursor: pointer` on hover
- Global focus-outline suppression on Recharts components to eliminate click artifacts

---

## Project Structure

```
Hotel Booking System/
├── HotelBookingAPI/              # ASP.NET Core backend
│   ├── Controllers/              # Auth, Hotels, Bookings, Payments, Rooms, Reviews, Admin, Dashboard
│   ├── Models/                   # Entity classes + DTOs
│   ├── Services/                 # Business logic (Auth, Booking, Payment, Recommendation)
│   ├── Email/
│   │   ├── Services/             # ResendEmailService
│   │   ├── Configuration/        # ResendSettings
│   │   └── Templates/            # Pre-compiled HTML email templates
│   ├── Data/HotelDbContext.cs
│   ├── Migrations/
│   └── Program.cs
├── hotel-booking-ui/             # React frontend
│   └── src/
│       ├── pages/                # Home, HotelDetails, Bookings, Login, Register,
│       │                         # AdminPanel, AdminAnalytics, HotelAdminDashboard,
│       │                         # HotelAdminHome, Reports, CommissionManagement,
│       │                         # CommissionPolicy, RegisterHotelAdmin…
│       ├── components/           # HotelCard, RecommendationSection, ConfirmationDialog,
│       │                         # RoomCategoryDetailsModal, PasswordInput…
│       ├── context/AuthContext.jsx
│       ├── hooks/queries/        # TanStack Query hooks (useAdminQueries, useReports,
│       │                         # useDashboard, useRecommendations…)
│       ├── api/client.js         # Axios instance with JWT interceptor
│       └── providers/QueryProvider.jsx
├── emails/                       # React Email template source (TSX → HTML)
│   └── src/                      # *.tsx templates + compile.ts
└── database/schema.sql           # Initial schema reference
```

---

## Getting Started

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js v18+](https://nodejs.org)
- SQL Server LocalDB (included with Visual Studio) or a SQL Server instance
- Cloudinary account
- Razorpay account
- Resend account (or leave blank to use mock/log mode)

---

### Backend Setup

1. Navigate to `HotelBookingAPI/`.

2. Set secrets (recommended via .NET User Secrets):
   ```bash
   dotnet user-secrets set "Jwt:Key" "your-256-bit-secret"
   dotnet user-secrets set "Cloudinary:CloudName" "your-cloud-name"
   dotnet user-secrets set "Cloudinary:ApiKey" "your-api-key"
   dotnet user-secrets set "Cloudinary:ApiSecret" "your-api-secret"
   dotnet user-secrets set "Resend:ApiKey" "your-resend-api-key"
   dotnet user-secrets set "Razorpay:KeyId" "your-razorpay-key-id"
   dotnet user-secrets set "Razorpay:KeySecret" "your-razorpay-key-secret"
   ```

   Or set them directly in `appsettings.json` (not recommended for production):
   ```json
   {
     "ConnectionStrings": {
       "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=HotelBooking;Trusted_Connection=True;"
     },
     "Jwt": { "Key": "", "Issuer": "HotelBookingAPI", "Audience": "HotelBookingApp" },
     "Cloudinary": { "CloudName": "", "ApiKey": "", "ApiSecret": "" },
     "Resend": { "ApiKey": "", "FromEmail": "onboarding@resend.dev", "FromName": "HotelLux" },
     "Razorpay": { "KeyId": "", "KeySecret": "" }
   }
   ```

3. Database migrations run automatically on startup. To run them manually:
   ```bash
   dotnet ef database update
   ```

4. Start the API:
   ```bash
   dotnet run
   ```
   - API: `http://localhost:5000`
   - Swagger UI: `http://localhost:5000/swagger`

---

### Frontend Setup

1. Navigate to `hotel-booking-ui/`.

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file (or edit `.env.production` for builds):
   ```env
   VITE_API_URL=http://localhost:5000
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```
   Runs on `http://localhost:5173`.

5. Build for production:
   ```bash
   npm run build
   ```

---

### Email Templates (optional)

The compiled HTML templates are already included in `HotelBookingAPI/Email/Templates/`. Only rebuild if you modify the template source files.

1. Navigate to `emails/`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Compile TSX → HTML:
   ```bash
   npm run build
   ```

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register as a user |
| POST | `/api/auth/register-hotel-admin` | — | Register as hotel admin (pending approval) |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | Any | Get current user profile |
| GET | `/api/hotels/search` | — | Search hotels (filters, sort, pagination) |
| GET | `/api/hotels/{id}` | — | Get hotel details |
| GET | `/api/hotels/my` | hotel_admin | Get own hotels |
| POST | `/api/hotels` | hotel_admin | Create hotel |
| PUT | `/api/hotels/{id}` | hotel_admin | Update hotel |
| DELETE | `/api/hotels/{id}` | hotel_admin | Delete hotel |
| POST | `/api/hotels/upload-image` | hotel_admin | Upload image to Cloudinary |
| GET | `/api/recommendations/trending` | — | Trending hotels |
| GET | `/api/recommendations/similar/{id}` | — | Similar hotels for a given property |
| POST | `/api/bookings` | Any | Create booking |
| GET | `/api/bookings/my-bookings` | Any | Get own bookings |
| PATCH | `/api/bookings/{id}/cancel` | Any | Cancel booking |
| GET | `/api/bookings/{id}/refund-preview` | Any | Preview refund amount |
| GET | `/api/bookings/hotel/{hotelId}` | hotel_admin, super_admin | Get hotel bookings |
| PATCH | `/api/bookings/{id}/status` | hotel_admin, super_admin | Update booking status |
| POST | `/api/payments/create-order` | Any | Create Razorpay order |
| POST | `/api/payments/verify` | Any | Verify payment & confirm booking |
| GET | `/api/roomcategories/Hotel/{hotelId}` | — | Get room categories |
| POST | `/api/roomcategories/Hotel/{hotelId}` | hotel_admin | Create room category |
| PUT | `/api/roomcategories/{id}` | hotel_admin | Update room category |
| DELETE | `/api/roomcategories/{id}` | hotel_admin | Delete room category |
| GET | `/api/reviews/hotel/{hotelId}` | — | Get hotel reviews |
| POST | `/api/reviews` | Any | Submit review |
| GET | `/api/admin/requests` | super_admin | Pending hotel admin requests |
| GET | `/api/admin/users` | super_admin | All users |
| PUT | `/api/admin/approve/{id}` | super_admin | Approve hotel admin |
| PUT | `/api/admin/reject/{id}` | super_admin | Reject hotel admin |
| GET | `/api/admin/hotel-ownership` | super_admin | Map of admins → registered hotels |
| GET | `/api/dashboard` | hotel_admin, super_admin | Analytics data |
| GET | `/api/reports/preview` | hotel_admin, super_admin | Report preview data |
| GET | `/api/reports/csv` | hotel_admin, super_admin | Download report as CSV |
| GET | `/api/commission` | super_admin | Commission rate & earnings breakdown |
| PUT | `/api/commission/rate` | super_admin | Update platform commission rate |


A full-stack hotel booking and management platform built with **ASP.NET Core 8 Web API** and **React 19**.

## Tech Stack

**Backend**
- ASP.NET Core 8.0 Web API (C#)
- Entity Framework Core 8 with SQL Server (LocalDB)
- JWT Bearer authentication (BCrypt password hashing)
- Swagger / Swashbuckle for API docs

**Frontend**
- React 19 + Vite
- TanStack Query v5 (server state)
- React Router DOM v7
- Tailwind CSS v4, Radix UI, Lucide-React, Sonner

**External Services**
- Cloudinary — image upload & optimization
- Razorpay — payment gateway (INR)
- Resend — transactional email delivery


