const getAdminDashboard  = async (req, res)=>{
    return res.status(200).json({message: "Welcome to the EstateX Admin Dashboard"});
}

module.exports = {getAdminDashboard}