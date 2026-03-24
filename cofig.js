// Authentication JavaScript

// API Base URL - Change this to your deployed backend URL when live
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:5000/api' 
    : 'https://your-backend-url.com/api'; // Update this with your deployed backend URL

// Login form handling
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember')?.checked;
        
        const errorDiv = document.getElementById('errorMessage');
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        
        // Validate inputs
        if (!email || !password) {
            showError(errorDiv, 'Please fill in all fields');
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Save token and user data
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Set session expiry if remember me is checked
                if (remember) {
                    const expiry = new Date();
                    expiry.setDate(expiry.getDate() + 30);
                    localStorage.setItem('expiry', expiry.toISOString());
                }
                
                // Show success message
                showNotification('Login successful! Redirecting to home...', 'success');
                
                // Redirect to home page after 1 second
                setTimeout(() => {
                    window.location.href = '/'; // Redirect to home
                }, 1000);
            } else {
                showError(errorDiv, data.message || 'Invalid email or password');
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Login';
            }
        } catch (error) {
            console.error('Login error:', error);
            showError(errorDiv, 'Network error. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Login';
        }
    });
}

// Register form handling
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const phoneNumber = document.getElementById('phoneNumber')?.value.trim();
        const role = document.getElementById('role')?.value || 'student';
        const terms = document.getElementById('terms')?.checked;
        
        const errorDiv = document.getElementById('errorMessage');
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        
        // Validate all fields
        if (!name || !email || !password || !confirmPassword) {
            showError(errorDiv, 'Please fill in all required fields');
            return;
        }
        
        // Validate name length
        if (name.length < 2) {
            showError(errorDiv, 'Name must be at least 2 characters long');
            return;
        }
        
        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showError(errorDiv, 'Please enter a valid email address');
            return;
        }
        
        // Validate passwords match
        if (password !== confirmPassword) {
            showError(errorDiv, 'Passwords do not match');
            return;
        }
        
        // Validate password strength
        if (password.length < 6) {
            showError(errorDiv, 'Password must be at least 6 characters long');
            return;
        }
        
        // Validate phone number (Indian) if provided
        if (phoneNumber && !/^[6-9]\d{9}$/.test(phoneNumber)) {
            showError(errorDiv, 'Please enter a valid Indian phone number');
            return;
        }
        
        // Validate terms
        if (!terms) {
            showError(errorDiv, 'Please accept the terms and conditions');
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
        
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                    phoneNumber,
                    role
                })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Save token and user data
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Show success message
                showNotification('Registration successful! Redirecting to home...', 'success');
                
                // Redirect to home page after 1.5 seconds
                setTimeout(() => {
                    window.location.href = '/'; // Redirect to home
                }, 1500);
            } else {
                showError(errorDiv, data.message || 'Registration failed');
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Sign Up';
            }
        } catch (error) {
            console.error('Registration error:', error);
            showError(errorDiv, 'Network error. Please try again.');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Sign Up';
        }
    });
}

// Helper function to show errors
function showError(element, message) {
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    }
}

// Show notification function (add this if not already in main.js)
function showNotification(message, type = 'success') {
    // Check if function already exists
    if (typeof window.showNotification === 'function') {
        window.showNotification(message, type);
        return;
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        ${message}
    `;
    notification.style.position = 'fixed';
    notification.style.top = '80px';
    notification.style.right = '20px';
    notification.style.zIndex = '9999';
    notification.style.minWidth = '300px';
    notification.style.padding = '1rem';
    notification.style.borderRadius = '0.5rem';
    notification.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
    notification.style.animation = 'slideIn 0.3s ease';
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Google Sign-In (placeholder)
function handleGoogleSignIn() {
    showNotification('Google Sign-In coming soon!', 'info');
}

// GitHub Sign-In (placeholder)
function handleGitHubSignIn() {
    showNotification('GitHub Sign-In coming soon!', 'info');
}

// Check if user is logged in (for protected pages)
function checkAuth() {
    const token = localStorage.getItem('token');
    const currentPath = window.location.pathname;
    
    // Pages that don't require authentication
    const publicPages = [
        '/', 
        '/index.html', 
        '/pages/login.html', 
        '/pages/register.html',
        '/pages/courses.html',
        '/pages/course-detail.html'
    ];
    
    // If user is logged in and tries to access login/register, redirect to home
    if (token && (currentPath.includes('login.html') || currentPath.includes('register.html'))) {
        window.location.href = '/';
        return;
    }
    
    // If user is not logged in and tries to access protected page, redirect to login
    if (!token && !publicPages.some(page => currentPath.endsWith(page) || currentPath === page)) {
        window.location.href = '/pages/login.html?redirect=' + encodeURIComponent(currentPath);
    }
}

// Run auth check on page load
document.addEventListener('DOMContentLoaded', checkAuth);

// Add animation styles if not present
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);