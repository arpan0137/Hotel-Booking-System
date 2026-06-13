import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section, Button } from '@react-email/components';

export const RegistrationSuccess: React.FC = () => {
  return (
    <Layout
      title="Welcome to HotelLux!"
      previewText="Your account has been successfully created."
    >
      <Text style={textStyle}>Hi {"{{userName}}"},</Text>
      <Text style={textStyle}>
        Thank you for registering with HotelLux! Your account is now active and ready. You can explore premium hotels and plan your perfect stay.
      </Text>
      <Section style={btnSectionStyle}>
        <Button style={btnStyle} href="http://localhost:5173/">
          Explore Hotels
        </Button>
      </Section>
      <Text style={textStyle}>
        Best regards,<br />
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

const btnSectionStyle: React.CSSProperties = {
  textAlign: 'center' as const,
  margin: '24px 0',
};

const btnStyle: React.CSSProperties = {
  backgroundColor: '#4f46e5',
  borderRadius: '8px',
  color: '#ffffff',
  fontSize: '15px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'inline-block',
  padding: '12px 24px',
};
