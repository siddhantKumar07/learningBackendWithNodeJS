const jwt = require("jsonwebtoken");
const userModel = require("../model/user");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "siddhantRandomSecretKey";

const userAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const headerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : null;

    const token =
      req.cookies?.token || headerToken || req.headers["x-access-token"];

    if (!token) {
      return res.status(401).json({ message: "unauthorized access" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (!decoded?.id) {
      return res.status(401).json({ message: "unauthorized access" });
    }

    const user = await userModel.findById(decoded.id);

    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: "unauthorized access" });
  }
};

const signupAuth=async (req, res, next) => {
  try {
    const data = req.body;
    const existingUser = await userModel.findOne({ emailId: data.emailId });
    if (existingUser) {
     return res.status(400).json({
        message: "user with this email already exist",
      });
    } else {
      next();
    }
  } catch (error) {
   return  res.status(500).json({
      message: error.message,
    });
  }
}

module.exports = { userAuth ,signupAuth };