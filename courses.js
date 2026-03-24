// Courses Page JavaScript

// Load courses on courses page
async function loadCourses() {
    const courseGrid = document.getElementById('coursesGrid');
    const loadingSpinner = document.getElementById('loadingSpinner');
    const filterSidebar = document.getElementById('filterSidebar');
    
    if (!courseGrid) return;
    
    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const category = urlParams.get('category');
    const level = urlParams.get('level');
    const language = urlParams.get('language');
    const search = urlParams.get('search');
    const minPrice = urlParams.get('minPrice');
    const maxPrice = urlParams.get('maxPrice');
    const rating = urlParams.get('rating');
    const sort = urlParams.get('sort') || 'popularity';
    const page = urlParams.get('page') || 1;
    
    try {
        // Show loading
        loadingSpinner.style.display = 'block';
        courseGrid.innerHTML = '';
        
        // Build query string
        const queryParams = new URLSearchParams();
        if (category) queryParams.append('category', category);
        if (level) queryParams.append('level', level);
        if (language) queryParams.append('language', language);
        if (search) queryParams.append('search', search);
        if (minPrice) queryParams.append('minPrice', minPrice);
        if (maxPrice) queryParams.append('maxPrice', maxPrice);
        if (rating) queryParams.append('rating', rating);
        queryParams.append('sort', sort);
        queryParams.append('page', page);
        queryParams.append('limit', 12);
        
        // Try to fetch from API
        const response = await fetch(`${API_ENDPOINTS.courses}?${queryParams.toString()}`);
        const data = await response.json();
        
        // Hide loading
        loadingSpinner.style.display = 'none';
        
        if (data.success) {
            displayCourses(data.data, courseGrid);
            displayPagination(data);
            updateActiveFilters({ category, level, language, minPrice, maxPrice, rating, search });
            updateResultsCount(data.total);
        } else {
            // Fallback to filtered sample data
            const filteredCourses = filterSampleCourses({ category, level, language, search, minPrice, maxPrice, rating });
            displayCourses(filteredCourses, courseGrid);
            updateResultsCount(filteredCourses.length);
            loadingSpinner.style.display = 'none';
        }
    } catch (error) {
        console.error('Error loading courses:', error);
        // Fallback to sample data
        const filteredCourses = filterSampleCourses({ category, level, language, search, minPrice, maxPrice, rating });
        displayCourses(filteredCourses, courseGrid);
        updateResultsCount(filteredCourses.length);
        loadingSpinner.style.display = 'none';
    }
}

// Filter sample courses (fallback)
function filterSampleCourses(filters) {
    let filtered = [...SAMPLE_COURSES];
    
    if (filters.category) {
        const categories = filters.category.split(',');
        filtered = filtered.filter(c => categories.includes(c.category));
    }
    
    if (filters.level) {
        const levels = filters.level.split(',');
        filtered = filtered.filter(c => levels.includes(c.level));
    }
    
    if (filters.language) {
        const languages = filters.language.split(',');
        filtered = filtered.filter(c => languages.includes(c.language));
    }
    
    if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(c => 
            c.title.toLowerCase().includes(searchLower) || 
            c.category.toLowerCase().includes(searchLower)
        );
    }
    
    if (filters.minPrice) {
        filtered = filtered.filter(c => c.price >= parseInt(filters.minPrice));
    }
    
    if (filters.maxPrice) {
        filtered = filtered.filter(c => c.price <= parseInt(filters.maxPrice));
    }
    
    if (filters.rating) {
        filtered = filtered.filter(c => c.averageRating >= parseFloat(filters.rating));
    }
    
    return filtered;
}

// Update results count
function updateResultsCount(count) {
    const resultsElement = document.getElementById('totalCourses');
    if (resultsElement) {
        resultsElement.textContent = count;
    }
}

// Update active filters display
function updateActiveFilters(filters) {
    const container = document.getElementById('activeFilters');
    if (!container) return;
    
    const activeFilters = [];
    
    if (filters.category) {
        filters.category.split(',').forEach(cat => {
            activeFilters.push({ type: 'category', value: cat, label: `Category: ${cat}` });
        });
    }
    
    if (filters.level) {
        filters.level.split(',').forEach(lev => {
            activeFilters.push({ type: 'level', value: lev, label: `Level: ${lev}` });
        });
    }
    
    if (filters.language) {
        filters.language.split(',').forEach(lang => {
            activeFilters.push({ type: 'language', value: lang, label: `Language: ${lang}` });
        });
    }
    
    if (filters.minPrice || filters.maxPrice) {
        activeFilters.push({ 
            type: 'price', 
            value: `${filters.minPrice || 0}-${filters.maxPrice || 20000}`, 
            label: `Price: ₹${filters.minPrice || 0} - ₹${filters.maxPrice || 20000}` 
        });
    }
    
    if (filters.rating) {
        activeFilters.push({ type: 'rating', value: filters.rating, label: `Rating: ${filters.rating}+` });
    }
    
    if (filters.search) {
        activeFilters.push({ type: 'search', value: filters.search, label: `Search: "${filters.search}"` });
    }
    
    if (activeFilters.length > 0) {
        container.innerHTML = activeFilters.map(filter => `
            <span class="filter-tag">
                ${filter.label}
                <i class="fas fa-times" onclick="removeFilter('${filter.type}', '${filter.value}')"></i>
            </span>
        `).join('');
        container.style.display = 'flex';
    } else {
        container.style.display = 'none';
    }
}

// Remove a filter
function removeFilter(type, value) {
    const urlParams = new URLSearchParams(window.location.search);
    
    if (type === 'category' || type === 'level' || type === 'language') {
        const currentValues = urlParams.get(type)?.split(',') || [];
        const newValues = currentValues.filter(v => v !== value);
        if (newValues.length > 0) {
            urlParams.set(type, newValues.join(','));
        } else {
            urlParams.delete(type);
        }
    } else if (type === 'price') {
        urlParams.delete('minPrice');
        urlParams.delete('maxPrice');
    } else {
        urlParams.delete(type);
    }
    
    urlParams.set('page', '1');
    window.location.search = urlParams.toString();
}

// Clear all filters
function clearAllFilters() {
    window.location.search = '';
}

// Display pagination
function displayPagination(data) {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    if (data.pages <= 1) {
        pagination.innerHTML = '';
        return;
    }
    
    let html = '<div class="pagination">';
    
    // Previous button
    if (data.page > 1) {
        html += `<button class="btn btn-outline btn-small" onclick="changePage(${data.page - 1})">
            <i class="fas fa-chevron-left"></i> Previous
        </button>`;
    }
    
    // Page numbers
    for (let i = 1; i <= data.pages; i++) {
        if (i === 1 || i === data.pages || (i >= data.page - 2 && i <= data.page + 2)) {
            html += `<button class="btn ${i === data.page ? 'btn-primary' : 'btn-outline'} btn-small" 
                onclick="changePage(${i})">${i}</button>`;
        } else if (i === data.page - 3 || i === data.page + 3) {
            html += '<span class="pagination-dots">...</span>';
        }
    }
    
    // Next button
    if (data.page < data.pages) {
        html += `<button class="btn btn-outline btn-small" onclick="changePage(${data.page + 1})">
            Next <i class="fas fa-chevron-right"></i>
        </button>`;
    }
    
    html += '</div>';
    pagination.innerHTML = html;
}

// Change page
function changePage(page) {
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('page', page);
    window.location.search = urlParams.toString();
}

// Apply filters
function applyFilter() {
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked')).map(cb => cb.value);
    const selectedLevels = Array.from(document.querySelectorAll('input[name="level"]:checked')).map(cb => cb.value);
    const selectedLanguages = Array.from(document.querySelectorAll('input[name="language"]:checked')).map(cb => cb.value);
    const rating = document.querySelector('input[name="rating"]:checked')?.value;
    const minPrice = document.getElementById('priceMin')?.value;
    const maxPrice = document.getElementById('priceMax')?.value;
    const search = document.getElementById('searchInput')?.value;
    
    const params = new URLSearchParams();
    
    if (selectedCategories.length) params.append('category', selectedCategories.join(','));
    if (selectedLevels.length) params.append('level', selectedLevels.join(','));
    if (selectedLanguages.length) params.append('language', selectedLanguages.join(','));
    if (rating) params.append('rating', rating);
    if (minPrice && minPrice !== '0') params.append('minPrice', minPrice);
    if (maxPrice && maxPrice !== '20000') params.append('maxPrice', maxPrice);
    if (search) params.append('search', search);
    
    params.append('page', '1');
    
    window.location.search = params.toString();
}

// Sort courses
function sortCourses() {
    const sortBy = document.getElementById('sortBy').value;
    const urlParams = new URLSearchParams(window.location.search);
    urlParams.set('sort', sortBy);
    urlParams.set('page', '1');
    window.location.search = urlParams.toString();
}

// Update price range display
function updatePriceRange() {
    const min = document.getElementById('priceMin').value;
    const max = document.getElementById('priceMax').value;
    
    if (parseInt(min) > parseInt(max)) {
        document.getElementById('priceMin').value = max;
        document.getElementById('priceMax').value = min;
    }
    
    document.getElementById('minPriceValue').textContent = document.getElementById('priceMin').value;
    document.getElementById('maxPriceValue').textContent = document.getElementById('priceMax').value;
}

// Toggle filters sidebar on mobile
function toggleFilters() {
    const sidebar = document.getElementById('filtersSidebar');
    sidebar.classList.toggle('active');
}

// Initialize courses page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('courses.html')) {
        loadCourses();
        
        // Set up price range inputs
        const priceMin = document.getElementById('priceMin');
        const priceMax = document.getElementById('priceMax');
        
        if (priceMin && priceMax) {
            priceMin.addEventListener('input', updatePriceRange);
            priceMax.addEventListener('input', updatePriceRange);
        }
        
        // Set up search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    applyFilter();
                }
            });
        }
    }
});