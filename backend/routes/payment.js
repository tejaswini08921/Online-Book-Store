const express = require('express');
const router = express.Router();
const { authMiddleware, sanitizeInput } = require('../auth');
const { v4: uuidv4 } = require('uuid');

/**
 * Mock Payment Gateway
 * Simulates payment processing with random success/failure
 */
class MockPaymentGateway {
    /**
     * Process payment
     */
    static async processPayment(transactionDetails) {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));

        // Mock success rate - 90% success, 10% failure
        const isSuccess = Math.random() < 0.9;

        if (isSuccess) {
            return {
                success: true,
                transactionId: 'TXN-' + Date.now() + '-' + uuidv4(),
                status: 'completed',
                message: 'Payment processed successfully'
            };
        } else {
            return {
                success: false,
                status: 'failed',
                message: 'Payment declined. Please try again or use a different payment method.'
            };
        }
    }

    /**
     * Validate card details
     */
    static validateCardDetails(cardNumber, expiryMonth, expiryYear, cvv) {
        // Basic validation - in production, use Luhn algorithm
        if (!cardNumber || cardNumber.length < 13 || cardNumber.length > 19) {
            return { valid: false, message: 'Invalid card number' };
        }

        if (!expiryMonth || !expiryYear) {
            return { valid: false, message: 'Invalid expiry date' };
        }

        // Check if card is expired
        const now = new Date();
        const expireDate = new Date(parseInt(expiryYear), parseInt(expiryMonth) - 1);
        if (expireDate < now) {
            return { valid: false, message: 'Card has expired' };
        }

        if (!cvv || cvv.length < 3 || cvv.length > 4) {
            return { valid: false, message: 'Invalid CVV' };
        }

        return { valid: true };
    }
}

/**
 * POST /api/payment/validate
 * Validate payment details
 */
router.post('/validate', authMiddleware, (req, res) => {
    try {
        const { cardNumber, expiryMonth, expiryYear, cvv, amount } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid amount'
            });
        }

        const validation = MockPaymentGateway.validateCardDetails(cardNumber, expiryMonth, expiryYear, cvv);

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: validation.message
            });
        }

        res.json({
            success: true,
            message: 'Payment details validated'
        });
    } catch (error) {
        console.error('Validation error:', error);
        res.status(500).json({
            success: false,
            message: 'Validation failed',
            error: error.message
        });
    }
});

/**
 * POST /api/payment/process
 * Process payment for an order
 */
router.post('/process', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const { orderId, cardNumber, expiryMonth, expiryYear, cvv, cardholderName } = req.body;

        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: 'Order ID is required'
            });
        }

        // Validate card details
        const validation = MockPaymentGateway.validateCardDetails(cardNumber, expiryMonth, expiryYear, cvv);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                message: validation.message
            });
        }

        // Get order
        const order = await db.get(
            'SELECT id, user_id, total_amount FROM orders WHERE id = ? AND user_id = ?',
            [parseInt(orderId), userId]
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if payment already exists
        const existingTransaction = await db.get(
            'SELECT id FROM transactions WHERE order_id = ? AND status = ?',
            [parseInt(orderId), 'completed']
        );

        if (existingTransaction) {
            return res.status(400).json({
                success: false,
                message: 'Payment already processed for this order'
            });
        }

        // Process payment
        const paymentResult = await MockPaymentGateway.processPayment({
            amount: order.total_amount,
            cardNumber,
            cardholderName
        });

        // Create transaction record
        const transactionId = paymentResult.transactionId || 'TXN-' + Date.now() + '-' + uuidv4();
        const cardLastFour = cardNumber ? cardNumber.slice(-4) : null;

        const txResult = await db.run(
            `INSERT INTO transactions (transaction_id, order_id, user_id, amount, status, payment_method, card_last_four, completed_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE NULL END)`,
            [
                transactionId,
                parseInt(orderId),
                userId,
                order.total_amount,
                paymentResult.status,
                'card',
                cardLastFour,
                paymentResult.status
            ]
        );

        // Update order payment status
        await db.run(
            'UPDATE orders SET payment_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [paymentResult.success ? 'completed' : 'failed', parseInt(orderId)]
        );

        if (paymentResult.success) {
            // Update order status to completed
            await db.run(
                'UPDATE orders SET order_status = ? WHERE id = ?',
                ['completed', parseInt(orderId)]
            );

            return res.json({
                success: true,
                message: 'Payment processed successfully',
                transaction: {
                    transactionId,
                    orderId,
                    amount: order.total_amount,
                    status: 'completed',
                    cardLastFour
                }
            });
        } else {
            return res.status(400).json({
                success: false,
                message: paymentResult.message || 'Payment failed'
            });
        }
    } catch (error) {
        console.error('Payment processing error:', error);
        res.status(500).json({
            success: false,
            message: 'Payment processing failed',
            error: error.message
        });
    }
});

/**
 * POST /api/payment/simulate
 * Simulate payment with test card (for testing)
 */
router.post('/simulate', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const { orderId, success } = req.body;

        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: 'Order ID is required'
            });
        }

        // Get order
        const order = await db.get(
            'SELECT id, user_id, total_amount FROM orders WHERE id = ? AND user_id = ?',
            [parseInt(orderId), userId]
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        const transactionId = 'TXN-TEST-' + Date.now() + '-' + uuidv4();
        const paymentStatus = success !== false ? 'completed' : 'failed';
        const orderStatus = success !== false ? 'completed' : 'pending';

        // Create transaction
        await db.run(
            `INSERT INTO transactions (transaction_id, order_id, user_id, amount, status, payment_method, card_last_four)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [transactionId, parseInt(orderId), userId, order.total_amount, paymentStatus, 'test', '0000']
        );

        // Update order
        await db.run(
            'UPDATE orders SET payment_status = ?, order_status = ? WHERE id = ?',
            [paymentStatus, orderStatus, parseInt(orderId)]
        );

        res.json({
            success: paymentStatus === 'completed',
            message: paymentStatus === 'completed' ? 'Test payment successful' : 'Test payment failed',
            transaction: {
                transactionId,
                orderId,
                amount: order.total_amount,
                status: paymentStatus
            }
        });
    } catch (error) {
        console.error('Simulation error:', error);
        res.status(500).json({
            success: false,
            message: 'Simulation failed',
            error: error.message
        });
    }
});

/**
 * GET /api/payment/transaction/:transactionId
 * Get transaction details
 */
router.get('/transaction/:transactionId', authMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const userId = req.user.id;
        const transactionId = req.params.transactionId;

        const transaction = await db.get(
            `SELECT id, transaction_id, order_id, amount, status, payment_method, card_last_four, created_at, completed_at
             FROM transactions
             WHERE transaction_id = ? AND user_id = ?`,
            [sanitizeInput(transactionId), userId]
        );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: 'Transaction not found'
            });
        }

        res.json({
            success: true,
            transaction
        });
    } catch (error) {
        console.error('Get transaction error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch transaction',
            error: error.message
        });
    }
});

module.exports = router;
