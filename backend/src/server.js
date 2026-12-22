require('dotenv').config({ quiet: true });
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./services/socket');
const { startScheduler } = require('./services/scheduler');

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGO_URI and JWT_SECRET must be set in backend/.env');
  }
  await connectDB();

  const server = http.createServer(app);
  initSocket(server);
  startScheduler();

  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`Server on http://localhost:${port}`));
}

start().catch((error) => {
  console.error('Server failed to start:', error.message);
  process.exit(1);
});
