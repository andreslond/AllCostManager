const { verifyJWT } = require("../config/auth");

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing Authorization header" });
    }

    const token = authHeader.split(" ")[1];

    const payload = await verifyJWT(token);

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      claims: payload,
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = { requireAuth };