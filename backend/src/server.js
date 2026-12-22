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