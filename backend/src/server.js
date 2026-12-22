require('dotenv').config();         // load values from .env
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ message: 'OpsPulse server is running' });
});

app.use('/api/auth', require('./routes/authRoutes'));

// Catches unexpected errors so users get a clean message
app.use((error, req, res, next) => {
  console.error(error.message);
  res.status(error.status || 500).json({ message: 'Something went wrong' });
});

// Start the server only after the database connects
connectDB()
  .then(() => {
    app.listen(process.env.PORT, () =>
      console.log(`Server on http://localhost:${process.env.PORT}`)
    );
  })
  .catch((error) => {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  });