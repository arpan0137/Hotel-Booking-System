-- Hotel Booking System - Database Schema
-- Run this script in MS SQL Server Management Studio (SSMS)

-- Step 1: Create Database
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'HotelBookingDB')
BEGIN
    CREATE DATABASE HotelBookingDB;
END
GO

USE HotelBookingDB;
GO

-- Step 2: Create Hotels Table
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Hotels' AND xtype='U')
BEGIN
    CREATE TABLE Hotels (
        Id             INT IDENTITY(1,1) PRIMARY KEY,
        Name           VARCHAR(200)   NOT NULL,
        Location       VARCHAR(100)   NOT NULL,
        PricePerNight  DECIMAL(10, 2) NOT NULL,
        AvailableRooms INT            NOT NULL DEFAULT 0
    );
END
GO

-- Step 3: Seed Sample Data
INSERT INTO Hotels (Name, Location, PricePerNight, AvailableRooms) VALUES
('Hotel Royal',         'Surat',     2500.00,  5),
('The Grand Palace',    'Surat',     4500.00,  3),
('Comfort Inn',         'Surat',      999.00, 10),
('Hotel Taj Residency', 'Mumbai',    8000.00,  2),
('Sea View Resort',     'Mumbai',    5500.00,  7),
('Budget Stay',         'Mumbai',    1200.00, 15),
('Heritage Hotel',      'Delhi',     3500.00,  4),
('Capitol Hotel',       'Delhi',     6000.00,  6),
('Green Valley Inn',    'Bangalore', 2800.00,  8),
('Tech Park Suites',    'Bangalore', 3200.00,  5);
GO

-- Verify
SELECT * FROM Hotels;
GO
