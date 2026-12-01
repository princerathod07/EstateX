const express = require("express");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const app = express();
app.use(helmet());
app.use(cors({origin: process.env.CLIENT_URL,credentials: true}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());

app.use("/users", userRoutes);
app.use("/admin", adminRoutes);
app.use("/auth", authRoutes);
app.use("/profile", profileRoutes);
app.use("/properties", propertyRoutes);

app.use((req, res)=>{
    res.status(404).json({
        msg:"Api not found"
    })
});

module.exports = app;