const jwt = require("jsonwebtoken");

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "No token provided" });
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secretKey");
    req.userId = decoded.id;
    req.userRole = decoded.role;
    req.username = decoded.username;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.userRole || req.userRole !== role) {
      return res.status(403).json({ message: `Access denied. Only ${role}s allowed.` });
    }
    next();
  };
}

function requireAnyRole(roles = []) {
  return (req, res, next) => {
    if (!roles.includes(req.userRole)) {
      return res.status(403).json({ message: "Access denied. Role not permitted." });
    }
    next();
  };
}

module.exports = {
  verifyToken,
  requireRole,
  requireAnyRole
};
