// Main JavaScript File

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Load initial data
    loadCategories();
    loadFeaturedCourses();
    loadInstructors();
    
    // Check authentication status
    checkAuthStatus();
    
    // Initialize event listeners
    initEventListeners();
});

// Load categories
function loadCategories() {
    const categoryGrid = document.getElementById('categoryGrid');
    if (!categoryGrid) return;
    
    categoryGrid.innerHTML = CATEGORIES.map(category => `
        <div class="category-card" onclick="filterByCategory('${category.name}')" style="border-top: 3px solid ${category.color}">
            <i class="fas ${category.icon}" style="color: ${category.color}"></i>
            <h3>${category.name}</h3>
            <p>${category.count} Courses</p>
        </div>
    `).join('');
}

// Load featured courses
async function loadFeaturedCourses() {
    const courseGrid = document.getElementById('featuredCourses');
    if (!courseGrid) return;
    
    try {
        // Try to fetch from API first
        const response = await fetch(API_ENDPOINTS.featuredCourses);
        const data = await response.json();
        
        if (data.success && data.data.length > 0) {
            displayCourses(data.data, courseGrid);
        } else {
            // Fallback to sample data
            displayCourses(SAMPLE_COURSES, courseGrid);
        }
    } catch (error) {
        console.log('Using sample data:', error);
        displayCourses(SAMPLE_COURSES, courseGrid);
    }
}

// Display courses in grid
function displayCourses(courses, container) {
    if (!container) return;
    
    container.innerHTML = courses.map(course => `
        <div class="course-card fade-in">
            ${course.badge ? `<span class="course-badge ${course.badge.toLowerCase()}">${course.badge}</span>` : ''}
            <div class="course-image">
                <img src="${course.thumbnail || 'https://via.placeholder.com/300x200'}" alt="${course.title}">
                <div class="preview-btn" onclick="previewCourse('${course._id}')">
                    <i class="fas fa-play"></i>
                </div>
            </div>
            <div class="course-content">
                <h3 class="course-title">
                    <a href="/pages/course-detail.html?id=${course._id}">${course.title}</a>
                </h3>
                <div class="course-instructor">
                    <img src="${course.instructor?.profilePicture || 'https://via.placeholder.com/24'}" alt="${course.instructor?.name}">
                    <span>${course.instructor?.name || 'Unknown'}</span>
                </div>
                <div class="course-rating">
                    <div class="stars">
                        ${generateStars(course.averageRating || 0)}
                    </div>
                    <span class="rating-number">${(course.averageRating || 0).toFixed(1)}</span>
                    <span class="review-count">(${(course.totalRatings || 0).toLocaleString()} reviews)</span>
                </div>
                <div class="course-meta">
                    <span><i class="far fa-clock"></i> ${course.totalDuration || 0} hours</span>
                    <span><i class="far fa-file-video"></i> ${course.totalLectures || 0} lectures</span>
                    <span><i class="fas fa-users"></i> ${(course.enrolledStudents?.length || 0).toLocaleString()} students</span>
                </div>
                <div class="course-price-section">
                    <div class="course-price">
                        <span class="current-price">${currencyFormatter.format(course.price || 0)}</span>
                        ${course.mrp ? `
                            <span class="original-price">${currencyFormatter.format(course.mrp)}</span>
                            <span class="discount-badge">${calculateDiscount(course.mrp, course.price)}% OFF</span>
                        ` : ''}
                    </div>
                </div>
                <div class="course-footer">
                    <span class="badge badge-primary">${course.level || 'All Levels'}</span>
                    <button class="btn btn-primary btn-small" onclick="enrollCourse('${course._id}')">
                        Enroll Now
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Load instructors
function loadInstructors() {
    const instructorGrid = document.getElementById('instructorGrid');
    if (!instructorGrid) return;
    
    instructorGrid.innerHTML = SAMPLE_INSTRUCTORS.map(instructor => `
        <div class="instructor-card">
            <div class="instructor-image">
                <img src="${instructor.profilePicture}" alt="${instructor.name}">
            </div>
            <div class="instructor-info">
                <h3>${instructor.name}</h3>
                <p>${instructor.title}</p>
                <div class="instructor-stats">
                    <span><i class="fas fa-users"></i> ${(instructor.students / 1000).toFixed(1)}K</span>
                    <span><i class="fas fa-book"></i> ${instructor.courses} courses</span>
                    <span><i class="fas fa-star" style="color: #ffc107;"></i> ${instructor.rating}</span>
                </div>
                <button class="btn btn-outline btn-small" onclick="viewInstructor('${instructor._id}')">View Profile</button>
            </div>
        </div>
    `).join('');
}

// Generate star ratings
function generateStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    return stars;
}

// Format numbers (e.g., 15234 -> 15.2K)
function formatNumber(num) {
    if (num >= 100000) {
        return (num / 100000).toFixed(1) + 'L';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Calculate discount percentage
function calculateDiscount(original, current) {
    return Math.round(((original - current) / original) * 100);
}

// Filter by category
function filterByCategory(category) {
    window.location.href = `/pages/courses.html?category=${encodeURIComponent(category)}`;
}

// View instructor profile
function viewInstructor(instructorId) {
    window.location.href = `/pages/instructor.html?id=${instructorId}`;
}

// Preview course
function previewCourse(courseId) {
    // Open course preview modal or video
    console.log('Preview course:', courseId);
    showNotification('Course preview coming soon!', 'info');
}

// Enroll in course
function enrollCourse(courseId) {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = `/pages/login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
        return;
    }
    window.location.href = `/pages/checkout.html?course=${courseId}`;
}

// Search courses from home
function searchHomeCourses() {
    const searchTerm = document.getElementById('homeSearchInput').value;
    if (searchTerm.trim()) {
        window.location.href = `/pages/courses.html?search=${encodeURIComponent(searchTerm)}`;
    }
}

// Toggle mobile menu
function toggleMenu() {
    const navMenu = document.getElementById('navMenu');
    navMenu.classList.toggle('active');
}

// Toggle user dropdown
function toggleDropdown() {
    const dropdown = document.getElementById('dropdownMenu');
    dropdown.classList.toggle('show');
}

// Close dropdown when clicking outside
window.onclick = function(event) {
    if (!event.target.matches('.user-profile') && !event.target.matches('.user-profile *')) {
        const dropdowns = document.getElementsByClassName('dropdown-menu');
        for (let i = 0; i < dropdowns.length; i++) {
            if (dropdowns[i].classList.contains('show')) {
                dropdowns[i].classList.remove('show');
            }
        }
    }
}

// Check authentication status
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const userNameDisplay = document.getElementById('userNameDisplay');
    const profileImage = document.getElementById('profileImage');
    
    if (token && user) {
        authButtons.style.display = 'none';
        userMenu.style.display = 'block';
        userNameDisplay.textContent = user.name.split(' ')[0];
        if (user.profilePicture) {
            profileImage.src = user.profilePicture;
        }
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Show notification
function showNotification(message, type = 'success') {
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
    notification.style.animation = 'slideIn 0.3s ease';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

// Initialize event listeners
function initEventListeners() {
    // Add any global event listeners here
}

// Check if user just logged in and show welcome message
document.addEventListener('DOMContentLoaded', function() {
    // Check if user just logged in (you can use session storage for this)
    const justLoggedIn = sessionStorage.getItem('justLoggedIn');
    if (justLoggedIn) {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            showNotification(`Welcome back, ${user.name}!`, 'success');
        }
        sessionStorage.removeItem('justLoggedIn');
    }
    
    // Your existing initialization code...
});

// Override showNotification if not exists
if (!window.showNotification) {
    window.showNotification = function(message, type = 'success') {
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
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    };
}