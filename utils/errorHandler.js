const { json } = require("body-parser");


 
 const errorhandling = (statusCode , message) => {
    const error  = new Error(message);
    error.statusCode = statusCode;
    return error;
 }

 const middlewareErrorhandling = (err , req , res , next) => {
    const statusCode = err.statusCode || 500 ;
    const message = err.message || "Internal Server Error";

    res.status(statusCode).json({
        success : false , 
        error: message,
    })
 }

 module.exports = { errorhandling, middlewareErrorhandling };
