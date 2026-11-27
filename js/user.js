// User Dashboard Module
// Handles user order placement and notifications

function loadUserDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'user') {
        showPage('landing-page');
        return;
    }
    
    // Display user info
    document.getElementById('user-firm-name').textContent = currentUser.firmName;
    
    // Load notifications
    loadUserNotifications();
}

function handlePlaceOrder(event) {
    event.preventDefault();
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const numArticles = parseInt(document.getElementById('num-articles').value);
    
    if (numArticles < 1) {
        showToast('Please enter a valid number of articles', 'error');
        return;
    }
    
    // Create new order
    const order = {
        id: generateId(),
        userId: currentUser.id,
        userName: currentUser.name,
        firmName: currentUser.firmName,
        phone: currentUser.phone,
        address: currentUser.address,
        products: currentUser.products,
        paymentType: currentUser.paymentType,
        numLots: numArticles,
        status: 'pending', // pending, accepted, picked
        acceptedBy: null,
        acceptedByName: null,
        acceptedByPhone: null,
        createdAt: new Date().toISOString(),
        acceptedAt: null,
        pickedAt: null,
        pickupOtp: null,
        otpVerifiedAt: null
    };
    
    // Save order
    const orders = getOrders();
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    showToast('Order placed successfully! Waiting for auto driver to accept.', 'success');
    document.getElementById('user-order-form').reset();
    
    // Reload notifications
    setTimeout(loadUserNotifications, 500);
}

function loadUserNotifications() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const orders = getOrders();
    const userOrders = orders.filter(o => o.userId === currentUser.id);
    
    const notificationsContainer = document.getElementById('order-notifications');
    notificationsContainer.innerHTML = '';
    
    if (userOrders.length === 0) {
        notificationsContainer.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>No orders yet. Place your first order above!</p>
            </div>
        `;
        return;
    }
    
    // Display latest orders with status
    userOrders.reverse().slice(0, 5).forEach(order => {
        let statusHtml = '';
        let statusClass = 'status-pending';
        
        if (order.status === 'pending') {
            statusHtml = '<span class="status-badge status-pending">Waiting for Driver</span>';
        } else if (order.status === 'accepted') {
            statusHtml = `
                <div class="notification">
                    <i class="fas fa-check-circle"></i>
                    <div class="notification-content">
                        <div class="notification-title">Order Accepted!</div>
                        <div class="notification-text">
                            ${order.acceptedByName} (${order.acceptedByPhone}) accepted your order.
                            OTP for pickup confirmation: <strong>${order.pickupOtp || 'Not Generated'}</strong>
                        </div>
                    </div>
                </div>
            `;
        } else if (order.status === 'picked') {
            statusHtml = '<span class="status-badge status-picked">Picked Up</span>';
        }
        
        const orderDate = new Date(order.createdAt).toLocaleString();
        
        const orderHtml = `
            <div class="card">
                <div class="order-header">
                    <div class="order-info">
                        <div class="firm-name">${order.numLots} LOT${order.numLots > 1 ? 'S' : ''}</div>
                        <div class="order-meta">${orderDate}</div>
                    </div>
                </div>
                ${statusHtml}
            </div>
        `;
        
        notificationsContainer.innerHTML += orderHtml;
    });
}

function getOrders() {
    const orders = localStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
}

// Auto-refresh notifications every 10 seconds
setInterval(() => {
    const currentPage = document.querySelector('.page.active');
    if (currentPage && currentPage.id === 'user-dashboard') {
        loadUserNotifications();
    }
}, 10000);
