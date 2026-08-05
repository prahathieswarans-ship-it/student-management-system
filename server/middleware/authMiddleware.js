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
    const jwtToken = token.split(' ')[1];

    try {    
        const decoded = jwt.verify(
            jwtToken, 
            process.env.JWT_SECRET
        );
        req.user = decoded;
        next();
    } catch (error) {
        console.error(error);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    


    

}