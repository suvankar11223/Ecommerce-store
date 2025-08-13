import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
import asyncHandler from "./asyncHandler.js";

const authenticate = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in Authorization header first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7); // Remove 'Bearer ' from the header
  }
  
  // If no token in header, check for JWT in the 'jwt' cookie
  if (!token) {
    token = req.cookies.jwt;
  }

  console.log('Authentication attempt:', {
    hasToken: !!token,
    tokenLength: token ? token.length : 0,
    tokenSource: authHeader && authHeader.startsWith('Bearer ') ? 'Authorization header' : 'Cookie',
    jwtSecret: !!process.env.JWT_SECRET,
    cookies: Object.keys(req.cookies || {}),
    authHeader: authHeader ? 'Present' : 'Not present'
  });

  if (token) {
    try {
      // Check if JWT_SECRET is available
      if (!process.env.JWT_SECRET) {
        console.error('JWT_SECRET is not defined in environment variables');
        res.status(500);
        throw new Error("Server configuration error.");
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log('Token decoded successfully:', { userId: decoded.userId });
      
      req.user = await User.findById(decoded.userId).select("-password");
      
      // Check if user exists
      if (!req.user) {
        console.log('User not found in database:', decoded.userId);
        res.status(401);
        throw new Error("Not authorized, user not found.");
      }
      
      console.log('Authentication successful for user:', req.user._id);
      next();
    } catch (error) {
      console.error('Token verification error:', {
        name: error.name,
        message: error.message,
        tokenPresent: !!token,
        jwtSecretPresent: !!process.env.JWT_SECRET
      });
      
      res.status(401);
      
      // Provide more specific error messages
      if (error.name === 'TokenExpiredError') {
        throw new Error("Not authorized, token expired.");
      } else if (error.name === 'JsonWebTokenError') {
        throw new Error("Not authorized, invalid token.");
      } else if (error.name === 'NotBeforeError') {
        throw new Error("Not authorized, token not active.");
      } else {
        throw new Error("Not authorized, token failed.");
      }
    }
  } else {
    console.log('No token provided in cookies or Authorization header');
    res.status(401);
    throw new Error("Not authorized, no token.");
  }
});

const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).send("Not authorized as an admin.");
  }
};

export { authenticate, authorizeAdmin };
