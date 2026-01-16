// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());

// serve frontend static files (so pages, js, css are available)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// simple request logger + ping
app.use((req, res, next) => {
  console.log(new Date().toISOString(), req.method, req.originalUrl);
  next();
});
app.get('/api/ping', (req, res) => res.json({ ok: true, ts: Date.now() }));

// ensure root serves the login page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'pages', 'login_and_registration.html'));
});

// mount routes
const bookingRoutes = require('./routes/bookingroutes');
app.use('/api/bookings', bookingRoutes);

// Generic JSON error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 3001;

// run DB initializer then start server
(async () => {
  try {
    // run DB init (creates DB/tables if missing)
    const dbInit = require('./init_db_runner');
    await dbInit.runInit();

    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to start server due to DB init error:', err);
    process.exit(1);
  }
})();
