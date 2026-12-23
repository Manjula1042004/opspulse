const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

// The Express app is kept separate from server.js so tests can use it
const app = express();
// Set TRUST_PROXY to the number of proxies in front of the app when deployed
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.get('/api/health', (req, res) => res.json({ message: 'OpsPulse server is running' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/monitors', require('./routes/monitorRoutes'));
app.use('/api/incidents', require('./routes/incidentRoutes'));
app.use('/api/status', require('./routes/statusRoutes'));

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errorHandler);

module.exports = app;
