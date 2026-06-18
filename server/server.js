import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import reviewRoutes from './routes/reviews.js';
import uploadRoutes from './routes/upload.js';
import path from 'path';
import fs from 'fs';

// Ucitavanje env varijabli
dotenv.config();

// Povezivanje na bazu
connectDB();

// Kreiranje uploads foldera ako ne postoji
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads');
}

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Bazne rute
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server je aktivan' });
});

// Registracija ruta
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/upload', uploadRoutes);

// Serviranje statičkih uploads slika
const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// PayPal config endpoint
app.get('/api/config/paypal', (req, res) => {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  if (!clientId || clientId.includes('placeholder')) {
    res.json({ clientId: 'sb' });
  } else {
    res.json({ clientId });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server radi na portu ${PORT}`);
});
