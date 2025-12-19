const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController.js");
const authMiddleWare = require("../middleware/authMiddleware.js");

router.post("/signup", adminController.signupAdmin);
router.post("/login", adminController.loginAdmin);
router.post("/logout", adminController.logoutAdmin);
router.post("/change-password", authMiddleWare, adminController.changePassword);

module.exports = router;
