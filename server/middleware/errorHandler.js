export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = statusCode >= 500 ? "Internal Server Error" : err.message;

    if (err.code === 11000) {
        statusCode = 409;
        message = "A record with that value already exists";
    } else if (err.name === "ValidationError" || err.name === "CastError" || err.type === "entity.parse.failed") {
        statusCode = 400;
        message = err.type === "entity.parse.failed" ? "Invalid JSON request body" : err.message;
    }

    if (statusCode >= 500) {
        console.error(err);
    }

    res.status(statusCode).json({
        success: false,
        message: message || "Internal Server Error"
    });
};