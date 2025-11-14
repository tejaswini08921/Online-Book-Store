const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../database/bookstore.db');
const SCHEMA_PATH = path.join(__dirname, '../database/schema.sql');

class Database {
    constructor() {
        this.db = null;
    }

    /**
     * Initialize database connection and create schema
     */
    async initialize() {
        return new Promise((resolve, reject) => {
            this.db = new sqlite3.Database(DB_PATH, (err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log('Connected to SQLite database at:', DB_PATH);
                    this.createSchema()
                        .then(() => resolve())
                        .catch(reject);
                }
            });
        });
    }

    /**
     * Create database schema from SQL file
     */
    async createSchema() {
        return new Promise((resolve, reject) => {
            const sql = fs.readFileSync(SCHEMA_PATH, 'utf8');
            this.db.exec(sql, (err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log('Database schema created/verified');
                    this.seedInitialData()
                        .then(() => resolve())
                        .catch(reject);
                }
            });
        });
    }

    /**
     * Seed initial data if tables are empty
     */
    async seedInitialData() {
        return new Promise((resolve, reject) => {
            this.db.get('SELECT COUNT(*) as count FROM books', (err, row) => {
                if (err) {
                    reject(err);
                } else if (row.count === 0) {
                    this.insertSampleBooks()
                        .then(() => resolve())
                        .catch(reject);
                } else {
                    resolve();
                }
            });
        });
    }

    /**
     * Insert sample book data
     */
    async insertSampleBooks() {
        const sampleBooks = [
            {
                isbn: '978-0132350884',
                title: 'Clean Code',
                author: 'Robert C. Martin',
                description: 'A guide to writing clean, maintainable code.',
                category: 'Programming',
                price: 39.99,
                stock_quantity: 50,
                publisher: 'Prentice Hall',
                publication_date: '2008-08-01',
                pages: 464,
                language: 'English'
            },
            {
                isbn: '978-0134685991',
                title: 'Effective Java',
                author: 'Joshua Bloch',
                description: 'Best practices for programming in Java.',
                category: 'Programming',
                price: 49.99,
                stock_quantity: 45,
                publisher: 'Addison-Wesley',
                publication_date: '2018-12-27',
                pages: 416,
                language: 'English'
            },
            {
                isbn: '978-0596006303',
                title: 'Learning SQL',
                author: 'Alan Beaulieu',
                description: 'A comprehensive guide to SQL for databases.',
                category: 'Database',
                price: 44.99,
                stock_quantity: 60,
                publisher: "O'Reilly Media",
                publication_date: '2009-04-17',
                pages: 352,
                language: 'English'
            },
            {
                isbn: '978-1491954615',
                title: 'You Don\'t Know JS Yet',
                author: 'Kyle Simpson',
                description: 'Deep dive into JavaScript fundamentals.',
                category: 'Programming',
                price: 34.99,
                stock_quantity: 55,
                publisher: "O'Reilly Media",
                publication_date: '2020-01-23',
                pages: 396,
                language: 'English'
            },
            {
                isbn: '978-0262033848',
                title: 'Introduction to Algorithms',
                author: 'Thomas H. Cormen',
                description: 'Comprehensive algorithms and data structures.',
                category: 'Algorithms',
                price: 89.99,
                stock_quantity: 30,
                publisher: 'MIT Press',
                publication_date: '2009-07-31',
                pages: 1312,
                language: 'English'
            },
            {
                isbn: '978-1491909806',
                title: 'Designing Data-Intensive Applications',
                author: 'Martin Kleppmann',
                description: 'Guide to building scalable applications.',
                category: 'Database',
                price: 59.99,
                stock_quantity: 40,
                publisher: "O'Reilly Media",
                publication_date: '2017-03-27',
                pages: 626,
                language: 'English'
            },
            {
                isbn: '978-0201633610',
                title: 'Design Patterns',
                author: 'Gang of Four',
                description: 'Elements of reusable object-oriented software.',
                category: 'Software Design',
                price: 54.99,
                stock_quantity: 35,
                publisher: 'Addison-Wesley',
                publication_date: '1994-10-31',
                pages: 395,
                language: 'English'
            },
            {
                isbn: '978-1449355739',
                title: 'Web Development with Node and Express',
                author: 'Ethan Brown',
                description: 'Building web applications with Node.js.',
                category: 'Web Development',
                price: 44.99,
                stock_quantity: 50,
                publisher: "O'Reilly Media",
                publication_date: '2014-07-15',
                pages: 460,
                language: 'English'
            }
        ];

        for (const book of sampleBooks) {
            await this.run(
                `INSERT INTO books (isbn, title, author, description, category, price, stock_quantity, publisher, publication_date, pages, language)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [book.isbn, book.title, book.author, book.description, book.category, book.price, 
                 book.stock_quantity, book.publisher, book.publication_date, book.pages, book.language]
            );
        }

        console.log('Sample books inserted');
    }

    /**
     * Execute a query with parameters
     */
    run(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, changes: this.changes });
                }
            });
        });
    }

    /**
     * Get a single row
     */
    get(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    /**
     * Get all rows
     */
    all(sql, params = []) {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    /**
     * Close database connection
     */
    close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        console.log('Database connection closed');
                        resolve();
                    }
                });
            } else {
                resolve();
            }
        });
    }
}

module.exports = Database;
