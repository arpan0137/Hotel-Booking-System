import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const BookingConfirmation: React.FC = () => {
  return (
    <Layout
      title="Booking Confirmed! 🎉"
      previewText="Your hotel booking has been successfully confirmed."
    >
      <Text style={textStyle}>Hi {"{{userName}}"},</Text>
      <Text style={textStyle}>
        Great news! Your booking at <strong>{"{{hotelName}}"}</strong> is confirmed. Below are your booking details:
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Booking ID:</strong> {"{{bookingId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Check-in Date:</strong> {"{{checkInDate}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Check-out Date:</strong> {"{{checkOutDate}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Number of Rooms:</strong> {"{{rooms}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Total Price paid:</strong> ₹{"{{totalPrice}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        We look forward to welcoming you! Please have a look at our mobile app or web portal if you want to modify your stay details.
      </Text>
      <Text style={textStyle}>
        Warm regards,<br />
        The HotelLux Team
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
  backgroundColor: '#f1f5f9',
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
