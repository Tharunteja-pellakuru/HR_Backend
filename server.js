const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser"); 
const db = require("./config/db.js");
const userRoutes = require("./routes/userRoutes.js");
const adminRoutes = require("./routes/adminRoutes.js");
const { middlewareErrorhandling } = require("./utils/errorHandler.js"); 


const secretFilePath = path.join(__dirname, "jwt_secret_key.txt");

if (!fs.existsSync(secretFilePath)) {
    const newSecret = crypto.randomBytes(64).toString("hex");
    fs.writeFileSync(secretFilePath, newSecret);
}
const JWT_SECRET = fs.readFileSync(secretFilePath, "utf-8");

dotenv.config();
process.env.JWT_SECRET = JWT_SECRET; 

const app = express();

//  Middleware
app.use(express.json()); 
// app.use(cors({ origin: "http://localhost:3000", credentials: true })); // Allow Frontend to Access API
app.use(cors());
app.use(cookieParser()); 
//  Global Error Handling Middleware
app.use(middlewareErrorhandling);

//  API Routes
app.use("/api", userRoutes);
app.use("/api/admin", adminRoutes);



//  Start Server
const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
