require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const visitorFormRoutes = require('./routes/visitorForm');
const adminAuthRoutes = require('./routes/adminAuth');
const adminDashboardRoutes = require('./routes/adminDashboard');

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'default_secret_change_me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8 hours
}));

// Routes
app.use('/', visitorFormRoutes);
app.use('/', adminAuthRoutes);
app.use('/', adminDashboardRoutes);

// Root redirect
app.get('/', (req, res) => {
  res.redirect('/visit');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Visitor form: http://localhost:${PORT}/visit`);
  console.log(`Admin login: http://localhost:${PORT}/admin/login`);
});
