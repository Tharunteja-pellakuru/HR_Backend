const db = require("./config/db");

const createTableQuery = `
CREATE TABLE IF NOT EXISTS dummy_employee_table (
    id INT AUTO_INCREMENT PRIMARY KEY,
    emp_email VARCHAR(255) NOT NULL,
    emp_password VARCHAR(255) NOT NULL,
    emp_name VARCHAR(255) NOT NULL,
    emp_code VARCHAR(50) NOT NULL
)`;

const insertUserQuery = `
INSERT INTO dummy_employee_table (emp_email, emp_password, emp_name, emp_code)
SELECT * FROM (SELECT 'test@example.com', '123456', 'Test Employee', 'IMP001') AS tmp
WHERE NOT EXISTS (
    SELECT emp_email FROM dummy_employee_table WHERE emp_email = 'test@example.com'
) LIMIT 1`;

db.query(createTableQuery, (err, result) => {
    if (err) {
        console.error("Error creating table:", err);
        process.exit(1);
    }
    console.log("Dummy table created or already exists.");

    const createLoginTableQuery = `
    CREATE TABLE IF NOT EXISTS dummy_employee_daily_login_table (
        id INT AUTO_INCREMENT PRIMARY KEY,
        emp_id INT NOT NULL,
        emp_login_email VARCHAR(255),
        emp_login_password VARCHAR(255),
        emp_login_datetime DATETIME,
        emp_logout_datetime DATETIME,
        jwt_token TEXT
    )`;

    db.query(createLoginTableQuery, (err, result) => {
        if (err) {
            console.error("Error creating login table:", err);
            process.exit(1);
        }
        console.log("Dummy login table created or already exists.");

        db.query(insertUserQuery, (err, result) => {
            if (err) {
                console.error("Error inserting dummy user:", err);
                process.exit(1);
            }
            console.log("Dummy user ensured.");
            process.exit(0);
        });
    });
});
