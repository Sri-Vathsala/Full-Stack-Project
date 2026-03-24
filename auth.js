// Authentication JavaScript

// Login form handling
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const remember = document.getElementById('remember')?.checked;
        
        const errorDiv = document.getElementById('errorMessage');
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
        
        try {
            const response = await fetch(API_ENDPOINTS.login, {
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
                showNotification('Login successful! Redirecting...', 'success');
                
                // Redirect to dashboard or previous page
                const urlParams = new URLSearchParams(window.location.search);
                const redirect = urlParams.get('redirect') || '/pages/dashboard.html';
                setTimeout(() => {
                    window.location.href = redirect;
                }, 1500);
            } else {
                errorDiv.textContent = data.message || 'Invalid email or password';
                errorDiv.style.display = 'block';
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Login';
            }
        } catch (error) {
            errorDiv.textContent = 'Network error. Please try again.';
            errorDiv.style.display = 'block';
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
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const phoneNumber = document.getElementById('phoneNumber')?.value;
        const role = document.getElementById('role')?.value || 'student';
        const terms = document.getElementById('terms').checked;
        
        const errorDiv = document.getElementById('errorMessage');
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        
        // Validate passwords match
        if (password !== confirmPassword) {
            errorDiv.textContent = 'Passwords do not match';
            errorDiv.style.display = 'block';
            return;
        }
        
        // Validate terms
        if (!terms) {
            errorDiv.textContent = 'Please accept the terms and conditions';
            errorDiv.style.display = 'block';
            return;
        }
        
        // Validate phone number (Indian)
        if (phoneNumber && !/^[6-9]\d{9}$/.test(phoneNumber)) {
            errorDiv.textContent = 'Please enter a valid Indian phone number';
            errorDiv.style.display = 'block';
            return;
        }
        
        // Disable button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';
        
        try {
            const response = await fetch(API_ENDPOINTS.register, {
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
                showNotification('Registration successful!', 'success');
                
                // Redirect to dashboard
                setTimeout(() => {
                    window.location.href = '/pages/dashboard.html';
                }, 1500);
            } else {
                errorDiv.textContent = data.message || 'Registration failed';
                errorDiv.style.display = 'block';
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Sign Up';
            }
        } catch (error) {
            errorDiv.textContent = 'Network error. Please try again.';
            errorDiv.style.display = 'block';
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Sign Up';
        }
    });
}

// Forgot password form
const forgotPasswordForm = document.getElementById('forgotPasswordForm');
if (forgotPasswordForm) {
    forgotPasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const messageDiv = document.getElementById('message');
        const submitBtn = forgotPasswordForm.querySelector('button[type="submit"]');
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        
        try {
            const response = await fetch(API_ENDPOINTS.forgotPassword, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                messageDiv.className = 'alert alert-success';
                messageDiv.textContent = 'Password reset link sent to your email';
                messageDiv.style.display = 'block';
                forgotPasswordForm.reset();
            } else {
                messageDiv.className = 'alert alert-danger';
                messageDiv.textContent = data.message || 'Failed to send reset link';
                messageDiv.style.display = 'block';
            }
        } catch (error) {
            messageDiv.className = 'alert alert-danger';
            messageDiv.textContent = 'Network error. Please try again.';
            messageDiv.style.display = 'block';
        }
        
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Send Reset Link';
    });
}

// Google Sign-In
function handleGoogleSignIn() {
    // Implement Google OAuth
    window.location.href = `${API_BASE_URL}/auth/google`;
}

// GitHub Sign-In
function handleGitHubSignIn() {
    // Implement GitHub OAuth
    window.location.href = `${API_BASE_URL}/auth/github`;
}

// Check if user is logged in (for protected pages)
function checkAuth() {
    const token = localStorage.getItem('token');
    const currentPage = window.location.pathname;
    
    // Pages that don't require authentication
    const publicPages = ['/pages/login.html', '/pages/register.html', '/', '/index.html', '/pages/courses.html', '/pages/course-detail.html'];
    
    if (!token && !publicPages.some(page => currentPage.includes(page))) {
        window.location.href = '/pages/login.html?redirect=' + encodeURIComponent(currentPage);
    }
}

// Run auth check on page load
document.addEventListener('DOMContentLoaded', checkAuth);