const app = require("./src/app")
const connectDB = require("./src/config/db");
const http = require("http");
const { intializeSocket } = require("./src/utils/socket");
const server = http.createServer(app);

intializeSocket(server);

connectDB().catch((err) => {
  console.error("Initial database connection error:", err.message || err);
});
const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
  });
}

module.exports = app;
