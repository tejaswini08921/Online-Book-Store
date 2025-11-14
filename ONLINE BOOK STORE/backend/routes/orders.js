const express = require('express');
const router = express.Router();
const { authMiddleware, sanitizeInput } = require('../auth');
const { v4: uuidv4 } = require('uuid');

/**
 * POST /api/orders
 * Create new order from cart
 */
router.post('/', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const { shippingAddress, shippingCity, shippingPostalCode, shippingCountry, paymentMethod } = req.body;

        // Validation
        if (!shippingAddress || !shippingCity || !shippingPostalCode || !shippingCountry) {
            return res.status(400).json({
                success: false,
                message: 'Shipping address is incomplete'
            });
        }

        // Get cart items
        const cartItems = await db.all(
            `SELECT ci.book_id, ci.quantity, b.price, b.stock_quantity 
             FROM cart_items ci
             JOIN books b ON ci.book_id = b.id
             WHERE ci.user_id = ?`,
            [userId]
        );

        if (cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart is empty'
            });
        }

        // Verify stock availability for all items
        for (const item of cartItems) {
            if (item.stock_quantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for book ID ${item.book_id}`
                });
            }
        }

        // Calculate total
        let totalAmount = 0;
        cartItems.forEach(item => {
            totalAmount += item.price * item.quantity;
        });

        // Generate order number
        const orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);

        // Create order
        const orderResult = await db.run(
            `INSERT INTO orders (order_number, user_id, total_amount, shipping_address, shipping_city, shipping_postal_code, shipping_country, payment_method)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                orderNumber,
                userId,
                parseFloat(totalAmount.toFixed(2)),
                sanitizeInput(shippingAddress),
                sanitizeInput(shippingCity),
                sanitizeInput(shippingPostalCode),
                sanitizeInput(shippingCountry),
                sanitizeInput(paymentMethod) || 'card'
            ]
        );

        const orderId = orderResult.id;

        // Add order items and update stock
        for (const item of cartItems) {
            const subtotal = item.price * item.quantity;
            await db.run(
                `INSERT INTO order_items (order_id, book_id, quantity, unit_price, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [orderId, item.book_id, item.quantity, item.price, parseFloat(subtotal.toFixed(2))]
            );

            // Decrease stock
            await db.run(
                'UPDATE books SET stock_quantity = stock_quantity - ? WHERE id = ?',
                [item.quantity, item.book_id]
            );
        }

        // Clear cart
        await db.run('DELETE FROM cart_items WHERE user_id = ?', [userId]);

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            order: {
                id: orderId,
                orderNumber,
                totalAmount: totalAmount.toFixed(2),
                itemCount: cartItems.length
            }
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create order',
            error: error.message
        });
    }
});

/**
 * GET /api/orders
 * Get user's orders
 */
router.get('/', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const offset = (page - 1) * limit;

        const orders = await db.all(
            `SELECT id, order_number, total_amount, order_status, payment_status, payment_method, created_at
             FROM orders
             WHERE user_id = ?
             ORDER BY created_at DESC
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        const countResult = await db.get('SELECT COUNT(*) as count FROM orders WHERE user_id = ?', [userId]);
        const total = countResult.count;
        const totalPages = Math.ceil(total / limit);

        res.json({
            success: true,
            orders,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch orders',
            error: error.message
        });
    }
});

/**
 * GET /api/orders/:orderId
 * Get order details
 */
router.get('/:orderId', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const orderId = parseInt(req.params.orderId);

        const order = await db.get(
            `SELECT id, order_number, total_amount, order_status, payment_status, payment_method, 
                    shipping_address, shipping_city, shipping_postal_code, shipping_country, created_at
             FROM orders
             WHERE id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const items = await db.all(
            `SELECT oi.id, oi.book_id, oi.quantity, oi.unit_price, oi.subtotal, b.title, b.author, b.isbn
             FROM order_items oi
             JOIN books b ON oi.book_id = b.id
             WHERE oi.order_id = ?`,
            [orderId]
        );

        res.json({
            success: true,
            order: {
                ...order,
                items
            }
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch order',
            error: error.message
        });
    }
});

/**
 * PUT /api/orders/:orderId
 * Update order status (for testing/admin purposes)
 */
router.put('/:orderId', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const orderId = parseInt(req.params.orderId);
        const { orderStatus, paymentStatus } = req.body;

        // Verify order belongs to user or user is admin
        const order = await db.get(
            'SELECT id FROM orders WHERE id = ? AND (user_id = ? OR ? = ?)',
            [orderId, userId, req.user.user_role, 'admin']
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const updates = [];
        const params = [];

        if (orderStatus) {
            updates.push('order_status = ?');
            params.push(sanitizeInput(orderStatus));
        }

        if (paymentStatus) {
            updates.push('payment_status = ?');
            params.push(sanitizeInput(paymentStatus));
        }

        if (updates.length > 0) {
            updates.push('updated_at = CURRENT_TIMESTAMP');
            const sql = `UPDATE orders SET ${updates.join(', ')} WHERE id = ?`;
            params.push(orderId);

            await db.run(sql, params);
        }

        res.json({
            success: true,
            message: 'Order updated successfully'
        });
    } catch (error) {
        console.error('Update order error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update order',
            error: error.message
        });
    }
});

module.exports = router;
