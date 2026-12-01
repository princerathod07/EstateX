const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer "))
      token = req.headers.authorization.split(" ")[1];

    if (!token)
      return res.status(401).json({message: "Not authorized. Please login first."});

    const decoded = jwt.verify(token,process.env.JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({message: "Invalid or expired token"});
  }
};


const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user)
      return res.status(401).json({message: "Please authenticate first"});

    if (!allowedRoles.includes(req.user.role))
      return res.status(403).json({message: "You do not have permission to access this resource"});

    next();
  };
};


module.exports = { protect, authorizeRoles};