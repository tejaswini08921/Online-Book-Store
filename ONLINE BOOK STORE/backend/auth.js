const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRATION = '24h';
const SALT_ROUNDS = 10;

/**
 * Hash password using bcryptjs
 */
async function hashPassword(password) {
    try {
        const salt = await bcrypt.genSalt(SALT_ROUNDS);
        return await bcrypt.hash(password, salt);
    } catch (error) {
        throw new Error('Error hashing password: ' + error.message);
    }
}

/**
 * Compare password with hash
 */
async function comparePassword(password, hash) {
    try {
        return await bcrypt.compare(password, hash);
    } catch (error) {
        throw new Error('Error comparing password: ' + error.message);
    }
}

/**
 * Generate JWT token
 */
function generateToken(user) {
    const payload = {
        id: user.id,
        username: user.username,
        email: user.email,
        user_role: user.user_role
    };
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRATION });
}

/**
 * Verify JWT token
 */
function verifyToken(token) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
}

/**
 * Middleware to verify authentication
 */
function authMiddleware(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                success: false, 
                message: 'No token provided' 
            });
        }

        const token = authHeader.substring(7);
        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: error.message 
        });
    }
}

/**
 * Middleware to verify admin role
 */
function adminMiddleware(req, res, next) {
    if (!req.user || req.user.user_role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: 'Admin access required' 
        });
    }
    next();
}

/**
 * Input validation for email
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Input validation for username
 */
function isValidUsername(username) {
    return username.length >= 3 && username.length <= 20 && /^[a-zA-Z0-9_-]+$/.test(username);
}

/**
 * Input validation for password
 */
function isValidPassword(password) {
    return password.length >= 6;
}

/**
 * Sanitize SQL input (prevent SQL injection)
 */
function sanitizeInput(input) {
    if (typeof input !== 'string') {
        return input;
    }
    // Remove special SQL characters and trim
    return input.trim().replace(/[;'"\\]/g, '');
}

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    verifyToken,
    authMiddleware,
    adminMiddleware,
    isValidEmail,
    isValidUsername,
    isValidPassword,
    sanitizeInput
};
