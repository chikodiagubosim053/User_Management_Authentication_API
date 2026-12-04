const jwt = require('jsonwebtoken');
const userModel = require('../models/userModels.js');

exports.auth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access denied. No token provided'
            });
        }

        const token = authHeader.split(' ')[1];
        if (!token) {
            return res.status(401).json({
                message: "Authentication Failed: Missing token"
            });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find the user using the ID inside the token
        const user = await userModel.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                message: 'User not found. Please login again'
            });
        }

        // Check if the token has been invalidated
        if (user.tokenVersion !== decoded.tokenVersion) {
            return res.status(401).json({
                message: 'Invalid or expired token. Please login again'
            });
        }

        // Attach the user to the request
        req.user = user;
        req.userId = user._id;

        next();

    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        });

    }

};