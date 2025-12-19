const db = require("../config/db.js");
const bcrypt = require("bcryptjs"); 
const jwt = require("jsonwebtoken");
const { errorhandling } = require("../utils/errorHandler.js");

// Get All Employees
exports.getAllemployees = (req, res, next) => {
    db.query("SELECT * FROM parivartan_employee_table", (err, result) => {
        if (err) {
            return next(errorhandling(500, "Database Query Failed"));
        }
        res.status(200).json(result);
    });
};

exports.loginemployee = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return next(errorhandling(400, "All fields are required."));
    }

    // Step 1: Fetch Employee Details
    db.query("SELECT * FROM dummy_employee_table WHERE emp_email = ?", [email], async (err, results) => {
        if (err) {
            return next(errorhandling(500, `Database Query Failed: ${err}`));
        }
        if (results.length === 0) {
            return next(errorhandling(400, "Invalid credentials."));
        }

        const employee = results[0];
        if (!employee.emp_password) {   
            return next(errorhandling(500, "Password field is missing in DB."));
        }
        if (password !== employee.emp_password) {
            return next(errorhandling(400, "Invalid credentials."));
        }

        // Step 2: Check if an active session exists
        db.query(
            "SELECT * FROM dummy_employee_daily_login_table WHERE emp_id = ? ORDER BY emp_login_datetime DESC LIMIT 1",
            [employee.id],
            (err, sessionResults) => {
                if (err) {
                    return next(errorhandling(500, `Database Query Failed for active session check: ${err}`));
                }

                const lastSession = sessionResults[0]; // Get the last login session

                // Step 3: Check if session expired
                let sessionExpired = true; // Default to expired if no previous session exists
                if (lastSession) {
                    const lastLoginTime = new Date(lastSession.emp_login_datetime);
                    const sixHoursAgo = new Date();
                    sixHoursAgo.setHours(sixHoursAgo.getHours() - 6);

                    sessionExpired = lastLoginTime < sixHoursAgo; // Expired if login was 6+ hours ago
                }

                if (!sessionExpired && !lastSession.emp_logout_datetime) {
                    return res.status(200).json({
                        message: "Already logged in. Use the active session.",
                        emp_id: employee.id,
                        token: lastSession.jwt_token, // Return existing session token
                        emp_details: {
                            id: employee.id,
                            empName: employee.emp_name,
                            empCode: employee.emp_code
                        }
                    });
                }

                // Step 4: Create a New Login Entry if session expired
                const loginDatetime = new Date();
                const token = jwt.sign(
                    { id: employee.id, email: employee.emp_email },
                    process.env.JWT_SECRET,
                    { expiresIn: "6h" }
                );

                db.query(
                    "INSERT INTO dummy_employee_daily_login_table (emp_id, emp_login_email, emp_login_password, emp_login_datetime, jwt_token) VALUES (?, ?, ?, ?, ?)",
                    [employee.id, email, employee.emp_password, loginDatetime, token],
                    (err, insertResult) => {
                        if (err) {
                            return next(errorhandling(500, `Failed to store login record: ${err}`));
                        }

                        res.cookie("token", token, {
                            httpOnly: true,
                            secure: process.env.NODE_ENV === "production",
                            maxAge: 6 * 60 * 60 * 1000, // 6 hours
                        });

                        res.status(200).json({
                            message: "New login entry created!",
                            emp_id: employee.id,
                            token,
                            emp_details: {
                                id: employee.id,
                                empName: employee.emp_name,
                                empCode: employee.emp_code
                            }
                        });
                    }
                );
            }
        );
    });
};

//logout Employee
exports.logoutemployee  = (req , res , next) => {
    const logoutDataTime  = new Date();

    const employeeId = req.user?.id

    if(!employeeId){
        return next(errorhandling (401 , "Unauthorized. Please log in again."))
    }

    db.query(
        "UPDATE dummy_employee_daily_login_table SET emp_logout_datetime = ? where emp_id = ? AND emp_logout_datetime IS NULL",
        [logoutDataTime  , employeeId],
        (err  , result) => {
            if(err){
                return next(errorhandling(500 , "Failed to Update the logout time"))
            }
            res.status(200).json({ success: true, message: "Timeout updated successfully!" });
        }
    )

}

//get Employee by there emp_id 
exports.getEmployeeById = (req, res , next) => {
    const empId =req.params.id ;
    db.query("SELECT *  FROM parivartan_employee_table WHERE id =?" , [empId] , (err , result) =>{
        if(err){
            return next(errorhandling(500, "Database Query Failed"));
        }
        if (result.length === 0){
            return next(errorhandling(404 , "Employee not found"));
        }
        res.status(200).json(result[0])
    })
}// Change Password
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const employeeId = req.user.id;

        if (!currentPassword || !newPassword) {
            return next(errorhandling(400, "Current and new passwords are required."));
        }

        db.query("SELECT emp_password FROM dummy_employee_table WHERE id = ?", [employeeId], async (err, result) => {
            if (err) {
                return next(errorhandling(500, "Database query failed."));
            }

            if (result.length === 0) {
                return next(errorhandling(404, "Employee not found."));
            }

            const employee = result[0];
            
            // Note: Employee passwords are currently plain text
            if (currentPassword !== employee.emp_password) {
                return next(errorhandling(400, "Incorrect current password."));
            }

            db.query("UPDATE dummy_employee_table SET emp_password = ? WHERE id = ?", [newPassword, employeeId], (err, updateResult) => {
                if (err) {
                    return next(errorhandling(500, "Failed to update password."));
                }

                res.status(200).json({
                    success: true,
                    message: "Password updated successfully."
                });
            });
        });

    } catch (error) {
        next(errorhandling(500, `Server Error: ${error.message}`));
    }
};
