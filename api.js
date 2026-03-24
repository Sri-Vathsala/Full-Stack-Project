// API Helper Functions

// Base API call function
async function apiCall(url, method = 'GET', data = null, token = null) {
    const headers = {
        'Content-Type': 'application/json'
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const options = {
        method,
        headers
    };
    
    if (data) {
        options.body = JSON.stringify(data);
    }
    
    try {
        const response = await fetch(url, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || 'Something went wrong');
        }
        
        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Auth APIs
async function registerUser(userData) {
    return apiCall(API_ENDPOINTS.register, 'POST', userData);
}

async function loginUser(credentials) {
    return apiCall(API_ENDPOINTS.login, 'POST', credentials);
}

async function getCurrentUser(token) {
    return apiCall(API_ENDPOINTS.me, 'GET', null, token);
}

async function updateUserProfile(profileData, token) {
    return apiCall(API_ENDPOINTS.profile, 'PUT', profileData, token);
}

// Course APIs
async function getCourses(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${API_ENDPOINTS.courses}?${queryString}` : API_ENDPOINTS.courses;
    return apiCall(url);
}

async function getFeaturedCourses() {
    return apiCall(API_ENDPOINTS.featuredCourses);
}

async function getCourseById(courseId) {
    return apiCall(API_ENDPOINTS.courseDetails(courseId));
}

async function enrollInCourse(courseId, token) {
    return apiCall(API_ENDPOINTS.enrollCourse(courseId), 'POST', null, token);
}

async function rateCourse(courseId, ratingData, token) {
    return apiCall(API_ENDPOINTS.rateCourse(courseId), 'POST', ratingData, token);
}

// Progress APIs
async function trackProgress(progressData, token) {
    return apiCall(API_ENDPOINTS.trackProgress, 'POST', progressData, token);
}

async function getDailyProgress(token) {
    return apiCall(API_ENDPOINTS.dailyProgress, 'GET', null, token);
}

// Assignment APIs
async function getAssignments(courseId, token) {
    const url = courseId ? `${API_ENDPOINTS.assignments}?course=${courseId}` : API_ENDPOINTS.assignments;
    return apiCall(url, 'GET', null, token);
}

async function submitAssignment(assignmentId, submissionData, token) {
    return apiCall(API_ENDPOINTS.submitAssignment(assignmentId), 'POST', submissionData, token);
}

// Certificate APIs
async function getCertificates(token) {
    return apiCall(API_ENDPOINTS.certificates, 'GET', null, token);
}

async function verifyCertificate(certificateId) {
    return apiCall(API_ENDPOINTS.verifyCertificate(certificateId));
}

// Helper functions
function handleApiError(error) {
    console.error('API Error:', error);
    showNotification(error.message || 'An error occurred', 'danger');
}

function getAuthToken() {
    return localStorage.getItem('token');
}

function isAuthenticated() {
    return !!localStorage.getItem('token');
}

function getCurrentUserFromStorage() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}