// Authentication utilities

function getToken() {
    return localStorage.getItem('token');
}

function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function isAuthenticated() {
    return !!getToken();
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

function checkAuthStatus() {
    const authNav = document.getElementById('authNav');
    const userNav = document.querySelectorAll('#userNav');
    const logoutNav = document.getElementById('logoutNav');

    if (isAuthenticated()) {
        // Hide login button, show user options
        if (authNav) authNav.style.display = 'none';
        if (userNav) userNav.forEach(el => el.style.display = 'block');
        if (logoutNav) logoutNav.style.display = 'block';
        
        // Update cart count
        updateCartCount();
    } else {
        // Show login button, hide user options
        if (authNav) authNav.style.display = 'block';
        if (userNav) userNav.forEach(el => el.style.display = 'none');
        if (logoutNav) logoutNav.style.display = 'none';
    }
}

async function updateCartCount() {
    if (!isAuthenticated()) return;

    try {
        const response = await fetch(`${API_BASE_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });

        const data = await response.json();

        if (data.success) {
            const cartCounts = document.querySelectorAll('#cartCount');
            cartCounts.forEach(el => {
                el.textContent = data.itemCount || 0;
            });
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

// Export for use
window.getToken = getToken;
window.getUser = getUser;
window.isAuthenticated = isAuthenticated;
window.logout = logout;
window.checkAuthStatus = checkAuthStatus;
window.updateCartCount = updateCartCount;
