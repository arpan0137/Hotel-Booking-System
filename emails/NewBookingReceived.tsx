import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const NewBookingReceived: React.FC = () => {
  return (
    <Layout
      title="New Booking Received! 📥"
      previewText="A new booking has been made at your property."
    >
      <Text style={textStyle}>Hi {"{{adminName}}"},</Text>
      <Text style={textStyle}>
        You have received a new booking at your property, <strong>{"{{hotelName}}"}</strong>.
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Booking ID:</strong> {"{{bookingId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Guest Name:</strong> {"{{userName}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Check-in Date:</strong> {"{{checkInDate}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Check-out Date:</strong> {"{{checkOutDate}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Rooms Booked:</strong> {"{{rooms}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Total Revenue:</strong> ₹{"{{totalPrice}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        Please ensure the room availability is correctly synchronized and prepare for your guest's arrival. You can view all booking details in the Owner Dashboard.
      </Text>
      <Text style={textStyle}>
        Best regards,<br />
        HotelLux Partner Support
      </Text>
    </Layout>
  );
};

const textStyle: React.CSSProperties = {
  color: '#334155',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '12px 0',
};

const detailsContainerStyle: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  borderLeft: '4px solid #4f46e5',
  borderRadius: '8px',
  padding: '16px 20px',
  margin: '20px 0',
};

const detailRowStyle: React.CSSProperties = {
  color: '#334155',
  fontSize: '15px',
  margin: '8px 0',
};
