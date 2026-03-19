const jwt = require("jsonwebtoken");
const { JWT_Secret } = require("./config");

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({ error: "Unauthorized: No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_Secret); // Fix typo: JWT_Secter -> JWT_Secret
    req.userid = decoded.userid;
    next();
  } catch (err) {
    return res.status(403).json({ error: "Unauthorized: Invalid token" });
  }
}

module.exports = { authMiddleware };