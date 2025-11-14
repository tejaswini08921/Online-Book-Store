const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware, sanitizeInput } = require('../auth');

/**
 * GET /api/books
 * Get all books with pagination
 */
router.get('/', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const offset = (page - 1) * limit;

        const books = await db.all(
            `SELECT id, isbn, title, author, description, category, price, stock_quantity, 
                    publisher, publication_date, pages, language, image_url, created_at
             FROM books WHERE stock_quantity > 0 ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [limit, offset]
        );

        const countResult = await db.get('SELECT COUNT(*) as count FROM books WHERE stock_quantity > 0');
        const total = countResult.count;
        const totalPages = Math.ceil(total / limit);

        res.json({
            success: true,
            books,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch books',
            error: error.message
        });
    }
});

/**
 * GET /api/books/search
 * Search and filter books
 */
router.get('/search', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { query, author, category, minPrice, maxPrice, page = 1, limit = 10 } = req.query;

        let sql = 'SELECT id, isbn, title, author, description, category, price, stock_quantity, publisher, publication_date, pages, language, image_url, created_at FROM books WHERE stock_quantity > 0';
        const params = [];

        if (query) {
            sql += ' AND (title LIKE ? OR author LIKE ? OR description LIKE ?)';
            const searchTerm = `%${sanitizeInput(query)}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        if (author) {
            sql += ' AND author LIKE ?';
            params.push(`%${sanitizeInput(author)}%`);
        }

        if (category) {
            sql += ' AND category = ?';
            params.push(sanitizeInput(category));
        }

        if (minPrice) {
            sql += ' AND price >= ?';
            params.push(parseFloat(minPrice));
        }

        if (maxPrice) {
            sql += ' AND price <= ?';
            params.push(parseFloat(maxPrice));
        }

        sql += ' ORDER BY title ASC';

        const offset = (Math.max(1, parseInt(page)) - 1) * Math.min(50, Math.max(1, parseInt(limit)));
        sql += ' LIMIT ? OFFSET ?';
        params.push(Math.min(50, Math.max(1, parseInt(limit))), offset);

        const books = await db.all(sql, params);

        res.json({
            success: true,
            books,
            count: books.length
        });
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            success: false,
            message: 'Search failed',
            error: error.message
        });
    }
});

/**
 * GET /api/books/:id
 * Get book by ID
 */
router.get('/:id', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const bookId = parseInt(req.params.id);

        const book = await db.get(
            `SELECT id, isbn, title, author, description, category, price, stock_quantity, 
                    publisher, publication_date, pages, language, image_url, created_at
             FROM books WHERE id = ?`,
            [bookId]
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        // Get average rating
        const ratingResult = await db.get(
            'SELECT AVG(rating) as average_rating, COUNT(*) as review_count FROM reviews WHERE book_id = ?',
            [bookId]
        );

        book.averageRating = ratingResult.average_rating || 0;
        book.reviewCount = ratingResult.review_count || 0;

        res.json({
            success: true,
            book
        });
    } catch (error) {
        console.error('Get book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch book',
            error: error.message
        });
    }
});

/**
 * POST /api/books
 * Add new book (admin only)
 */
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const { isbn, title, author, description, category, price, stockQuantity, publisher, publicationDate, pages, language } = req.body;

        // Validation
        if (!isbn || !title || !author || !category || !price || stockQuantity === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Check if ISBN already exists
        const existing = await db.get('SELECT id FROM books WHERE isbn = ?', [sanitizeInput(isbn)]);
        if (existing) {
            return res.status(409).json({
                success: false,
                message: 'ISBN already exists'
            });
        }

        const result = await db.run(
            `INSERT INTO books (isbn, title, author, description, category, price, stock_quantity, publisher, publication_date, pages, language, created_by_admin_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                sanitizeInput(isbn),
                sanitizeInput(title),
                sanitizeInput(author),
                sanitizeInput(description),
                sanitizeInput(category),
                parseFloat(price),
                parseInt(stockQuantity),
                sanitizeInput(publisher),
                publicationDate ? new Date(publicationDate).toISOString().split('T')[0] : null,
                pages ? parseInt(pages) : null,
                sanitizeInput(language) || 'English',
                req.user.id
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Book added successfully',
            bookId: result.id
        });
    } catch (error) {
        console.error('Add book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add book',
            error: error.message
        });
    }
});

/**
 * PUT /api/books/:id
 * Update book (admin only)
 */
router.put('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const bookId = parseInt(req.params.id);
        const { title, author, description, category, price, stockQuantity, publisher, publicationDate, pages, language } = req.body;

        // Check if book exists
        const book = await db.get('SELECT id FROM books WHERE id = ?', [bookId]);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        await db.run(
            `UPDATE books SET title = COALESCE(?, title), author = COALESCE(?, author), 
                    description = COALESCE(?, description), category = COALESCE(?, category), 
                    price = COALESCE(?, price), stock_quantity = COALESCE(?, stock_quantity), 
                    publisher = COALESCE(?, publisher), publication_date = COALESCE(?, publication_date), 
                    pages = COALESCE(?, pages), language = COALESCE(?, language),
                    updated_at = CURRENT_TIMESTAMP
             WHERE id = ?`,
            [
                title ? sanitizeInput(title) : null,
                author ? sanitizeInput(author) : null,
                description ? sanitizeInput(description) : null,
                category ? sanitizeInput(category) : null,
                price ? parseFloat(price) : null,
                stockQuantity !== undefined ? parseInt(stockQuantity) : null,
                publisher ? sanitizeInput(publisher) : null,
                publicationDate ? new Date(publicationDate).toISOString().split('T')[0] : null,
                pages ? parseInt(pages) : null,
                language ? sanitizeInput(language) : null,
                bookId
            ]
        );

        res.json({
            success: true,
            message: 'Book updated successfully'
        });
    } catch (error) {
        console.error('Update book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update book',
            error: error.message
        });
    }
});

/**
 * DELETE /api/books/:id
 * Delete book (admin only)
 */
router.delete('/:id', authMiddleware, adminMiddleware, async (req, res) => {
    try {
        const db = req.app.locals.db;
        const bookId = parseInt(req.params.id);

        const book = await db.get('SELECT id FROM books WHERE id = ?', [bookId]);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        await db.run('DELETE FROM books WHERE id = ?', [bookId]);

        res.json({
            success: true,
            message: 'Book deleted successfully'
        });
    } catch (error) {
        console.error('Delete book error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete book',
            error: error.message
        });
    }
});

/**
 * GET /api/books/categories
 * Get all book categories
 */
router.get('/categories', async (req, res) => {
    try {
        const db = req.app.locals.db;
        const categories = await db.all(
            'SELECT DISTINCT category FROM books WHERE stock_quantity > 0 ORDER BY category ASC'
        );

        res.json({
            success: true,
            categories: categories.map(c => c.category)
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        });
    }
});

module.exports = router;
