import { render } from '@react-email/render';
import * as fs from 'fs';
import * as path from 'path';
import * as React from 'react';

// Import templates
import { RegistrationSuccess } from './RegistrationSuccess';
import { BookingConfirmation } from './BookingConfirmation';
import { PaymentSuccess } from './PaymentSuccess';
import { BookingCancelled } from './BookingCancelled';
import { RefundProcessed } from './RefundProcessed';
import { NewBookingReceived } from './NewBookingReceived';
import { BookingCancelledAdmin } from './BookingCancelledAdmin';
import { NewHotelAdminRequest } from './NewHotelAdminRequest';

const templates = {
  RegistrationSuccess: React.createElement(RegistrationSuccess),
  BookingConfirmation: React.createElement(BookingConfirmation),
  PaymentSuccess: React.createElement(PaymentSuccess),
  BookingCancelled: React.createElement(BookingCancelled),
  RefundProcessed: React.createElement(RefundProcessed),
  NewBookingReceived: React.createElement(NewBookingReceived),
  BookingCancelledAdmin: React.createElement(BookingCancelledAdmin),
  NewHotelAdminRequest: React.createElement(NewHotelAdminRequest),
};

const outputDir = path.resolve('../HotelBookingAPI/Email/Templates');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

console.log('Starting React Email compilation...');

async function compileTemplates() {
  for (const [name, element] of Object.entries(templates)) {
    try {
      const html = await render(element);
      const outputPath = path.join(outputDir, `${name}.html`);
      fs.writeFileSync(outputPath, html);
      console.log(`✅ Compiled: ${name}.html -> ${outputPath}`);
    } catch (error) {
      console.error(`❌ Failed to compile ${name}:`, error);
    }
  }
  console.log('React Email compilation completed!');
}

compileTemplates();
