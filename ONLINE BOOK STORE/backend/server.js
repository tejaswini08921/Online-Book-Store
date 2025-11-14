const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const Database = require('./database');

const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const paymentRoutes = require('./routes/payment');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Global error handler middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payment', paymentRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running' });
});

// Initialize database and start server
const db = new Database();

async function startServer() {
    try {
        await db.initialize();
        
        // Make database available to routes
        app.locals.db = db;
        
        app.listen(PORT, () => {
            console.log(`\n✓ Server running on http://localhost:${PORT}`);
            console.log(`✓ API Base URL: http://localhost:${PORT}/api`);
            console.log(`\n Available endpoints:`);
            console.log(`  - POST   /api/auth/register`);
            console.log(`  - POST   /api/auth/login`);
            console.log(`  - GET    /api/books`);
            console.log(`  - GET    /api/books/search`);
            console.log(`  - POST   /api/books (admin)`);
            console.log(`  - PUT    /api/books/:id (admin)`);
            console.log(`  - GET    /api/cart`);
            console.log(`  - POST   /api/cart`);
            console.log(`  - DELETE /api/cart/:itemId`);
            console.log(`  - POST   /api/orders`);
            console.log(`  - GET    /api/orders`);
            console.log(`  - POST   /api/payment/process`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\nShutting down gracefully...');
    await db.close();
    process.exit(0);
});

startServer();

module.exports = app;
