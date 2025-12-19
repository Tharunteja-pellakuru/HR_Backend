const db = require("../config/db.js");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken");
const { errorhandling } = require("../utils/errorHandler.js");

exports.signupAdmin = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return next(errorhandling(400, "All fields (name, email, password) are required."));
        }

        // Check if email already exists
        db.query("SELECT * FROM admin_users WHERE email = ?", [email], async (err, result) => {
            if (err) {
                return next(errorhandling(500, "Database query failed during duplicate check."));
            }

            if (result.length > 0) {
                return next(errorhandling(400, "Admin with this email already exists."));
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);
            const uuid = uuidv4();
            const adminRole = role || 'hr'; // Default to 'hr' if not provided

            const query = `
                INSERT INTO admin_users (uuid, name, email, password, role)
                VALUES (?, ?, ?, ?, ?)
            `;

            db.query(query, [uuid, name, email, hashedPassword, adminRole], (err, result) => {
                if (err) {
                    return next(errorhandling(500, `Failed to create admin: ${err.message}`));
                }

                res.status(201).json({
                    success: true,
                    message: "Admin created successfully.",
                    adminId: result.insertId,
                    uuid: uuid
                });
            });
        });

    } catch (error) {
        next(errorhandling(500, `Server Error: ${error.message}`));
    }
};

exports.loginAdmin = (req, res, next) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return next(errorhandling(400, "All fields are required."));
    }

    db.query("SELECT * FROM admin_users WHERE email = ?", [email], async (err, result) => {
        if (err) {
            return next(errorhandling(500, "Database query failed"));
        }

        if (result.length === 0) {
            return next(errorhandling(400, "Email not found."));
        }

        const admin = result[0];
        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
            return next(errorhandling(400, "Incorrect password."));
        }

        const token = jwt.sign(
            { id: admin.id, email: admin.email, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: "6h" }
        );

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 6 * 60 * 60 * 1000 // 6 hours
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });
    });
};

exports.logoutAdmin = (req, res, next) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production"
    });
    res.status(200).json({ success: true, message: "Logged out successfully" });
};

exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const adminId = req.user.id;

        if (!currentPassword || !newPassword) {
            return next(errorhandling(400, "Current and new passwords are required."));
        }

        db.query("SELECT password FROM admin_users WHERE id = ?", [adminId], async (err, result) => {
            if (err) {
                return next(errorhandling(500, "Database query failed."));
            }

            if (result.length === 0) {
                return next(errorhandling(404, "Admin not found."));
            }

            const admin = result[0];
            const isMatch = await bcrypt.compare(currentPassword, admin.password);

            if (!isMatch) {
                return next(errorhandling(400, "Incorrect current password."));
            }

            const hashedNewPassword = await bcrypt.hash(newPassword, 10);

            db.query("UPDATE admin_users SET password = ? WHERE id = ?", [hashedNewPassword, adminId], (err, updateResult) => {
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
