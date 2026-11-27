// Main JavaScript Module
// Utility functions and page navigation

// Page Navigation
function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show selected page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        
        // Scroll to top
        window.scrollTo(0, 0);
    }
}

// Toast Notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// Toggle "Others" product input
function toggleOthersInput() {
    const checkbox = document.getElementById('product-others-checkbox');
    const input = document.getElementById('product-others-input');
    
    if (checkbox.checked) {
        input.style.display = 'block';
        input.required = true;
    } else {
        input.style.display = 'none';
        input.required = false;
        input.value = '';
    }
}

// Get Current Location
function getCurrentLocation() {
    const addressField = document.getElementById('user-address');
    
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser', 'error');
        return;
    }
    
    showToast('Getting your location...', 'info');
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            try {
                // Use reverse geocoding to get address
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
                const data = await response.json();
                
                if (data && data.display_name) {
                    addressField.value = data.display_name;
                    showToast('Location retrieved successfully!', 'success');
                } else {
                    addressField.value = `Latitude: ${lat}, Longitude: ${lon}`;
                    showToast('Location coordinates retrieved', 'success');
                }
            } catch (error) {
                console.error('Geocoding error:', error);
                addressField.value = `Latitude: ${lat}, Longitude: ${lon}`;
                showToast('Location coordinates retrieved', 'success');
            }
        },
        (error) => {
            let errorMsg = 'Unable to retrieve location';
            
            switch(error.code) {
                case error.PERMISSION_DENIED:
                    errorMsg = 'Location permission denied. Please enable location access.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMsg = 'Location information unavailable';
                    break;
                case error.TIMEOUT:
                    errorMsg = 'Location request timed out';
                    break;
            }
            
            showToast(errorMsg, 'error');
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
}

// Form validation helper
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return false;
    
    return form.checkValidity();
}

// Clear all form fields
function clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.reset();
    }
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

function getDateKey(dateInput = new Date()) {
    const date = new Date(dateInput);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getMonthKey(dateInput = new Date()) {
    const date = new Date(dateInput);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
}

function isToday(dateString) {
    if (!dateString) return false;
    return getDateKey(dateString) === getDateKey(new Date());
}

// Generate unique ID (duplicated here for accessibility)
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Get Orders (duplicated for accessibility)
function getOrders() {
    const orders = localStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
}

// Get Users (duplicated for accessibility)
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

// Prevent form submission on Enter key (except in textarea)
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && input.type !== 'submit') {
                e.preventDefault();
            }
        });
    });
});

// Handle browser back button
window.addEventListener('popstate', (event) => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showPage('landing-page');
    } else {
        navigateToDashboard(currentUser);
    }
});

// Prevent zoom on double tap (mobile)
let lastTouchEnd = 0;
document.addEventListener('touchend', (event) => {
    const now = (new Date()).getTime();
    if (now - lastTouchEnd <= 300) {
        event.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// Service Worker for PWA (optional enhancement)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(err => console.log('SW registration failed'));
    });
}

// Add to Home Screen prompt (PWA)
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    // You can show a custom install button here
});

// Check for updates periodically (for real-time feel)
function checkForUpdates() {
    // This would typically check with a server
    // For now, it just refreshes data from localStorage
    const currentPage = document.querySelector('.page.active');
    if (!currentPage) return;
    
    const pageId = currentPage.id;
    const currentUser = getCurrentUser();
    
    if (!currentUser) return;
    
    // Refresh current page data silently
    try {
        if (pageId === 'user-dashboard') {
            loadUserNotifications();
        } else if (pageId === 'autodriver-dashboard') {
            loadDriverOrders();
        } else if (pageId === 'transporter-dashboard') {
            const activeTab = document.querySelector('#transporter-dashboard .tabs .tab-btn.active');
            if (activeTab) {
                const tabText = activeTab.textContent.trim();
                if (tabText === 'Orders') {
                    loadAdminOrders();
                } else if (tabText === 'Reports') {
                    loadReportsTab();
                }
            }
        }
    } catch (error) {
        console.error('Update check error:', error);
    }
}

// Check for updates every 30 seconds
setInterval(checkForUpdates, 30000);

// Handle online/offline status
window.addEventListener('online', () => {
    showToast('Connection restored', 'success');
});

window.addEventListener('offline', () => {
    showToast('You are offline. Some features may not work.', 'warning');
});

// Log app version (for debugging)
console.log('Hanuman Parcel Service v1.0.0');
console.log('Initialized successfully');

// Export functions for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showPage,
        showToast,
        getCurrentLocation,
        validateForm,
        formatDate,
        generateId
    };
}
