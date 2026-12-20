const blackListToken = require("../model/blackList.model");
const userModel = require("../model/user.model");
const registerController = async (req,res)=>{
   try{
     const {username,email,password} = req.body;


    const user = new userModel({
        userName:username,
        email:email,
        password:password
    });
    const token = user.jwtToken();//this is a mongoose method which returns the token
    
     res.cookie("token",token,{
        httpOnly:true,
     })

    await user.save()
    return res.status(201).json({user:{username:user.userName,email:user.email},message:"User registered successfully"});
   }catch(err){
    return res.status(500).json({message:"Internal server error",error:err.message});
   }

}

// login controller
const loginController  = async (req,res)=>{
   try{
      const user = req.user;
      const isMatch = await user.comparePassword(req.body.password);
      if(!isMatch){
         return res.status(400).json({message:"Invalid credentials"});
      }
      const token = user.jwtToken();
      res.cookie("token",token,{
         httpOnly:true,
      })
      return res.status(200).json({user:{username:user.userName,email:user.email},message:"User logged in successfully"});
   }catch(err){
      return res.status(500).json({message:"Internal server error",error:err.message});
   }
}

// logout controller

const logoutController =async (req,res)=>{
   const {token} = req.cookies;
   if(!token){
      return res.status(400).json({message:"User is not logged in"});
   }
   if(token){
   await blackListToken.create({token:token});
   }
   res.clearCookie("token");
   return res.status(200).json({message:"User logged out successfully"});
}


// profile controller
const profileController = async (req,res)=>{
   const decoded = req.user;
   const user = await userModel.findById(decoded.id);
   if(!user){
      return res.status(404).json({message:"User not found"});
   }
   return res.status(200).json({user:{username:user.userName,email:user.email},message:"User profile fetched successfully"});
}
module.exports = {registerController,loginController,logoutController,profileController};