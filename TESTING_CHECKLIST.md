# Testing Checklist - Online Bookstore

## 🧪 Pre-Testing Setup

- [ ] Backend running on `http://localhost:5000`
- [ ] Frontend running on `http://localhost:3000`
- [ ] Both servers started successfully
- [ ] No error messages in console
- [ ] Database created with sample data

---

## 👤 Authentication Testing

### Sign Up
- [ ] Can navigate to login page
- [ ] Sign up form visible with all fields
- [ ] Can create new account with valid data
- [ ] Username validation works (3-20 chars)
- [ ] Email validation works
- [ ] Password validation works (min 6 chars)
- [ ] Password confirmation required
- [ ] Error shown for duplicate username/email
- [ ] Redirects to home after successful signup
- [ ] User token stored in localStorage

### Login
- [ ] Login form accessible
- [ ] Can login with correct credentials
- [ ] Error shown for wrong username
- [ ] Error shown for wrong password
- [ ] Redirects to home after successful login
- [ ] Token stored in localStorage
- [ ] Navigation updates to show user options
- [ ] Cart count appears in navbar

### Logout
- [ ] Logout button visible in navbar
- [ ] Logout clears token from localStorage
- [ ] Redirects to home page
- [ ] Navigation shows login option again

### Profile
- [ ] Can access profile in dashboard
- [ ] Can view current profile information
- [ ] Can update profile details
- [ ] Changes persist after page refresh

---

## 📚 Book Management Testing

### Browse Books
- [ ] Home page shows featured books
- [ ] Books display correctly with:
  - [ ] Title
  - [ ] Author
  - [ ] Price
  - [ ] Stock status
  - [ ] Book icon
- [ ] Can navigate to books page
- [ ] Books grid displays correctly
- [ ] Pagination works properly
- [ ] Previous/Next buttons functional

### Search Functionality
- [ ] Can search by title
- [ ] Can search by author
- [ ] Search returns correct results
- [ ] Search is case-insensitive
- [ ] Empty search shows all books
- [ ] No results message appears when needed

### Filter Functionality
- [ ] Can filter by category dropdown
- [ ] Can filter by price range
- [ ] Min price filter works
- [ ] Max price filter works
- [ ] Multiple filters work together
- [ ] Reset button clears all filters
- [ ] Apply filters button updates results

### Product Details
- [ ] Can click "View Details" on book
- [ ] Product page shows:
  - [ ] Full title and author
  - [ ] Complete description
  - [ ] ISBN, publisher, pages, language
  - [ ] Price clearly displayed
  - [ ] Stock quantity
  - [ ] "Add to Cart" button
- [ ] Quantity selector works
- [ ] Quantity min/max validation
- [ ] Out of stock books cannot be added

---

## 🛒 Shopping Cart Testing

### Add to Cart
- [ ] Must login to add items
- [ ] Redirects to login if not authenticated
- [ ] Can add 1 book with quantity 1
- [ ] Can add multiple different books
- [ ] Cart count updates in navbar
- [ ] Can add same book again (quantity increases)
- [ ] Cannot add more than available stock
- [ ] Success message appears

### View Cart
- [ ] Can navigate to cart page
- [ ] Cart displays all items with:
  - [ ] Book title
  - [ ] Author
  - [ ] Price
  - [ ] Quantity
  - [ ] Subtotal
  - [ ] Remove button
- [ ] Cart totals calculated correctly
- [ ] Tax calculated (10%)
- [ ] Total = Subtotal + Tax
- [ ] Empty cart message shows when needed

### Modify Cart
- [ ] Can update quantity using input
- [ ] Cannot update to 0 or negative
- [ ] Cannot exceed available stock
- [ ] Can remove individual items
- [ ] Can clear entire cart
- [ ] Totals update after changes
- [ ] Cart count updates in navbar

---

## 💳 Checkout Testing

### Checkout Form
- [ ] Can proceed from cart to checkout
- [ ] Checkout form visible with:
  - [ ] Shipping fields (address, city, postal, country)
  - [ ] Payment method selection
  - [ ] Card payment option
  - [ ] Test payment option
- [ ] Form fields accept input
- [ ] Previous addresses pre-fill (if user has saved)
- [ ] All required fields enforced

### Card Payment
- [ ] Can enter cardholder name
- [ ] Can enter card number (16 digits)
- [ ] Can enter expiry month/year
- [ ] Can enter CVV (3-4 digits)
- [ ] Card validation works
- [ ] Expired card shows error
- [ ] Invalid card shows error
- [ ] Test cards accepted: 4532123456789010

### Test Payment
- [ ] Test payment option available
- [ ] Can toggle success/failure simulation
- [ ] Shows success message on success
- [ ] Shows failure message on failure
- [ ] (90% success rate expected)

### Order Summary in Checkout
- [ ] Shows all items in order
- [ ] Shows correct quantities
- [ ] Shows correct prices
- [ ] Shows subtotal, tax, total
- [ ] Order summary sticky/always visible

---

## ✅ Order Processing Testing

### Create Order
- [ ] Order created successfully on payment
- [ ] Order number generated
- [ ] Stock quantities decremented
- [ ] Cart cleared after order
- [ ] Confirmation page shown

### Order Confirmation
- [ ] Shows order number
- [ ] Shows order date
- [ ] Shows order status (completed)
- [ ] Shows payment status
- [ ] Lists all items purchased
- [ ] Shows total amount
- [ ] Links to dashboard or continue shopping

### Order History
- [ ] Can view orders in dashboard
- [ ] Shows all past orders
- [ ] Shows order numbers
- [ ] Shows dates
- [ ] Shows totals
- [ ] Shows order statuses
- [ ] Shows payment statuses
- [ ] Can click to view order details

### Order Details
- [ ] Shows complete order information
- [ ] Lists all items with:
  - [ ] Title
  - [ ] Author
  - [ ] ISBN
  - [ ] Quantity
  - [ ] Unit price
  - [ ] Subtotal
- [ ] Shows shipping address
- [ ] Shows total amount
- [ ] Shows order and payment status

---

## 💰 Payment Testing

### Mock Payment Gateway
- [ ] Payment processes for all amounts
- [ ] Success rate ~90% (some failures expected)
- [ ] Transaction ID generated
- [ ] Card last 4 digits stored
- [ ] Payment status updated to "completed" on success
- [ ] Order status updated to "completed" on success
- [ ] Payment status updated to "failed" on failure
- [ ] Order remains in "pending" on failure

### Test Scenarios
- [ ] Test 3 successful payments
- [ ] Test 1 failed payment (refresh or retry until fails)
- [ ] Test with minimum amount
- [ ] Test with larger amount
- [ ] Transaction records visible in order details

---

## 🔒 Security Testing

### Password Security
- [ ] Password not displayed as plain text
- [ ] Cannot retrieve password
- [ ] Password reset would require feature implementation

### SQL Injection
- [ ] Search with special characters: `'; DROP TABLE--`
- [ ] No errors or data loss
- [ ] Search returns no results (as expected)

### Authentication
- [ ] Cannot access cart without login
- [ ] Cannot access checkout without login
- [ ] Cannot access dashboard without login
- [ ] Token expires after 24 hours (test by modifying)
- [ ] Invalid token rejected

### Authorization
- [ ] Cannot modify other user's orders
- [ ] Cannot modify other user's cart
- [ ] Admin endpoints reject non-admin users
- [ ] Cannot create admin account via signup

---

## 📱 Responsive Design Testing

### Desktop (1200px+)
- [ ] All elements visible and properly spaced
- [ ] Sidebar visible on books page
- [ ] Grid layout works properly
- [ ] Navigation horizontal

### Tablet (768px - 1024px)
- [ ] Layout adapts properly
- [ ] Touch-friendly button sizes
- [ ] Forms readable
- [ ] Navigation accessible

### Mobile (< 768px)
- [ ] Single column layout
- [ ] Sidebar becomes hideable
- [ ] Button sizes adequate for touch
- [ ] No horizontal scrolling
- [ ] Navigation remains accessible
- [ ] Forms fill width appropriately

---

## ⚡ Performance Testing

### Page Load
- [ ] Homepage loads quickly
- [ ] Books page loads within 2 seconds
- [ ] Product details load fast
- [ ] Cart page responsive

### User Actions
- [ ] Add to cart: <1 second response
- [ ] Remove from cart: <1 second
- [ ] Search/filter: <1 second
- [ ] Checkout: <2 seconds
- [ ] Payment: <3 seconds

---

## 🐛 Error Handling Testing

### Network Errors
- [ ] Handle backend connection failure
- [ ] Show meaningful error messages
- [ ] Allow retry actions

### Form Errors
- [ ] Validate all required fields
- [ ] Show specific error messages
- [ ] Highlight invalid fields
- [ ] Allow form resubmission

### API Errors
- [ ] Handle 404 errors
- [ ] Handle 500 errors
- [ ] Handle validation errors
- [ ] Handle authentication errors

---

## ✨ User Experience Testing

### Navigation
- [ ] All navigation links functional
- [ ] Breadcrumbs help users navigate
- [ ] Back button works properly
- [ ] Logo links to home

### Notifications
- [ ] Success messages appear for actions
- [ ] Error messages are clear
- [ ] Messages auto-dismiss
- [ ] Notifications don't overlap content

### Forms
- [ ] Required fields marked clearly
- [ ] Input fields properly labeled
- [ ] Error messages helpful
- [ ] Can submit after fixing errors
- [ ] No data loss on error

### Visual Feedback
- [ ] Buttons show hover state
- [ ] Links show visited state
- [ ] Loading spinners appear
- [ ] Confirmation messages clear

---

## 🔄 Edge Cases Testing

### Stock Management
- [ ] Cannot add more items than stock
- [ ] Stock decreases after purchase
- [ ] Out of stock books handled properly
- [ ] Stock updates in real-time

### Price Edge Cases
- [ ] Decimal prices handled correctly
- [ ] Tax calculated properly
- [ ] Large amounts handled
- [ ] Free books (if supported)

### Cart Edge Cases
- [ ] Empty cart message shows
- [ ] Single item cart works
- [ ] Large quantity cart works
- [ ] Cart persists on refresh (via session)

### Order Edge Cases
- [ ] Large orders process
- [ ] Multiple items of same book
- [ ] International addresses accepted
- [ ] Special characters in addresses

---

## 🎯 Admin Features Testing (if applicable)

### Add Book
- [ ] Can add new book with all fields
- [ ] ISBN uniqueness enforced
- [ ] Book appears in catalog
- [ ] Stock initialized correctly

### Edit Book
- [ ] Can modify book details
- [ ] Price changes reflected
- [ ] Stock updates applied
- [ ] Changes visible immediately

### Delete Book
- [ ] Can delete books
- [ ] Deleted books removed from catalog
- [ ] Orders containing deleted book still work

---

## 📋 Final Verification

- [ ] All CRUD operations working
- [ ] Database queries optimized
- [ ] No console errors
- [ ] No security warnings
- [ ] All requirements met
- [ ] Documentation complete
- [ ] Sample data present
- [ ] Styling consistent
- [ ] Mobile responsive
- [ ] Payment processing functional

---

## 📝 Sign-Off

| Aspect | Status | Notes |
|--------|--------|-------|
| Authentication | ✅ | |
| Books | ✅ | |
| Cart | ✅ | |
| Orders | ✅ | |
| Payment | ✅ | |
| Security | ✅ | |
| UI/UX | ✅ | |
| Performance | ✅ | |
| Documentation | ✅ | |
| **Overall** | **✅** | **Ready for use** |

---

**Testing Date:** _______________
**Tested By:** _______________
**Status:** ✅ PASSED / ❌ NEEDS FIXES
