# Hotel Booking Management System

A full-stack hotel booking and management application built with **ASP.NET Core Web API** and **React**.

## 🚀 Overview

This system provides a robust platform for users to search for hotels, for property owners to manage their listings, and for administrators to oversee the platform's operations.

## ✨ Key Features

### 🔐 Authentication & Authorization
- **JWT-Based Security**: Secure authentication for all users.
- **Role-Based Access Control (RBAC)**:
  - **User**: Search hotels, view property details, and make bookings.
  - **Hotel Admin**: Manage their own hotels (CRUD), room categories, and property images.
  - **Super Admin**: Oversee the entire platform, including approving new Hotel Admin accounts.

### 🏨 Hotel Management
- **Property CRUD**: Hotel Admins can Add, View, Edit, and Delete their properties.
- **Cloudinary Integration**: Automatic image optimization and cloud storage for property photos.
- **Detailed Listings**: Properties include amenities, star categories, location, pricing, and descriptions.

### 🔍 Search & Booking
- **City-Based Search**: Quickly find hotels in specific cities with date and capacity filters.
- **Secure Payments**: Integrated Razorpay checkout for seamless and secure booking transactions.
- **Booking Management**: Users can view their bookings and request cancellations with refund calculation.

### 🎨 Modern UI/UX
- **Interactive UI**: Built with Tailwind CSS, featuring glassmorphism and modern aesthetics.
- **Component Libraries**: Utilizing Lucide-React for premium iconography, Sonner for non-intrusive toast notifications, and Shadcn UI for accessible dialogs.
- **Responsive Design**: Seamless experience across desktop and mobile devices.

## 🛠️ Tech Stack

- **Backend**: ASP.NET Core 8.0 Web API, Entity Framework Core.
- **Frontend**: React 18 (Vite), Tailwind CSS, Lucide-React, Shadcn UI, Sonner Toasts.
- **Database**: SQL Server (LocalDB).
- **External APIs**: Cloudinary (Image Management) & Razorpay (Payment Gateway).

## 🚦 Getting Started

### Prerequisites
- .NET 8 SDK
- Node.js (v18+)
- Cloudinary Account (for image uploads)

### Setup Backend
1. Navigate to `HotelBookingAPI/`
2. Configure Cloudinary credentials in `appsettings.json`.
3. Run migrations:
   ```bash
   dotnet ef database update
   ```
4. Start the server:
   ```bash
   dotnet run
   ```

### Setup Frontend
1. Navigate to `hotel-booking-ui/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

---
*Developed as part of the Major Project.*
