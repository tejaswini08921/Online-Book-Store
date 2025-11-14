const express = require('express');
const router = express.Router();
const { 
    hashPassword, 
    comparePassword, 
    generateToken,
    isValidEmail,
    isValidUsername,
    isValidPassword,
    sanitizeInput,
    authMiddleware 
} = require('../auth');

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { username, email, password, confirmPassword, fullName } = req.body;

        // Validation
        if (!username || !email || !password || !confirmPassword || !fullName) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (!isValidUsername(username)) {
            return res.status(400).json({
                success: false,
                message: 'Username must be 3-20 characters and contain only letters, numbers, _ or -'
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        // Check if user already exists
        const existingUser = await db.get(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [sanitizeInput(username), sanitizeInput(email)]
        );

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Username or email already exists'
            });
        }

        // Hash password
        const passwordHash = await hashPassword(password);

        // Insert user
        const result = await db.run(
            `INSERT INTO users (username, email, password_hash, full_name, user_role) 
             VALUES (?, ?, ?, ?, ?)`,
            [sanitizeInput(username), sanitizeInput(email), passwordHash, sanitizeInput(fullName), 'customer']
        );

        const user = {
            id: result.id,
            username,
            email,
            user_role: 'customer'
        };

        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: sanitizeInput(fullName),
                user_role: user.user_role
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // Find user
        const user = await db.get(
            'SELECT id, username, email, password_hash, user_role FROM users WHERE username = ?',
            [sanitizeInput(username)]
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Generate token
        const token = generateToken(user);

        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                user_role: user.user_role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
});

/**
 * GET /api/auth/profile
 * Get current user profile (requires authentication)
 */
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;

        const user = await db.get(
            `SELECT id, username, email, full_name, phone, address, city, 
                    postal_code, country, user_role, created_at FROM users WHERE id = ?`,
            [userId]
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch profile',
            error: error.message
        });
    }
});

/**
 * PUT /api/auth/profile
 * Update user profile (requires authentication)
 */
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const { fullName, phone, address, city, postalCode, country } = req.body;

        await db.run(
            `UPDATE users SET full_name = ?, phone = ?, address = ?, city = ?, 
                    postal_code = ?, country = ?, updated_at = CURRENT_TIMESTAMP 
             WHERE id = ?`,
            [
                sanitizeInput(fullName || ''),
                sanitizeInput(phone || ''),
                sanitizeInput(address || ''),
                sanitizeInput(city || ''),
                sanitizeInput(postalCode || ''),
                sanitizeInput(country || ''),
                userId
            ]
        );

        res.json({
            success: true,
            message: 'Profile updated successfully'
        });
    } catch (error) {
        console.error('Profile update error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
});

/**
 * POST /api/auth/logout
 * Logout user (client-side token removal)
 */
router.post('/logout', authMiddleware, (req, res) => {
    res.json({
        success: true,
        message: 'Logout successful. Please remove the token from client storage.'
    });
});

module.exports = router;
