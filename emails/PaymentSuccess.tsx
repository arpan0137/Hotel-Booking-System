import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const PaymentSuccess: React.FC = () => {
  return (
    <Layout
      title="Payment Received successfully"
      previewText="We have successfully received your payment."
    >
      <Text style={textStyle}>Hi {"{{userName}}"},</Text>
      <Text style={textStyle}>
        Thank you for your payment. Your transaction was completed successfully. Below is your payment summary:
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Payment ID:</strong> {"{{paymentId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Order ID:</strong> {"{{orderId}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Amount Paid:</strong> ₹{"{{amount}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        If you have any questions or require an official invoice, please reach out to our billing team at support@hotellux.com.
      </Text>
      <Text style={textStyle}>
        Best regards,<br />
        HotelLux Billing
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
