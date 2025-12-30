// Import jsonwebtoken to verify JWT tokens
const jwt = require("jsonwebtoken");

/**
 * ======================================
 * Authentication & Authorization Middleware
 * ======================================
 * This middleware:
 * 1️⃣ Verifies JWT token
 * 2️⃣ Checks user role (if required)
 * 3️⃣ Attaches user info to req.user
 */
exports.auth = (roles = []) => {
  // roles = [] → allowed roles (example: ['recruiter'])

  return (req, res, next) => {
    // 1️⃣ Get Authorization header
    const authHeader = req.headers.authorization;

    // 2️⃣ Check if token exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authorization token missing",
      });
    }

    // 3️⃣ Extract token from "Bearer <token>"
    const token = authHeader.split(" ")[1];

    try {
      // 4️⃣ Verify token using secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      /**
       * decoded contains:
       * {
       *   id: userId,
       *   role: 'recruiter' | 'jobseeker',
       *   iat,
       *   exp
       * }
       */

      // 5️⃣ Role-based authorization check
      if (roles.length && !roles.includes(decoded.role)) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      // 6️⃣ Attach user info to request object
      req.user = {
        id: decoded.id,
        role: decoded.role,
      };

      // 7️⃣ Allow request to continue
      next();
    } catch (error) {
      // 8️⃣ Token invalid or expired
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }
  };
};
