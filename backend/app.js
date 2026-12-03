const express = require("express");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");
const profileRoutes = require("./routes/profileRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const preferenceRoutes = require("./routes/preferenceRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const inquiryRoutes = require("./routes/inquiryRoutes");
const siteVisitRoutes = require("./routes/siteVisitRoutes");
const offerRoutes = require("./routes/offerRoutes");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const multer = require("multer");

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
app.use("/favorites", favoriteRoutes);
app.use("/inquiries", inquiryRoutes);
app.use("/site-visits", siteVisitRoutes);
app.use("/offers", offerRoutes);

app.use((req, res)=>{
    res.status(404).json({
        msg:"Api not found"
    })
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Each image must be smaller than 5 MB."
          : err.code === "LIMIT_FILE_COUNT"
          ? "You can upload a maximum of 10 images at once."
          : err.message,
    });
  }

  if (err) {
    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || "Request failed.",
    });
  }

  next();
});

module.exports = app;