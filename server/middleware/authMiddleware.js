import jwt from 'jsonwebtoken';

export const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.'
        });
    }
 
    if (!token.startsWith("Bearer ")) {
    return res.status(401).json({
        success: false,
        message: "Invalid authorization format"
    });
}
    const jwtToken = token.slice("Bearer ".length).trim();
    if (!jwtToken) {
        return res.status(401).json({
            success: false,
            message: "Invalid authorization format"
        });
    }

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }
        const decoded = jwt.verify(
            jwtToken, 
            process.env.JWT_SECRET
        );
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    


    

}