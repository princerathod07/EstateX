require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);


const http = require("http");
const connectDB = require("./config/db");
const app = require("./app");
const { initializeSocket } = require("./config/socket");

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

initializeSocket(server);

connectDB()
  .then(() => {
    server.listen(PORT, (error) => {
      if (error) {
        console.log("Error to start Server!");
      } else {
        console.log(`Server started at port : ${PORT}`);
      }
    });
  })
  .catch((error) => {
    console.log("MongoDB connection failed:", error.message);
    process.exit(1);
  });
