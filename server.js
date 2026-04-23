const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./backend/config/db');
const path = require('path');

dotenv.config();
connectDB();

// Start cron jobs
require('./backend/cron/auctionCron');

const app = express();

const clientOrigin = process.env.CLIENT_ORIGIN || `http://localhost:${process.env.PORT || 5000}`;

app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static folder for frontend
app.use(express.static(path.join(__dirname, 'frontend')));

// API Routes
app.use('/api/auth', require('./backend/routes/authRoutes'));
app.use('/api/products', require('./backend/routes/productRoutes'));
app.use('/api/bids', require('./backend/routes/bidRoutes'));
app.use('/api/admin', require('./backend/routes/adminRoutes'));
app.use('/api/winners', require('./backend/routes/winnerRoutes'));
app.use('/api/wishlist', require('./backend/routes/wishlistRoutes'));

// Fallback to index.html for frontend routing
app.use((req, res) => {
  res.sendFile(path.resolve(__dirname, 'frontend', 'index.html'));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
