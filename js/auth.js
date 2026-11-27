// Authentication Module
// Handles login, registration, and session management

// Initialize default admin account
function initializeApp() {
    // Check if admin exists, if not create default admin
    const users = getUsers();
    const admins = users.filter(u => u.role === 'transporter' && u.approved);
    
    if (admins.length === 0) {
        // Create default admin account
        const defaultAdmin = {
            id: generateId(),
            userId: 'admin',
            password: 'admin',
            role: 'transporter',
            name: 'Admin',
            phone: '0000000000',
            alternatePhone: '',
            email: 'admin@hanuman.com',
            approved: true,
            isAdmin: true,
            createdAt: new Date().toISOString()
        };
        users.push(defaultAdmin);
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    // Check if user is already logged in
    const currentUser = getCurrentUser();
    if (currentUser) {
        navigateToDashboard(currentUser);
    }
}

// Helper Functions
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

function saveUser(user) {
    const users = getUsers();
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
}

function updateUser(updatedUser) {
    const users = getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

function getCurrentUser() {
    const userJson = sessionStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

function setCurrentUser(user) {
    sessionStorage.setItem('currentUser', JSON.stringify(user));
}

function clearCurrentUser() {
    sessionStorage.removeItem('currentUser');
}

// User Login Handler
function handleUserLogin(event) {
    event.preventDefault();
    
    const userId = document.getElementById('user-id').value.trim();
    const password = document.getElementById('user-password').value;
    
    const users = getUsers();
    const user = users.find(u => 
        u.role === 'user' && 
        u.userId === userId && 
        u.password === password
    );
    
    if (!user) {
        showToast('Invalid credentials!', 'error');
        return;
    }
    
    if (!user.approved) {
        showToast('Your account is pending admin approval', 'warning');
        return;
    }
    
    setCurrentUser(user);
    showToast('Login successful!', 'success');
    setTimeout(() => {
        showPage('user-dashboard');
        loadUserDashboard();
    }, 1000);
}

// Transporter Login Handler
function handleTransporterLogin(event) {
    event.preventDefault();
    
    const userId = document.getElementById('transporter-id').value.trim();
    const password = document.getElementById('transporter-password').value;
    
    const users = getUsers();
    const user = users.find(u => 
        u.role === 'transporter' && 
        u.userId === userId && 
        u.password === password
    );
    
    if (!user) {
        showToast('Invalid credentials!', 'error');
        return;
    }
    
    if (!user.approved) {
        showToast('Your account is pending admin approval', 'warning');
        return;
    }
    
    setCurrentUser(user);
    showToast('Login successful!', 'success');
    setTimeout(() => {
        showPage('transporter-dashboard');
        loadTransporterDashboard();
    }, 1000);
}

// Auto Driver Login Handler
function handleAutoDriverLogin(event) {
    event.preventDefault();
    
    const phone = document.getElementById('autodriver-phone').value.trim();
    const password = document.getElementById('autodriver-password').value;
    
    const users = getUsers();
    const user = users.find(u => 
        u.role === 'autodriver' && 
        u.phone === phone && 
        u.password === password
    );
    
    if (!user) {
        showToast('Invalid credentials!', 'error');
        return;
    }
    
    if (!user.approved) {
        showToast('Your account is pending admin approval', 'warning');
        return;
    }
    
    setCurrentUser(user);
    showToast('Login successful!', 'success');
    setTimeout(() => {
        showPage('autodriver-dashboard');
        loadAutoDriverDashboard();
    }, 1000);
}

// Transporter Registration Handler
function handleTransporterRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('trans-name').value.trim();
    const phone = document.getElementById('trans-phone').value.trim();
    const alternatePhone = document.getElementById('trans-alt-phone').value.trim();
    const email = document.getElementById('trans-email').value.trim();
    const password = document.getElementById('trans-password').value;
    const confirmPassword = document.getElementById('trans-confirm-password').value;
    
    // Validation
    if (password !== confirmPassword) {
        showToast('Passwords do not match!', 'error');
        return;
    }
    
    // Generate unique user ID
    const userId = 'T' + Date.now().toString().slice(-8);
    
    // Check if user ID already exists
    const users = getUsers();
    if (users.some(u => u.userId === userId)) {
        showToast('Please try again', 'error');
        return;
    }
    
    // Create new transporter account
    const newUser = {
        id: generateId(),
        userId: userId,
        password: password,
        role: 'transporter',
        name: name,
        phone: phone,
        alternatePhone: alternatePhone,
        email: email,
        approved: false,
        isAdmin: false,
        createdAt: new Date().toISOString()
    };
    
    saveUser(newUser);
    showToast(`Account created! Your User ID is: ${userId}. Please wait for admin approval.`, 'success');
    
    setTimeout(() => {
        document.getElementById('transporter-register-form').reset();
        showPage('transporter-login-page');
    }, 3000);
}

// User Registration Handler
function handleUserRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('user-name').value.trim();
    const firmName = document.getElementById('user-firm').value.trim();
    const phone = document.getElementById('user-phone').value.trim();
    const email = document.getElementById('user-email').value.trim();
    const address = document.getElementById('user-address').value.trim();
    const userId = document.getElementById('user-reg-id').value.trim();
    const password = document.getElementById('user-reg-password').value;
    const confirmPassword = document.getElementById('user-reg-confirm-password').value;
    
    // Get selected products
    const productCheckboxes = document.querySelectorAll('input[name="product"]:checked');
    const products = Array.from(productCheckboxes).map(cb => {
        if (cb.value === 'Others') {
            const othersInput = document.getElementById('product-others-input').value.trim();
            return othersInput ? `Others: ${othersInput}` : 'Others';
        }
        return cb.value;
    });
    
    if (products.length === 0) {
        showToast('Please select at least one product type', 'error');
        return;
    }
    
    // Get selected payment type
    const paymentRadio = document.querySelector('input[name="payment"]:checked');
    if (!paymentRadio) {
        showToast('Please select a payment type', 'error');
        return;
    }
    const paymentType = paymentRadio.value;
    
    // Validation
    if (password !== confirmPassword) {
        showToast('Passwords do not match!', 'error');
        return;
    }
    
    // Check if user ID already exists
    const users = getUsers();
    if (users.some(u => u.userId === userId)) {
        showToast('User ID already exists!', 'error');
        return;
    }
    
    // Create new user account
    const newUser = {
        id: generateId(),
        userId: userId,
        password: password,
        role: 'user',
        name: name,
        firmName: firmName,
        phone: phone,
        email: email,
        address: address,
        products: products,
        paymentType: paymentType,
        approved: false,
        createdAt: new Date().toISOString()
    };
    
    saveUser(newUser);
    showToast('Account created! Please wait for admin approval.', 'success');
    
    setTimeout(() => {
        document.getElementById('user-register-form').reset();
        showPage('user-login-page');
    }, 2000);
}

// Auto Driver Registration Handler
function handleAutoDriverRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('driver-name').value.trim();
    const phone = document.getElementById('driver-phone').value.trim();
    const password = document.getElementById('driver-password').value;
    const confirmPassword = document.getElementById('driver-confirm-password').value;
    
    // Validation
    if (password !== confirmPassword) {
        showToast('Passcodes do not match!', 'error');
        return;
    }
    
    // Check if phone number already exists
    const users = getUsers();
    if (users.some(u => u.phone === phone && u.role === 'autodriver')) {
        showToast('Phone number already registered!', 'error');
        return;
    }
    
    // Create new auto driver account
    const newUser = {
        id: generateId(),
        userId: phone, // Phone is used as user ID
        password: password,
        role: 'autodriver',
        name: name,
        phone: phone,
        approved: false,
        createdAt: new Date().toISOString()
    };
    
    saveUser(newUser);
    showToast('Account created! Please wait for admin approval.', 'success');
    
    setTimeout(() => {
        document.getElementById('autodriver-register-form').reset();
        showPage('autodriver-login-page');
    }, 2000);
}

// Logout Handler
function logout() {
    clearCurrentUser();
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        showPage('landing-page');
    }, 1000);
}

// Navigate to appropriate dashboard
function navigateToDashboard(user) {
    if (user.role === 'user') {
        showPage('user-dashboard');
        loadUserDashboard();
    } else if (user.role === 'autodriver') {
        showPage('autodriver-dashboard');
        loadAutoDriverDashboard();
    } else if (user.role === 'transporter') {
        showPage('transporter-dashboard');
        loadTransporterDashboard();
    }
}

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', initializeApp);
