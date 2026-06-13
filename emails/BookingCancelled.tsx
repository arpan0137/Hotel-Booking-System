import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const BookingCancelled: React.FC = () => {
  return (
    <Layout
      title="Booking Cancelled"
      previewText="Your booking cancellation has been processed."
    >
      <Text style={textStyle}>Hi {"{{userName}}"},</Text>
      <Text style={textStyle}>
        We confirm that your booking at <strong>{"{{hotelName}}"}</strong> has been successfully cancelled as requested.
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Booking ID:</strong> {"{{bookingId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Refund Amount:</strong> ₹{"{{refundAmount}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        Your refund is being processed and will be credited back to your original payment method within 5-7 business days, depending on your bank.
      </Text>
      <Text style={textStyle}>
        If you didn't request this or have any issues, contact us immediately.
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
