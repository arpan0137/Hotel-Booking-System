import * as React from 'react';
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Link,
  Hr,
} from '@react-email/components';

interface LayoutProps {
  title: string;
  previewText: string;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ title, previewText, children }) => {
  return (
    <Html>
      <Head />
      <Body style={mainStyle}>
        {/* Preview text for email clients */}
        <span style={{ display: 'none', overflow: 'hidden', opacity: 0, maxHeight: 0, maxWidth: 0 }}>
          {previewText}
        </span>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerStyle}>
            <Text style={logoStyle}>🏨 HotelLux</Text>
            <Text style={subtitleStyle}>Premium Stays & Experiences</Text>
          </Section>

          <Hr style={hrStyle} />

          {/* Main content */}
          <Section style={contentStyle}>
            <Text style={titleStyle}>{title}</Text>
            {children}
          </Section>

          <Hr style={hrStyle} />

          {/* Footer */}
          <Section style={footerStyle}>
            <Text style={footerText}>
              © 2026 HotelLux Inc. All rights reserved.
            </Text>
            <Text style={footerText}>
              If you have any questions, please contact our support at{' '}
              <Link href="mailto:support@hotellux.com" style={linkStyle}>
                support@hotellux.com
              </Link>
            </Text>
            <Text style={footerText}>
              You are receiving this email because you registered on our platform.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

// Styling
const mainStyle: React.CSSProperties = {
  backgroundColor: '#f8fafc',
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: '40px 0',
};

const containerStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: '16px',
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
  margin: '0 auto',
  maxWidth: '600px',
  padding: '32px',
};

const headerStyle: React.CSSProperties = {
  textAlign: 'center' as const,
  paddingBottom: '16px',
};

const logoStyle: React.CSSProperties = {
  color: '#4f46e5',
  fontSize: '28px',
  fontWeight: '800',
  margin: '0',
  letterSpacing: '-0.5px',
};

const subtitleStyle: React.CSSProperties = {
  color: '#64748b',
  fontSize: '14px',
  fontWeight: '500',
  margin: '4px 0 0 0',
};

const contentStyle: React.CSSProperties = {
  padding: '24px 0',
};

const titleStyle: React.CSSProperties = {
  color: '#0f172a',
  fontSize: '22px',
  fontWeight: '700',
  margin: '0 0 16px 0',
};

const hrStyle: React.CSSProperties = {
  borderColor: '#e2e8f0',
  margin: '20px 0',
};

const footerStyle: React.CSSProperties = {
  textAlign: 'center' as const,
  paddingTop: '8px',
};

const footerText: React.CSSProperties = {
  color: '#94a3b8',
  fontSize: '12px',
  lineHeight: '1.6',
  margin: '4px 0',
};

const linkStyle: React.CSSProperties = {
  color: '#4f46e5',
  textDecoration: 'underline',
};
