# Quick Start Guide - Online Bookstore

## ⚡ 5-Minute Setup

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Start Backend Server
```bash
npm start
```
✓ Server runs on `http://localhost:5000`
✓ Database automatically created with sample books

### Step 3: Start Frontend Server (in new terminal)
```bash
cd frontend
python -m http.server 3000
```
✓ Frontend runs on `http://localhost:3000`

### Step 4: Open in Browser
Navigate to: `http://localhost:3000`

---

## 🎯 First Time User Walkthrough

### 1. **Create Account**
- Click "Login" in navbar
- Switch to "Sign Up" tab
- Fill in details:
  - Username: `testuser123`
  - Email: `test@example.com`
  - Full Name: `Test User`
  - Password: `password123`
- Click "Sign Up"

### 2. **Browse Books**
- Click "Books" in navbar
- Use filters to search by:
  - Title
  - Author
  - Category
  - Price range

### 3. **Add to Cart**
- Click on any book
- View product details
- Enter quantity
- Click "Add to Cart"
- Click cart in navbar to view

### 4. **Checkout**
- Click "Cart" in navbar
- Review items and total
- Click "Proceed to Checkout"
- Enter shipping address
- Choose payment method

### 5. **Test Payment**
**Option A: Real Card Simulation**
- Cardholder Name: Your name
- Card Number: `4532123456789010` (or any 16-digit)
- Expiry: `12/25`
- CVV: `123`
- Click "Place Order"

**Option B: Test Payment (Demo)**
- Choose "Test Payment (Demo)" method
- Check "Simulate successful payment"
- Click "Place Order"
- (Payment will succeed 90% of the time)

### 6. **View Order**
- See confirmation page with order details
- Click "View My Orders" in dashboard
- Click order to see full details

---

## 🔐 Admin Features

### Access Admin Panel
1. Go to Login page
2. Use demo admin account:
   - Username: `admin`
   - Password: To create admin, see database setup below

### Admin Capabilities
- Add new books: POST to `/api/books`
- Edit books: PUT to `/api/books/:id`
- Delete books: DELETE to `/api/books/:id`

---

## 📚 Sample Books Available

Pre-loaded books you can browse:
1. Clean Code - $39.99
2. Effective Java - $49.99
3. Learning SQL - $44.99
4. You Don't Know JS - $34.99
5. Introduction to Algorithms - $89.99
6. Designing Data-Intensive Applications - $59.99
7. Design Patterns - $54.99
8. Web Development with Node and Express - $44.99

---

## 🧪 Testing Scenarios

### Test 1: Complete Purchase
1. Register new account
2. Add 3 books to cart
3. Proceed to checkout
4. Complete payment
5. View order confirmation

### Test 2: Search & Filter
1. Go to Books page
2. Search for "JavaScript"
3. Filter by category "Programming"
4. Filter by price range $30-$50
5. View results

### Test 3: Cart Operations
1. Add 5 books to cart
2. Update quantity of first book to 3
3. Remove second book
4. View updated total

### Test 4: Order History
1. Complete 2-3 orders
2. Go to Dashboard
3. View all orders
4. Click each to see details
5. Check payment status

### Test 5: Profile Management
1. Go to Dashboard → Profile Settings
2. Update address info
3. Click Save
4. Create new order
5. Verify address pre-fills

---

## 🔍 API Testing (Using curl or Postman)

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "fullName": "Test User",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

### Get Books
```bash
curl http://localhost:5000/api/books?page=1&limit=10
```

### Search Books
```bash
curl "http://localhost:5000/api/books/search?query=JavaScript&minPrice=30&maxPrice=50"
```

### Add to Cart (requires token)
```bash
curl -X POST http://localhost:5000/api/cart \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "bookId": 1,
    "quantity": 1
  }'
```

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot GET /"
**Solution**: 
- Make sure you're accessing `http://localhost:3000`, not root
- Frontend server must be running on port 3000

### Issue: CORS Error
**Solution**:
- Backend must be running on port 5000
- Check that both servers are running
- Clear browser cache and reload

### Issue: Database Error
**Solution**:
- Delete `backend/database/bookstore.db`
- Restart backend server
- Database will auto-recreate

### Issue: Port Already in Use
**Solution**:
```bash
# Find and kill process
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Issue: "No token provided"
**Solution**:
- Log in first to get token
- Token automatically stored in localStorage
- Refresh page after login

---

## 📊 Project Features Checklist

✅ User Authentication (Sign-up/Login)
✅ Book Catalog with Search & Filter
✅ Shopping Cart Management
✅ Checkout Process
✅ Mock Payment Gateway
✅ Order Management
✅ User Dashboard
✅ Security (Password hashing, SQL injection prevention)
✅ Responsive Design
✅ Database with Relational Schema

---

## 🎓 Learning Outcomes

This project demonstrates:
- **Backend**: Node.js, Express, RESTful APIs
- **Frontend**: HTML5, CSS3, JavaScript
- **Database**: SQLite, SQL, Relational Design
- **Security**: JWT, Bcrypt, Input Validation
- **Payment Processing**: Mock Gateway Implementation
- **Full-Stack Development**: Complete CRUD operations

---

## 📝 File Organization

```
backend/
  ├── server.js           # Main entry point
  ├── auth.js             # Authentication utils
  ├── database.js         # DB connection
  ├── routes/
  │   ├── auth.js
  │   ├── books.js
  │   ├── cart.js
  │   ├── orders.js
  │   └── payment.js
  ├── package.json
  └── .env

frontend/
  ├── index.html
  ├── books.html
  ├── product.html
  ├── cart.html
  ├── checkout.html
  ├── login.html
  ├── dashboard.html
  ├── order-confirmation.html
  ├── styles.css
  ├── api.js
  └── auth.js

database/
  ├── schema.sql
  └── bookstore.db (auto-created)
```

---

## 🚀 Next Steps

1. **Explore Admin Features**: Create admin account and add books
2. **Test Payment**: Try different payment scenarios
3. **Customize**: Modify styles, add more books
4. **Deploy**: Follow deployment guide in README.md
5. **Enhance**: Add email notifications, reviews, recommendations

---

## 📞 Support

Refer to the main `README.md` for:
- Detailed API documentation
- Database schema explanation
- Security implementation details
- Deployment instructions

---

**Happy Coding! 🎉**
