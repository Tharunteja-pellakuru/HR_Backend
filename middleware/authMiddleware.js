const jwt = require("jsonwebtoken");
const { errorhandling } = require("../utils/errorHandler");

const authMiddleWare = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : req.cookies.token;

    if (!token) {
        return next(errorhandling(401, "Unauthorized. No token provided."));
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            if (err.name === "TokenExpiredError") {
                return res.status(401).json({ message: "Session Expired, Please Login Again" });
              }
            return next(errorhandling(403, "Invalid Token"));
        }

        req.user = decoded;
        next();
    });
};

module.exports = authMiddleWare;



