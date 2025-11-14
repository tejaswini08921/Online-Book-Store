const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../auth');

/**
 * GET /api/cart
 * Get user's shopping cart
 */
router.get('/', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;

        const cartItems = await db.all(
            `SELECT ci.id, ci.book_id, ci.quantity, b.title, b.author, b.price, b.stock_quantity, b.image_url
             FROM cart_items ci
             JOIN books b ON ci.book_id = b.id
             WHERE ci.user_id = ? ORDER BY ci.added_at DESC`,
            [userId]
        );

        let totalPrice = 0;
        let totalItems = 0;

        cartItems.forEach(item => {
            const subtotal = item.price * item.quantity;
            totalPrice += subtotal;
            totalItems += item.quantity;
        });

        res.json({
            success: true,
            items: cartItems,
            totalPrice: parseFloat(totalPrice.toFixed(2)),
            totalItems,
            itemCount: cartItems.length
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch cart',
            error: error.message
        });
    }
});

/**
 * POST /api/cart
 * Add book to cart
 */
router.post('/', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const { bookId, quantity } = req.body;

        console.log(`[CART] Add to cart request - User: ${userId}, Book: ${bookId}, Qty: ${quantity}`);

        if (!bookId || !quantity || quantity < 1) {
            console.log('[CART] Invalid input - bookId or quantity missing');
            return res.status(400).json({
                success: false,
                message: 'Invalid book ID or quantity'
            });
        }

        // Check if book exists and has stock
        const book = await db.get(
            'SELECT id, price, stock_quantity FROM books WHERE id = ?',
            [parseInt(bookId)]
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        if (book.stock_quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient stock. Available: ${book.stock_quantity}`
            });
        }

        // Check if item already in cart
        const existing = await db.get(
            'SELECT id, quantity FROM cart_items WHERE user_id = ? AND book_id = ?',
            [userId, parseInt(bookId)]
        );

        if (existing) {
            // Update quantity
            const newQuantity = existing.quantity + parseInt(quantity);
            if (newQuantity > book.stock_quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot add ${quantity} items. Only ${book.stock_quantity - existing.quantity} available.`
                });
            }

            await db.run(
                'UPDATE cart_items SET quantity = ? WHERE id = ?',
                [newQuantity, existing.id]
            );

            return res.json({
                success: true,
                message: 'Book quantity updated in cart'
            });
        }

        // Add new item to cart
        await db.run(
            'INSERT INTO cart_items (user_id, book_id, quantity) VALUES (?, ?, ?)',
            [userId, parseInt(bookId), parseInt(quantity)]
        );

        console.log('[CART] Item added successfully - User: ' + userId + ', Book: ' + parseInt(bookId));
        res.status(201).json({
            success: true,
            message: 'Book added to cart'
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add item to cart',
            error: error.message
        });
    }
});

/**
 * PUT /api/cart/:itemId
 * Update cart item quantity
 */
router.put('/:itemId', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const itemId = parseInt(req.params.itemId);
        const { quantity } = req.body;

        if (!quantity || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: 'Invalid quantity'
            });
        }

        // Verify cart item belongs to user
        const cartItem = await db.get(
            'SELECT book_id FROM cart_items WHERE id = ? AND user_id = ?',
            [itemId, userId]
        );

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        // Check stock availability
        const book = await db.get(
            'SELECT stock_quantity FROM books WHERE id = ?',
            [cartItem.book_id]
        );

        if (book.stock_quantity < quantity) {
            return res.status(400).json({
                success: false,
                message: `Insufficient stock. Available: ${book.stock_quantity}`
            });
        }

        await db.run(
            'UPDATE cart_items SET quantity = ? WHERE id = ?',
            [parseInt(quantity), itemId]
        );

        res.json({
            success: true,
            message: 'Cart item updated'
        });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update cart item',
            error: error.message
        });
    }
});

/**
 * DELETE /api/cart/:itemId
 * Remove item from cart
 */
router.delete('/:itemId', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const itemId = parseInt(req.params.itemId);

        // Verify cart item belongs to user
        const cartItem = await db.get(
            'SELECT id FROM cart_items WHERE id = ? AND user_id = ?',
            [itemId, userId]
        );

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: 'Cart item not found'
            });
        }

        await db.run('DELETE FROM cart_items WHERE id = ?', [itemId]);

        res.json({
            success: true,
            message: 'Item removed from cart'
        });
    } catch (error) {
        console.error('Remove from cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove item from cart',
            error: error.message
        });
    }
});

/**
 * DELETE /api/cart
 * Clear entire cart
 */
router.delete('/', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;

        await db.run('DELETE FROM cart_items WHERE user_id = ?', [userId]);

        res.json({
            success: true,
            message: 'Cart cleared'
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clear cart',
            error: error.message
        });
    }
});

module.exports = router;
