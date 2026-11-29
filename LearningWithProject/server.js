const app = require("./src/app")
const connectDB = require("./src/config/db");
const http = require("http");
const { intializeSocket } = require("./src/utils/socket");
const server = http.createServer(app);

intializeSocket(server);

try {
    connectDB();
} catch (error) {
    console.error("Error connecting to database:", error);
}
const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`server is running on port ${PORT}`);
  });
}

module.exports = app;
