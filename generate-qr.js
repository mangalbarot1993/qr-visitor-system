// Generates a QR code image (PNG) that points to your visitor form URL.
// Run: npm run generate-qr
// Output: store-qr.png (in project root)

require('dotenv').config();
const QRCode = require('qrcode');

const formUrl = process.env.FORM_URL || 'http://localhost:3000/visit';

QRCode.toFile('store-qr.png', formUrl, {
  width: 500,
  margin: 2,
  color: {
    dark: '#000000',
    light: '#FFFFFF'
  }
}, function (err) {
  if (err) {
    console.error('Error generating QR code:', err);
    return;
  }
  console.log(`QR code generated: store-qr.png`);
  console.log(`It points to: ${formUrl}`);
  console.log(`Print this QR and place it at your store entrance/counter.`);
});
