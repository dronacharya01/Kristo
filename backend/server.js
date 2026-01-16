// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const session = require('express-session'); // << added
const app = express();

/* ================= CORS ================= */
app.use(cors({
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

/* ================= BODY PARSER ================= */
app.use(express.json());

/* ================ SESSION (for auth) ================ */
app.use(session({
  secret: process.env.SESSION_SECRET || 'change_this_in_prod',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000, // 1 day
    sameSite: 'lax',
    secure: false
  }
}));

/* ================= STATIC FRONTEND ================= */
app.use(express.static(path.join(__dirname, '..', 'frontend')));
 
/* ================= LOGGER ================= */
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});

/* ================= HEALTH CHECK ================= */
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

/* ================= ROOT ================= */
app.get('/', (req, res) => {
  res.sendFile(
    path.join(__dirname, '..', 'frontend', 'pages', 'login_and_registration.html')
  );
});

/* ================= ROUTES ================= */
// mount auth routes
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const bookingRoutes = require('./routes/bookingroutes');
app.use('/api/bookings', bookingRoutes);

/* ================= ERROR HANDLER ================= */
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 3001;

/* ================= START SERVER ================= */
(async () => {
  try {
    const dbInit = require('./init_db_runner');
    await dbInit.runInit();

    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ DB init failed:', err);
    process.exit(1);
  }
})();
