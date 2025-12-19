const express = require("express")
const router = express.Router();
const usercontroller = require("../controllers/userController.js")
const authMiddleWare = require("../middleware/authMiddleware.js");


router.get("/employees" , usercontroller.getAllemployees)
router.post("/employee_login" , usercontroller.loginemployee);
router.post("/employee_logout" ,authMiddleWare ,  usercontroller.logoutemployee);
router.get("/getemployee/:id" , authMiddleWare , usercontroller.getEmployeeById);
router.post("/change-password", authMiddleWare, usercontroller.changePassword);

module.exports = router 