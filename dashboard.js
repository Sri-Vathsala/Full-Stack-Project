// Add this function to load streak data
function loadStreakData() {
    // Get streak from localStorage or API
    const user = JSON.parse(localStorage.getItem('user'));
    const streak = user?.loginStreak || 7; // Default to 7 for demo
    
    // Update streak displays
    updateStreakDisplay(streak);
    
    // Generate streak calendar
    generateStreakCalendar(streak);
    
    // Update streak milestones
    updateStreakMilestones(streak);
    
    // Update streak progress
    updateStreakProgress(streak);
}

// Update all streak displays
function updateStreakDisplay(streak) {
    const streakCountElements = document.querySelectorAll('.streak-count, #currentStreak');
    streakCountElements.forEach(el => {
        if (el) el.textContent = streak;
    });
    
    // Update streak tip
    const streakTip = document.getElementById('streakTipDays');
    if (streakTip) streakTip.textContent = streak;
    
    // Set longest streak (you can get this from API)
    const longestStreak = document.getElementById('longestStreak');
    if (longestStreak) {
        const savedLongest = localStorage.getItem('longestStreak');
        longestStreak.textContent = savedLongest || Math.max(streak, 15);
    }
    
    // Set total active days
    const totalDays = document.getElementById('totalActiveDays');
    if (totalDays) {
        const savedTotal = localStorage.getItem('totalActiveDays');
        totalDays.textContent = savedTotal || 45;
    }
}

// Generate streak calendar
function generateStreakCalendar(currentStreak) {
    const calendar = document.getElementById('streakCalendar');
    if (!calendar) return;
    
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date();
    const dayOfWeek = today.getDay();
    
    // Generate last 30 days of streak data
    const streakData = generateStreakData(currentStreak);
    
    let calendarHTML = '';
    
    // Create 6 rows (weeks) of 7 days
    for (let week = 0; week < 6; week++) {
        for (let day = 0; day < 7; day++) {
            const dayIndex = week * 7 + day;
            const date = new Date();
            date.setDate(date.getDate() - (35 - dayIndex)); // Show last 35 days
            
            const dayName = days[date.getDay()];
            const dayNumber = date.getDate();
            const month = date.getMonth() + 1;
            
            // Determine if this day was active
            const isActive = streakData[dayIndex]?.active || false;
            const isToday = dayIndex === 34; // Last day is today
            const isFuture = dayIndex > 34; // Future days
            
            let statusClass = 'future';
            if (isToday) statusClass = 'active';
            else if (isActive) statusClass = 'completed';
            else if (!isFuture && !isActive) statusClass = 'missed';
            
            calendarHTML += `
                <div class="calendar-day">
                    <div class="day-name">${dayName}</div>
                    <div class="day-circle ${statusClass}" 
                         title="${date.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}">
                        ${dayNumber}
                    </div>
                </div>
            `;
        }
    }
    
    calendar.innerHTML = calendarHTML;
}

// Generate sample streak data (replace with actual API data)
function generateStreakData(currentStreak) {
    const data = [];
    const today = new Date();
    
    // Generate data for last 35 days
    for (let i = 0; i < 35; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (34 - i));
        
        // Simulate streak pattern: active for last 'currentStreak' days
        const daysAgo = 34 - i;
        const isActive = daysAgo < currentStreak;
        
        data.push({
            date: date,
            active: isActive,
            minutes: isActive ? Math.floor(Math.random() * 60) + 30 : 0
        });
    }
    
    return data;
}

// Update streak milestones
function updateStreakMilestones(streak) {
    const milestones = {
        7: document.getElementById('milestone7'),
        15: document.getElementById('milestone15'),
        30: document.getElementById('milestone30'),
        60: document.getElementById('milestone60'),
        100: document.getElementById('milestone100')
    };
    
    // Add reached class to milestones achieved
    Object.keys(milestones).forEach(threshold => {
        if (milestones[threshold]) {
            if (streak >= parseInt(threshold)) {
                milestones[threshold].classList.add('reached');
            } else {
                milestones[threshold].classList.remove('reached');
            }
        }
    });
}

// Update streak progress
function updateStreakProgress(streak) {
    const monthlyGoal = 30; // 30 days in a month
    const progressPercent = Math.min((streak / monthlyGoal) * 100, 100);
    
    // Update progress bar
    const progressFill = document.getElementById('streakProgressFill');
    const progressPercentEl = document.getElementById('monthlyProgress');
    const streakMessage = document.getElementById('streakMessage');
    
    if (progressFill) {
        progressFill.style.width = `${progressPercent}%`;
    }
    
    if (progressPercentEl) {
        progressPercentEl.textContent = `${Math.round(progressPercent)}%`;
    }
    
    // Update motivational message
    if (streakMessage) {
        const daysLeft = monthlyGoal - streak;
        if (streak >= monthlyGoal) {
            streakMessage.innerHTML = `
                <i class="fas fa-trophy" style="color: #f59e0b;"></i>
                Congratulations! You've achieved your monthly goal! 🎉
            `;
        } else if (daysLeft <= 3) {
            streakMessage.innerHTML = `
                <i class="fas fa-rocket" style="color: #4f46e5;"></i>
                Almost there! Just ${daysLeft} more day${daysLeft > 1 ? 's' : ''} to reach your monthly goal!
            `;
        } else {
            streakMessage.innerHTML = `
                <i class="fas fa-info-circle"></i>
                You're ${daysLeft} days away from your monthly goal. Keep going! 💪
            `;
        }
    }
}

// Function to check and update streak (call this when user logs in or studies)
function checkAndUpdateStreak() {
    const lastLogin = localStorage.getItem('lastLoginDate');
    const today = new Date().toDateString();
    
    if (lastLogin !== today) {
        // User logged in on a new day
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            // Check if yesterday was logged
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastLogin === yesterday.toDateString()) {
                // Consecutive day
                user.loginStreak = (user.loginStreak || 0) + 1;
            } else {
                // Streak broken
                user.loginStreak = 1;
            }
            
            // Update longest streak if needed
            const longestStreak = parseInt(localStorage.getItem('longestStreak') || '0');
            if (user.loginStreak > longestStreak) {
                localStorage.setItem('longestStreak', user.loginStreak);
            }
            
            // Update total active days
            const totalDays = parseInt(localStorage.getItem('totalActiveDays') || '0');
            localStorage.setItem('totalActiveDays', totalDays + 1);
            
            // Save updated user
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('lastLoginDate', today);
            
            // Update display
            loadStreakData();
        }
    }
}

// Modify your existing loadDashboard function to include streak data
async function loadDashboard() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/pages/login.html';
        return;
    }
    
    try {
        // Show loading states
        showLoading();
        
        // Check and update streak
        checkAndUpdateStreak();
        
        // Load streak data
        loadStreakData();
        
        // Load user data
        await loadUserData(token);
        
        // Load popular categories
        loadPopularCategories();
        
        // Load featured courses
        await loadFeaturedCourses();
        
        // Load recent activity
        loadRecentActivity();
        
        // Load weekly progress chart
        loadProgressChart();
        
        // Hide loading states
        hideLoading();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showNotification('Failed to load dashboard data', 'danger');
        hideLoading();
    }
}

// Add streak reset function (for testing)
function resetStreak() {
    if (confirm('Reset your learning streak? This cannot be undone.')) {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            user.loginStreak = 0;
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('lastLoginDate', new Date().toDateString());
            loadStreakData();
            showNotification('Streak reset successfully', 'info');
        }
    }
}

// Add streak test function (for development)
function addTestStreakDay() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        user.loginStreak = (user.loginStreak || 0) + 1;
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('lastLoginDate', new Date().toDateString());
        
        // Update longest streak
        const longestStreak = parseInt(localStorage.getItem('longestStreak') || '0');
        if (user.loginStreak > longestStreak) {
            localStorage.setItem('longestStreak', user.loginStreak);
        }
        
        // Update total days
        const totalDays = parseInt(localStorage.getItem('totalActiveDays') || '0');
        localStorage.setItem('totalActiveDays', totalDays + 1);
        
        loadStreakData();
        showNotification('Streak updated! +1 day', 'success');
    }
}

// Initialize streak on page load
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('dashboard.html')) {
        loadDashboard();
    }
});

// Dashboard JavaScript

// Load dashboard data
async function loadDashboard() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/pages/login.html';
        return;
    }
    
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            document.getElementById('userName').textContent = user.name;
            document.getElementById('userNameDisplay').textContent = user.name.split(' ')[0];
            document.getElementById('streakCount').textContent = user.streak || 0;
            document.getElementById('enrolledCount').textContent = user.enrolledCourses?.length || 0;
        }
        
        // Load sample enrolled courses
        loadEnrolledCourses();
        
        // Load recent certificates
        loadRecentCertificates();
        
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Load enrolled courses
function loadEnrolledCourses() {
    const container = document.getElementById('enrolledCourses');
    if (!container) return;
    
    const courses = [
        { title: 'Web Development Bootcamp', instructor: 'Amit Sharma', progress: 65, thumbnail: 'https://via.placeholder.com/100x70' }
    ];
    
    container.innerHTML = courses.map(course => `
        <div class="course-progress-card">
            <img src="${course.thumbnail}" alt="${course.title}">
            <div class="progress-info">
                <h4>${course.title}</h4>
                <p>Instructor: ${course.instructor}</p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${course.progress}%"></div>
                </div>
                <button class="btn btn-primary btn-small" onclick="continueLearning('1')">Continue Learning</button>
            </div>
        </div>
    `).join('');
}

// Load recent certificates
function loadRecentCertificates() {
    const container = document.getElementById('recentCertificates');
    if (!container) return;
    
    container.innerHTML = '<p class="text-muted">No certificates yet. Complete courses to earn certificates!</p>';
}

// Continue learning
function continueLearning(courseId) {
    window.location.href = `/pages/course-player.html?id=${courseId}`;
}

// Show create course form
function showCreateCourseForm() {
    const form = document.getElementById('createCourseForm');
    const btn = document.getElementById('createCourseBtn');
    if (form) form.style.display = 'block';
    if (btn) btn.style.display = 'none';
}

// Hide create course form
function hideCreateCourseForm() {
    const form = document.getElementById('createCourseForm');
    const btn = document.getElementById('createCourseBtn');
    if (form) form.style.display = 'none';
    if (btn) btn.style.display = 'block';
}

// Create course
async function createCourse(event) {
    event.preventDefault();
    showNotification('Course creation coming soon!', 'info');
}

console.log('✅ dashboard.js loaded');

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('dashboard.html')) {
        loadDashboard();
    }
});