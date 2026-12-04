const jwt = require("jsonwebtoken");
const User = require("../models/user");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        message: "Not authorized. Please login first.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Reject pre-OTP challenge tokens or any non-access JWT
    if (decoded.purpose && decoded.purpose !== "ACCESS") {
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }

    const user = await User.findById(decoded.id).select(
      "_id role isActive isEmailVerified"
    );

    if (
      !user ||
      !user.isActive ||
      (user.role !== "ADMIN" && user.isEmailVerified === false)
    ) {
      return res.status(401).json({
        message: "Your account is unavailable. Please contact the administrator.",
      });
    }

    // Use the current database role, not an outdated JWT role.
    req.user = {
      id: user._id.toString(),
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Please authenticate first",
    });
  }

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: "You do not have permission to access this resource",
    });
  }

  next();
};

module.exports = {
  protect,
  authorizeRoles,
};