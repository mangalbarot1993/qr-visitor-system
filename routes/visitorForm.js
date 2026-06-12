const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// Show the visitor form (this is the page the QR code points to)
router.get('/visit', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Visitor Form</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, sans-serif; }
  body { background: #f3f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 16px; }
  .card { background: #fff; border-radius: 12px; padding: 24px; max-width: 420px; width: 100%; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }
  h1 { font-size: 20px; margin-bottom: 4px; color: #1f2937; }
  p.sub { color: #6b7280; font-size: 13px; margin-bottom: 20px; }
  label { display: block; font-size: 14px; font-weight: 600; color: #374151; margin-bottom: 6px; margin-top: 14px; }
  input, textarea { width: 100%; padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 15px; }
  input:focus, textarea:focus { outline: none; border-color: #2563eb; }
  textarea { resize: vertical; min-height: 70px; }
  button { width: 100%; margin-top: 22px; padding: 12px; background: #2563eb; color: #fff; border: none; border-radius: 8px; font-size: 16px; font-weight: 600; cursor: pointer; }
  button:hover { background: #1d4ed8; }
  .req { color: #dc2626; }
</style>
</head>
<body>
  <div class="card">
    <h1>Visitor Registration</h1>
    <p class="sub">Apni details bharein</p>
    <form action="/visit" method="POST">
      <label>Full Name <span class="req">*</span></label>
      <input type="text" name="name" required placeholder="Apna naam likhein">

      <label>Phone Number <span class="req">*</span></label>
      <input type="tel" name="phone" required placeholder="10-digit mobile number" pattern="[0-9]{10,15}">

      <label>Email</label>
      <input type="email" name="email" placeholder="email@example.com">

      <label>Address</label>
      <textarea name="address" placeholder="Apna address likhein"></textarea>

      <label>Purpose of Visit</label>
      <input type="text" name="purpose" placeholder="Ex: Shopping, Inquiry, Service">

      <button type="submit">Submit</button>
    </form>
  </div>
</body>
</html>
  `);
});

// Handle form submission
router.post('/visit', async (req, res) => {
  try {
    const { name, phone, email, address, purpose } = req.body;

    if (!name || !phone) {
      return res.status(400).send('Name and Phone are required.');
    }

    await pool.query(
      `INSERT INTO visitors (name, phone, email, address, purpose) VALUES ($1, $2, $3, $4, $5)`,
      [name.trim(), phone.trim(), email ? email.trim() : null, address ? address.trim() : null, purpose ? purpose.trim() : null]
    );

    res.send(`
<!DOCTYPE html>
<html lang="hi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Thank You</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: Arial, sans-serif; }
  body { background: #f3f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; padding: 16px; }
  .card { background: #fff; border-radius: 12px; padding: 32px; max-width: 400px; width: 100%; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.08); }
  .tick { font-size: 48px; color: #16a34a; }
  h1 { margin-top: 12px; font-size: 20px; color: #1f2937; }
  p { margin-top: 8px; color: #6b7280; font-size: 14px; }
</style>
</head>
<body>
  <div class="card">
    <div class="tick">&#10003;</div>
    <h1>Dhanyawad!</h1>
    <p>Aapki details successfully save ho gayi hain.</p>
  </div>
</body>
</html>
    `);
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong. Please try again.');
  }
});

module.exports = router;
