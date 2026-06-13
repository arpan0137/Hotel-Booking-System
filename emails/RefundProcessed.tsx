import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const RefundProcessed: React.FC = () => {
  return (
    <Layout
      title="Refund Processed Successfully"
      previewText="Your refund has been initiated and processed."
    >
      <Text style={textStyle}>Hi {"{{userName}}"},</Text>
      <Text style={textStyle}>
        We have processed the refund associated with your cancelled booking. Here are the refund details:
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Booking ID:</strong> {"{{bookingId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Refund Amount:</strong> ₹{"{{refundAmount}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Original Payment Reference:</strong> {"{{paymentId}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        The funds will appear in your account in 5-7 business days. If you still do not see the credit by then, please contact your financial institution with the reference code above.
      </Text>
      <Text style={textStyle}>
        Best regards,<br />
        HotelLux Finance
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
  backgroundColor: '#f0fdf4',
  borderLeft: '4px solid #10b981',
  borderRadius: '8px',
  padding: '16px 20px',
  margin: '20px 0',
};

const detailRowStyle: React.CSSProperties = {
  color: '#334155',
  fontSize: '15px',
  margin: '8px 0',
};
