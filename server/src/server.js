require('dotenv').config();
const dns = require("dns");
const app = require('./app');
const connectDB = require('./config/db');

const port = Number(process.env.PORT) || 5000;
dns.setServers(["8.8.8.8", "1.1.1.1"]);
async function startServer() {
  try {
    await connectDB();
  } catch (error) {
    console.error(`Database unavailable: ${error.message}`);
  }

  return app.listen(port, () => {
    console.log(`PocketShop API listening on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start PocketShop API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = app;
