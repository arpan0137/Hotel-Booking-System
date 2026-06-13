import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const BookingCancelledAdmin: React.FC = () => {
  return (
    <Layout
      title="Booking Cancelled by Guest"
      previewText="A booking has been cancelled at your property."
    >
      <Text style={textStyle}>Hi {"{{adminName}}"},</Text>
      <Text style={textStyle}>
        We are writing to inform you that a booking at <strong>{"{{hotelName}}"}</strong> has been cancelled by the guest.
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Booking ID:</strong> {"{{bookingId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Guest Name:</strong> {"{{userName}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Refund Processed:</strong> ₹{"{{refundAmount}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        The room inventory has been automatically restored and is now available for other customers to book.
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
  backgroundColor: '#fef2f2',
  borderLeft: '4px solid #ef4444',
  borderRadius: '8px',
  padding: '16px 20px',
  margin: '20px 0',
};

const detailRowStyle: React.CSSProperties = {
  color: '#334155',
  fontSize: '15px',
  margin: '8px 0',
};
