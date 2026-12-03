const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const generateToken = (user) => {
  return jwt.sign({
      id: user._id,
      role: user.role
    },process.env.JWT_SECRET,{
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    });
};


const registerUser = async (req, res) => {
  try {
    const {name, email, password, phone, profilePicture} = req.body;

    if (!name || !email || !password)
      return res.status(400).json({message: "Name, email and password are required"});
    if (password.length < 8)
      return res.status(400).json({message: "Password must be at least 8 characters long"});

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({email: normalizedEmail});
    if (existingUser) 
      return res.status(409).json({message: "Email already registered"});

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({name, email: normalizedEmail, password: hashedPassword, phone: phone || null, profilePicture: profilePicture || null, role: "USER", isActive: true});

    const token = generateToken(user);

    return res.status(201).json({
      message: "Registration successful",
      token,
      data: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({message: "Email already registered"});

    return res.status(500).json({message: "Registration failed"});
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
        const normalizedEmail = email.toLowerCase().trim();
    if (!email || !password)
      return res.status(400).json({message: "Email and password are required"});
    const user = await User.findOne({email: normalizedEmail}).select("+password");
    if (!user)
      return res.status(401).json({message: "Invalid email or password"});
    if (!user.isActive)
      return res.status(403).json({message: "Your account is inactive"});

    const isPasswordCorrect = await bcrypt.compare(password,user.password);
    if (!isPasswordCorrect) 
        return res.status(401).json({message: "Invalid email or password"});

    const token = generateToken(user);
    return res.status(200).json({message: "Login successful",token, data: {
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  },});
  } catch (error) {
    return res.status(500).json({message: "Login failed"});
  }
};


const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user)
      return res.status(404).json({message: "User not found"});

    return res.status(200).json({message: "Profile fetched successfully",data: user,});
  } catch (error) {
    return res.status(500).json({message: "Failed to fetch profile"});
  }
};

const logoutUser = async (req, res) => {
  return res.status(200).json({message: "Logout successful."});
};

module.exports = {
  registerUser,
  loginUser,
  getMyProfile,
  logoutUser
};