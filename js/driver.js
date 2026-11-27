// Auto Driver Dashboard Module
// Handles order acceptance and pickup workflow

let currentAcceptedOrder = null;

function generateFourDigitOtp() {
    return String(Math.floor(1000 + Math.random() * 9000));
}

function isTodayOrder(order) {
    return isToday(order.createdAt);
}

function getCurrentMonthLotsByDriver(orders, driverId) {
    const currentMonth = getMonthKey(new Date());
    return orders
        .filter(o => o.acceptedBy === driverId && o.status === 'picked' && getMonthKey(o.createdAt) === currentMonth)
        .reduce((sum, order) => sum + (Number(order.numLots) || 0), 0);
}

function updateDriverStats() {
    const currentUser = getCurrentUser();
    const orders = getOrders();
    const todayPickedLots = orders
        .filter(o => o.acceptedBy === currentUser.id && o.status === 'picked' && isTodayOrder(o))
        .reduce((sum, order) => sum + (Number(order.numLots) || 0), 0);
    const monthPickedLots = getCurrentMonthLotsByDriver(orders, currentUser.id);

    document.getElementById('driver-today-lots').textContent = todayPickedLots;
    document.getElementById('driver-month-lots').textContent = monthPickedLots;
}

function loadAutoDriverDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'autodriver') {
        showPage('landing-page');
        return;
    }

    document.getElementById('driver-name-display').textContent = currentUser.name;
    loadDriverOrders();
}

function switchDriverTab(tab) {
    const tabButtons = document.querySelectorAll('#autodriver-dashboard .tabs .tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    const tabContents = document.querySelectorAll('#autodriver-dashboard .tab-content');
    tabContents.forEach(content => content.classList.remove('active'));

    if (tab === 'all') {
        document.getElementById('all-orders-tab').classList.add('active');
        loadAllOrders();
    } else if (tab === 'accepted') {
        document.getElementById('accepted-orders-tab').classList.add('active');
        loadAcceptedOrders();
    }
}

function loadDriverOrders() {
    updateDriverStats();
    loadAllOrders();
    loadAcceptedOrders();
}

function loadAllOrders() {
    const currentUser = getCurrentUser();
    const orders = getOrders().filter(isTodayOrder);

    const myAcceptedOrder = orders.find(o =>
        o.status === 'accepted' && o.acceptedBy === currentUser.id
    );
    currentAcceptedOrder = myAcceptedOrder;

    const availableOrders = orders.filter(o =>
        o.status === 'pending' ||
        (o.status === 'accepted' && o.acceptedBy !== currentUser.id)
    );

    const container = document.getElementById('all-orders-list');

    if (availableOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>No orders available for today</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    availableOrders.forEach(order => {
        const isAccepted = order.status === 'accepted';
        const canAccept = !currentAcceptedOrder && !isAccepted;

        const orderHtml = `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-info">
                        <div class="firm-name">${order.firmName}</div>
                        <div class="order-meta">
                            <i class="fas fa-phone"></i> ${order.phone}
                        </div>
                        <div class="order-meta">
                            <i class="fas fa-map-marker-alt"></i> ${order.address}
                        </div>
                    </div>
                    <div class="lot-badge">${order.numLots} LOT${order.numLots > 1 ? 'S' : ''}</div>
                </div>
                <div class="order-actions">
                    <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}"
                       target="_blank"
                       class="btn-location-link">
                        <i class="fas fa-map-marked-alt"></i> View Location
                    </a>
                    ${canAccept ? `
                        <button class="btn btn-success" onclick="acceptOrder('${order.id}')" style="flex: 1;">
                            <i class="fas fa-check"></i> Accept
                        </button>
                    ` : isAccepted ? `
                        <span class="status-badge status-accepted">Accepted by Another Driver</span>
                    ` : `
                        <span class="status-badge status-warning" style="background: #fff3cd; color: #856404;">
                            Complete current order first
                        </span>
                    `}
                </div>
            </div>
        `;

        container.innerHTML += orderHtml;
    });
}

function loadAcceptedOrders() {
    const currentUser = getCurrentUser();
    const orders = getOrders().filter(isTodayOrder);

    const acceptedOrders = orders.filter(o =>
        o.acceptedBy === currentUser.id && (o.status === 'accepted' || o.status === 'picked')
    );

    const container = document.getElementById('accepted-orders-list');

    if (acceptedOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-check"></i>
                <p>No accepted or picked orders for today.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = '';

    acceptedOrders.forEach(order => {
        const isPicked = order.status === 'picked';
        const statusBadge = isPicked
            ? '<span class="status-badge status-picked">Picked Up</span>'
            : '<span class="status-badge status-accepted">Accepted</span>';
        const pickedMeta = isPicked
            ? `<div class="order-meta"><i class="fas fa-clock"></i> Picked: ${new Date(order.pickedAt).toLocaleTimeString()}</div>`
            : `<div class="order-meta"><i class="fas fa-key"></i> OTP Required to confirm pickup</div>`;

        const orderHtml = `
            <div class="order-item" style="border-left-color: ${isPicked ? '#17a2b8' : 'var(--success-color)'};">
                <div class="order-header">
                    <div class="order-info">
                        <div class="firm-name">${order.firmName}</div>
                        <div class="order-meta">
                            <i class="fas fa-phone"></i> ${order.phone}
                        </div>
                        <div class="order-meta">
                            <i class="fas fa-map-marker-alt"></i> ${order.address}
                        </div>
                        ${pickedMeta}
                        ${statusBadge}
                    </div>
                    <div class="lot-badge">${order.numLots} LOT${order.numLots > 1 ? 'S' : ''}</div>
                </div>
                <div class="order-actions">
                    <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}"
                       target="_blank"
                       class="btn-location-link">
                        <i class="fas fa-map-marked-alt"></i> View Location
                    </a>
                </div>
                ${isPicked ? '' : `
                    <div class="pickup-actions">
                        <button class="btn-icon btn-accept" onclick="confirmPickup('${order.id}')"
                                title="Confirm Pickup">
                            <i class="fas fa-check"></i>
                        </button>
                        <button class="btn-icon btn-reject" onclick="rejectPickup('${order.id}')"
                                title="Reject Pickup">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `}
            </div>
        `;

        container.innerHTML += orderHtml;
    });
}

function acceptOrder(orderId) {
    const currentUser = getCurrentUser();
    const orders = getOrders();

    const hasAcceptedOrder = orders.some(o =>
        o.acceptedBy === currentUser.id && o.status === 'accepted' && isTodayOrder(o)
    );

    if (hasAcceptedOrder) {
        showToast('You already have an accepted order. Please complete it first.', 'warning');
        return;
    }

    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) {
        showToast('Order not found', 'error');
        return;
    }

    const order = orders[orderIndex];

    if (!isTodayOrder(order)) {
        showToast('Only today\'s orders can be accepted.', 'warning');
        return;
    }

    if (order.status !== 'pending') {
        showToast('This order has already been accepted by another driver', 'warning');
        loadDriverOrders();
        return;
    }

    const otp = generateFourDigitOtp();
    orders[orderIndex].status = 'accepted';
    orders[orderIndex].acceptedBy = currentUser.id;
    orders[orderIndex].acceptedByName = currentUser.name;
    orders[orderIndex].acceptedByPhone = currentUser.phone;
    orders[orderIndex].acceptedAt = new Date().toISOString();
    orders[orderIndex].pickupOtp = otp;
    orders[orderIndex].otpVerifiedAt = null;

    localStorage.setItem('orders', JSON.stringify(orders));

    showToast('Order accepted. Share/verify customer OTP before pickup confirmation.', 'success');
    loadDriverOrders();
}

function confirmPickup(orderId) {
    const currentUser = getCurrentUser();
    const orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex === -1) {
        showToast('Order not found', 'error');
        return;
    }

    const order = orders[orderIndex];
    if (order.acceptedBy !== currentUser.id || order.status !== 'accepted') {
        showToast('Only your accepted order can be marked as picked.', 'warning');
        return;
    }

    const enteredOtp = prompt('Enter 4-digit pickup OTP shared with the user:');
    if (enteredOtp === null) return;

    if (!/^\d{4}$/.test(enteredOtp.trim())) {
        showToast('Please enter a valid 4-digit OTP.', 'warning');
        return;
    }

    if (enteredOtp.trim() !== String(order.pickupOtp || '')) {
        showToast('Incorrect OTP. Pickup confirmation failed.', 'error');
        return;
    }

    orders[orderIndex].status = 'picked';
    orders[orderIndex].pickedAt = new Date().toISOString();
    orders[orderIndex].otpVerifiedAt = new Date().toISOString();

    localStorage.setItem('orders', JSON.stringify(orders));

    showToast('Pickup confirmed with OTP. You can now accept another order.', 'success');
    currentAcceptedOrder = null;
    loadDriverOrders();
}

function rejectPickup(orderId) {
    const currentUser = getCurrentUser();
    const orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);

    if (orderIndex === -1) {
        showToast('Order not found', 'error');
        return;
    }

    if (orders[orderIndex].acceptedBy !== currentUser.id) {
        showToast('You can only reject your own accepted order.', 'warning');
        return;
    }

    orders[orderIndex].status = 'pending';
    orders[orderIndex].acceptedBy = null;
    orders[orderIndex].acceptedByName = null;
    orders[orderIndex].acceptedByPhone = null;
    orders[orderIndex].acceptedAt = null;
    orders[orderIndex].pickupOtp = null;
    orders[orderIndex].otpVerifiedAt = null;

    localStorage.setItem('orders', JSON.stringify(orders));

    showToast('Order rejected. It is now available for other drivers.', 'success');
    currentAcceptedOrder = null;
    loadDriverOrders();
}

// Auto-refresh orders every 10 seconds
setInterval(() => {
    const currentPage = document.querySelector('.page.active');
    if (currentPage && currentPage.id === 'autodriver-dashboard') {
        loadDriverOrders();
    }
}, 10000);
