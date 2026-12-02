const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { AppError } = require("./errorHandler");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new AppError("JWT_SECRET is not configured on the server", 500);
  }
  return secret;
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return next(new AppError("Authentication required. Provide a Bearer token.", 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError("Authentication token is missing.", 401));
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new AppError("User belonging to this token no longer exists.", 401));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return next(new AppError("Authentication required.", 401));
  }
  if (req.user.role !== "admin") {
    return next(new AppError("Admin access required.", 403));
  }
  return next();
}

module.exports = {
  getJwtSecret,
  requireAuth,
  requireAdmin,
};
