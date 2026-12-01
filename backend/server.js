const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");
const PORT = process.env.PORT || 5000;


connectDB()
    .then(() => {
        app.listen(PORT, (error)=>{
            if(error) console.log(`Error to start Server!`);
            else console.log(`Server started at port : ${PORT}`)
        });
    })
    .catch((error) => {
        console.log("MongoDB connection failed:", error.message);
        process.exit(1);
    });