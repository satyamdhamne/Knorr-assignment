const jwt = require("jsonwebtoken");
const config = require("../config");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  console.log(`🔐 Auth header: ${authHeader}`);

  // Token format: "Bearer <token>"
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) {
    console.log(`❌ No token found`);
    return res.status(401).json({ message: "Access denied, token missing" });
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    console.log(`✅ Token decoded successfully:`, decoded);
    req.user = decoded; // attach user info (id, role) to request
    next();
  } catch (err) {
    console.log(`❌ Token verification failed:`, err.message);
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;
