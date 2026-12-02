const express = require("express");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const preferenceRoutes = require("./routes/preferenceRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const app = express();
app.set("etag", false);
app.use(helmet());
app.use(cors({origin: process.env.CLIENT_URL,credentials: true}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(cookieParser());

app.use("/admin", adminRoutes);
app.use("/auth", authRoutes);
app.use("/profile", profileRoutes);
app.use("/properties", propertyRoutes);
app.use("/preferences", preferenceRoutes);
app.use("/notifications", notificationRoutes);

app.use((req, res)=>{
    res.status(404).json({
        msg:"Api not found"
    })
});

module.exports = app;