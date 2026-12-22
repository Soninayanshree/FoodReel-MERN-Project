class ApiError extends Error {
    constructor(statusCode, message, details = null, errorCode = null) {
        super(message);//custom message 

        this.statusCode = statusCode;//set http status code for the error
        this.details = details;
        this.errorCode = errorCode;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = ApiError;
