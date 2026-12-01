const User = require("../models/User");
const bcrypt = require("bcrypt");

const createUser = async(req, res)=>{
    try{
        const {name, email, password} = req.body;
        if (!name || !email || !password)
            return res.status(400).json({message: "Name, email and password are required"});
        
        const existingUser = await User.findOne({email: email.toLowerCase().trim()});
        if (existingUser) 
            return res.status(409).json({message: "Email already registered"});

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name, email, password:hashedPassword, role:"USER"
        });
        res.status(201).json({message: "User created successfully"});
    }catch(error){
        res.status(500).json({message: error.message});
    }
}

const getAllUsers = async (req, res)=>{
    try{
        const users = await User.find().select("name email role phone isActive createdAt");
        res.status(200).json({
            count: users.length,
            data: users
        });
    }catch(error){
        res.status(500).json({message: error.message});
    }
}

module.exports = {
    createUser,
    getAllUsers
}