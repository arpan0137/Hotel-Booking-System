import * as React from 'react';
import { Layout } from './Layout';
import { Text, Section } from '@react-email/components';

export const NewHotelAdminRequest: React.FC = () => {
  return (
    <Layout
      title="New Hotel Admin Request Awaiting Approval"
      previewText="A new hotel admin has registered and needs approval."
    >
      <Text style={textStyle}>Hi Admin {"{{adminName}}"},</Text>
      <Text style={textStyle}>
        A new user has registered as a <strong>Hotel Admin</strong> and is requesting approval to list properties on the platform.
      </Text>
      
      <Section style={detailsContainerStyle}>
        <Text style={detailRowStyle}>
          <strong>Registered Name:</strong> {"{{userName}}"}
        </Text>
        <Text style={detailRowStyle}>
          <strong>Email Address:</strong> {"{{userEmail}}"}
        </Text>
      </Section>

      <Text style={textStyle}>
        Please log in to the Super Admin panel to review and approve or reject this request.
      </Text>
      <Text style={textStyle}>
        Best regards,<br />
        HotelLux System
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
  borderLeft: '4px solid #f59e0b',
  borderRadius: '8px',
  padding: '16px 20px',
  margin: '20px 0',
};

const detailRowStyle: React.CSSProperties = {
  color: '#334155',
  fontSize: '15px',
  margin: '8px 0',
};
