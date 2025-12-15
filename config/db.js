const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createPool({
    connectionLimit: 10, 
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    queueLimit: 0
});

// Check connection
db.getConnection((err, connection) => {
    if (err) {
        console.error(`❌ Database connection failed: ${err.message}`);
    } else {
        console.log("✅ Successfully connected to the database.");
        connection.release();
    }
});

// Handle unexpected MySQL disconnections
db.on("error", (err)=>{
    throw err 
})

module.exports = db;


