# Online Bookstore - E-Commerce Platform

A full-stack e-commerce platform for buying and selling books with user authentication, shopping cart, checkout process, and mock payment gateway.

## 🌟 Features

### User Features
- **User Authentication**: Sign-up and Login with secure password hashing
- **Book Catalog**: Browse all available books with details (title, author, price, stock)
- **Search & Filter**: Search books by title, author, or price range
- **Shopping Cart**: Add/remove books, update quantities
- **Checkout Process**: Secure checkout with shipping address
- **Order History**: View past orders and order details
- **User Profile**: Manage personal and shipping information

### Admin Features
- **Book Management**: Add, edit, and delete books from catalog
- **Order Management**: View and update order statuses
- **Admin Dashboard**: Access admin-only features

### Payment Processing
- **Mock Payment Gateway**: Simulates payment processing with 90% success rate
- **Test Payment Mode**: Demo mode for testing without card details
- **Transaction History**: Track all payment transactions
- **Payment Status**: Separate payment and order status tracking

### Security Features
- **Password Hashing**: BCryptJS for secure password storage
- **JWT Authentication**: Token-based authentication
- **SQL Injection Prevention**: Parameterized queries and input sanitization
- **Input Validation**: Comprehensive validation for all inputs
- **CORS Protection**: Cross-Origin Resource Sharing configuration

## 🏗️ Project Structure

```
ONLINE BOOK STORE/
├── backend/
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── books.js         # Book management endpoints
│   │   ├── cart.js          # Shopping cart endpoints
│   │   ├── orders.js        # Order management endpoints
│   │   └── payment.js       # Payment processing endpoints
│   ├── database.js          # Database connection & management
│   ├── auth.js              # Authentication utilities
│   ├── server.js            # Express server setup
│   ├── package.json         # Node dependencies
│   └── .env                 # Environment variables
├── frontend/
│   ├── index.html           # Home page
│   ├── books.html           # Books listing page
│   ├── product.html         # Product detail page
│   ├── login.html           # Login/Signup page
│   ├── cart.html            # Shopping cart page
│   ├── checkout.html        # Checkout page
│   ├── order-confirmation.html  # Order confirmation
│   ├── dashboard.html       # User dashboard
│   ├── styles.css           # Global styles
│   ├── api.js               # API utility functions
│   └── auth.js              # Authentication utilities
└── database/
    ├── schema.sql           # Database schema
    └── bookstore.db         # SQLite database (auto-created)
```

## 🗄️ Database Schema

### Tables
- **users**: Store user accounts, profiles, and roles
- **books**: Book catalog with details, stock, and pricing
- **cart_items**: Shopping cart items per user
- **orders**: Order information and status
- **order_items**: Items in each order
- **transactions**: Payment transactions and status
- **reviews**: User reviews and ratings (optional)

### Key Relationships
- Users → Orders (1:Many)
- Users → Cart Items (1:Many)
- Books → Cart Items (1:Many)
- Books → Order Items (1:Many)
- Orders → Order Items (1:Many)
- Orders → Transactions (1:1)

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Modern web browser
- SQLite3

### Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Create .env file** (if not present):
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DATABASE_PATH=./database/bookstore.db
FRONTEND_URL=http://localhost:3000
```

4. **Start the server**:
```bash
npm start
```

The server will start on `http://localhost:5000` and automatically:
- Create the database schema
- Seed sample books
- Display available API endpoints

### Frontend Setup

1. **Navigate to frontend directory**:
```bash
cd frontend
```

2. **Start a local web server** (Python):
```bash
# Python 3
python -m http.server 3000

# Or Python 2
python -m SimpleHTTPServer 3000
```

Or use any HTTP server:
```bash
# Using Node (with http-server package)
npx http-server -p 3000

# Using PHP
php -S localhost:3000
```

3. **Access the application**:
Open your browser and navigate to `http://localhost:3000`

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (requires auth)
- `PUT /api/auth/profile` - Update user profile (requires auth)
- `POST /api/auth/logout` - Logout (client-side token removal)

### Books
- `GET /api/books` - Get all books (paginated)
- `GET /api/books/search` - Search and filter books
- `GET /api/books/:id` - Get single book details
- `POST /api/books` - Add new book (admin only)
- `PUT /api/books/:id` - Update book (admin only)
- `DELETE /api/books/:id` - Delete book (admin only)
- `GET /api/books/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user's cart (requires auth)
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item quantity
- `DELETE /api/cart/:itemId` - Remove item from cart
- `DELETE /api/cart` - Clear entire cart

### Orders
- `POST /api/orders` - Create new order (requires auth)
- `GET /api/orders` - Get user's orders (requires auth)
- `GET /api/orders/:orderId` - Get order details (requires auth)
- `PUT /api/orders/:orderId` - Update order status

### Payment
- `POST /api/payment/validate` - Validate payment details
- `POST /api/payment/process` - Process payment
- `POST /api/payment/simulate` - Test payment (demo mode)
- `GET /api/payment/transaction/:transactionId` - Get transaction details

## 🔐 Security Implementation

### Password Security
- Passwords hashed with bcryptjs (10 salt rounds)
- Never stored in plain text
- Salted hash prevents rainbow table attacks

### Authentication
- JWT tokens for session management
- 24-hour token expiration
- Token-based API access control

### Data Protection
- Parameterized SQL queries prevent SQL injection
- Input sanitization removes special SQL characters
- Role-based access control (Admin/Customer)
- CORS headers for cross-origin requests

### Best Practices
- Environment variables for sensitive config
- Error messages don't expose system details
- HTTPS ready (configuration available)
- Transaction atomicity for order creation

## 💳 Payment Processing

### Mock Gateway Features
- **Realistic Simulation**: 90% success, 10% failure rate
- **Card Validation**: Basic card number and CVV validation
- **Expiry Checking**: Validates card expiration dates
- **Transaction Records**: All transactions logged to database
- **Test Mode**: Demo mode for testing without real cards

### Test Card Numbers
- **Success**: Use any valid 16-digit number (e.g., 4532123456789010)
- **Failure**: Same test cards may randomly fail (90% success rate)
- **Demo Mode**: Use test payment simulator for guaranteed results

### Payment Flow
1. User creates order from cart
2. Order stored with 'pending' status
3. User enters payment details at checkout
4. Mock gateway processes payment
5. Transaction record created
6. Order status updated based on payment result
7. Confirmation email simulation

## 🧪 Testing Guide

### Test User Accounts
1. **Customer Account**: Create your own via signup page
2. **Admin Account**: 
   - Username: `admin`
   - Password: `admin123`
   - (Set up via database if needed)

### Test Scenarios
1. **Browse Books**: Navigate to Books page, try filters
2. **Search**: Test title, author, price range searches
3. **Shopping**: Add books to cart, update quantities
4. **Checkout**: Complete order with test card
5. **Orders**: View orders in dashboard
6. **Profile**: Update user profile information

### Test Payment
1. Add books to cart
2. Proceed to checkout
3. Choose payment method (Card or Test)
4. Use test card or demo simulator
5. Check order confirmation page
6. View order in dashboard

## 📊 Sample Data

The system comes pre-loaded with sample books:
- Clean Code (Robert C. Martin)
- Effective Java (Joshua Bloch)
- Learning SQL (Alan Beaulieu)
- You Don't Know JS Yet (Kyle Simpson)
- Introduction to Algorithms (Cormen et al.)
- Designing Data-Intensive Applications (Martin Kleppmann)
- Design Patterns (Gang of Four)
- Web Development with Node and Express (Ethan Brown)

## 🔧 Configuration

### Backend Configuration (.env)
```env
PORT=5000                                    # Server port
NODE_ENV=development                         # Environment
JWT_SECRET=your-secret-key                  # JWT signing key
DATABASE_PATH=./database/bookstore.db       # Database location
FRONTEND_URL=http://localhost:3000          # Frontend URL for CORS
```

### Frontend Configuration (api.js)
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## 🐛 Troubleshooting

### Backend Issues

**Port Already in Use**
```bash
# Windows: Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

**Database Connection Error**
- Ensure database folder exists
- Check file permissions
- Delete `bookstore.db` to reinitialize

**Module Not Found**
```bash
npm install
```

### Frontend Issues

**CORS Errors**
- Ensure backend is running on port 5000
- Check frontend URL in backend .env
- Clear browser cache

**API 404 Errors**
- Verify backend server is running
- Check API_BASE_URL in api.js
- Review backend console for errors

**Token Expired**
- Clear localStorage in browser
- Login again to get new token

## 📈 Performance Optimization

- Pagination on book listings (limit 10-50 items)
- Database indexes on frequently queried columns
- JWT caching for repeated requests
- SQL query optimization with proper joins
- Frontend lazy loading for images

## 🚀 Deployment

### Production Checklist
- [ ] Change JWT_SECRET to strong random string
- [ ] Set NODE_ENV=production
- [ ] Use HTTPS/SSL certificate
- [ ] Enable CORS for production domain
- [ ] Set up real payment gateway
- [ ] Use environment-specific database
- [ ] Add rate limiting middleware
- [ ] Set up logging and monitoring
- [ ] Configure backup strategy
- [ ] Security headers (helmet.js)

### Deploy to Cloud (Example: Heroku)
```bash
# Backend
cd backend
git push heroku main
```

### Environment Variables for Production
```env
PORT=5000
NODE_ENV=production
JWT_SECRET=<strong-random-string>
DATABASE_URL=postgresql://...
FRONTEND_URL=https://yourdomain.com
```

## 📚 Learning Objectives Met

✅ **Relational Databases**: SQL schema with proper relationships and indexes
✅ **Object-Oriented Programming**: Encapsulation in JavaScript classes, inheritance patterns
✅ **Payment Processing**: Mock gateway simulation with realistic flow
✅ **API Development**: RESTful backend with proper HTTP methods and status codes
✅ **User Authentication**: Secure login with JWT and password hashing
✅ **Search & Filtering**: Dynamic search with multiple criteria
✅ **Shopping Cart**: Add/remove/update items with stock validation
✅ **Order Management**: Create, retrieve, and update orders
✅ **Security**: SQL injection prevention, input validation, secure authentication
✅ **Frontend-Backend Integration**: Clean API consumption with error handling

## 📄 License

This project is for educational purposes.

## 🤝 Support

For issues or questions, refer to the code comments or create an issue in the repository.

---

**Happy Shopping! 📚🛒**
