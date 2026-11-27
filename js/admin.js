// Transporter (Admin) Dashboard Module
// Handles order management and user/driver approval

function loadTransporterDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'transporter') {
        showPage('landing-page');
        return;
    }
    
    // Display admin info
    document.getElementById('admin-name-display').textContent = currentUser.isAdmin ? 'Admin Panel' : currentUser.name;
    
    // Load all admin data
    loadAdminOrders();
    loadUserRequests();
    loadDriverRequests();
    loadAdminRequests();
    initializeReportControls();
}

function switchAdminTab(tab) {
    // Update tab buttons
    const tabButtons = document.querySelectorAll('#transporter-dashboard .tabs .tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update tab content
    const tabContents = document.querySelectorAll('#transporter-dashboard > .container > .tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    if (tab === 'orders') {
        document.getElementById('orders-tab').classList.add('active');
        loadAdminOrders();
    } else if (tab === 'user-requests') {
        document.getElementById('user-requests-tab').classList.add('active');
        loadUserRequests();
    } else if (tab === 'driver-requests') {
        document.getElementById('driver-requests-tab').classList.add('active');
        loadDriverRequests();
    } else if (tab === 'admin-requests') {
        document.getElementById('admin-requests-tab').classList.add('active');
        loadAdminRequests();
    } else if (tab === 'reports') {
        document.getElementById('reports-tab').classList.add('active');
        loadReportsTab();
    }
}

function switchOrdersSubTab(subTab) {
    // Update sub-tab buttons
    const subTabButtons = document.querySelectorAll('.sub-tab-btn');
    subTabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Update sub-tab content
    const subTabContents = document.querySelectorAll('.sub-tab-content');
    subTabContents.forEach(content => content.classList.remove('active'));
    
    if (subTab === 'all') {
        document.getElementById('all-orders-admin').classList.add('active');
        loadAllOrdersAdmin();
    } else if (subTab === 'picked') {
        document.getElementById('picked-orders-admin').classList.add('active');
        loadPickedOrdersAdmin();
    }
}

function loadAdminOrders() {
    loadAdminMetrics();
    loadAllOrdersAdmin();
    loadPickedOrdersAdmin();
}

function loadAdminMetrics() {
    const orders = getOrders();
    const users = getUsers();
    const todayOrders = orders.filter(o => isToday(o.createdAt));
    const currentMonth = getMonthKey(new Date());

    const totalPickedToday = todayOrders
        .filter(o => o.status === 'picked')
        .reduce((sum, order) => sum + (Number(order.numLots) || 0), 0);
    const totalPickedMonth = orders
        .filter(o => o.status === 'picked' && getMonthKey(o.createdAt) === currentMonth)
        .reduce((sum, order) => sum + (Number(order.numLots) || 0), 0);

    const activeDriverMap = {};
    todayOrders.forEach(order => {
        if (!order.acceptedBy || (order.status !== 'accepted' && order.status !== 'picked')) return;
        if (!activeDriverMap[order.acceptedBy]) {
            activeDriverMap[order.acceptedBy] = {
                pickedLots: 0,
                pickingLots: 0
            };
        }

        if (order.status === 'picked') {
            activeDriverMap[order.acceptedBy].pickedLots += Number(order.numLots) || 0;
        } else {
            activeDriverMap[order.acceptedBy].pickingLots += Number(order.numLots) || 0;
        }
    });

    const activeDriverIds = Object.keys(activeDriverMap);
    document.getElementById('admin-total-picked-today').textContent = totalPickedToday;
    document.getElementById('admin-total-picked-month').textContent = totalPickedMonth;
    document.getElementById('admin-active-driver-count').textContent = activeDriverIds.length;

    const activeDriversContainer = document.getElementById('admin-active-drivers-list');
    if (activeDriverIds.length === 0) {
        activeDriversContainer.innerHTML = '<span class="muted-text">No active auto drivers today.</span>';
        return;
    }

    const userMap = {};
    users.forEach(user => {
        userMap[user.id] = user;
    });

    activeDriversContainer.innerHTML = activeDriverIds.map(driverId => {
        const user = userMap[driverId];
        const name = user ? user.name : 'Driver';
        const phone = user ? user.phone : 'N/A';
        const data = activeDriverMap[driverId];
        return `
            <div class="active-driver-chip">
                <strong>${name}</strong> (${phone}) - Picked: ${data.pickedLots} LOT${data.pickedLots === 1 ? '' : 'S'} - Picking: ${data.pickingLots} LOT${data.pickingLots === 1 ? '' : 'S'}
            </div>
        `;
    }).join('');
}

function loadAllOrdersAdmin() {
    const orders = getOrders().filter(o => isToday(o.createdAt));
    const container = document.getElementById('admin-all-orders-list');
    
    if (orders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <p>No orders yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    orders.slice().reverse().forEach(order => {
        let statusBadge = '';
        if (order.status === 'pending') {
            statusBadge = '<span class="status-badge status-pending">Pending</span>';
        } else if (order.status === 'accepted') {
            statusBadge = '<span class="status-badge status-accepted">Accepted</span>';
        } else if (order.status === 'picked') {
            statusBadge = '<span class="status-badge status-picked">Picked Up</span>';
        }
        
        const driverInfo = order.acceptedByName 
            ? `<div class="order-meta"><i class="fas fa-car"></i> ${order.acceptedByName} (${order.acceptedByPhone})</div>`
            : '<div class="order-meta"><i class="fas fa-hourglass-half"></i> Waiting for driver</div>';
        
        const orderDate = new Date(order.createdAt).toLocaleString();
        
        const orderHtml = `
            <div class="order-item">
                <div class="order-header">
                    <div class="order-info">
                        <div class="firm-name">${order.firmName}</div>
                        <div class="order-meta"><i class="fas fa-phone"></i> ${order.phone}</div>
                        ${driverInfo}
                        <div class="order-meta" style="font-size: 12px; color: #999;">${orderDate}</div>
                        ${statusBadge}
                    </div>
                    <div class="lot-badge">${order.numLots} LOT${order.numLots > 1 ? 'S' : ''}</div>
                </div>
            </div>
        `;
        
        container.innerHTML += orderHtml;
    });
}

function loadPickedOrdersAdmin() {
    const orders = getOrders().filter(o => isToday(o.createdAt));
    const pickedOrders = orders.filter(o => o.status === 'accepted' || o.status === 'picked');
    
    const container = document.getElementById('admin-picked-orders-list');
    
    if (pickedOrders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-truck-loading"></i>
                <p>No picked or picking orders</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    pickedOrders.slice().reverse().forEach(order => {
        const statusBadge = order.status === 'picked' 
            ? '<span class="status-badge status-picked">Picked Up</span>'
            : '<span class="status-badge status-accepted">Picking</span>';
        
        const orderDate = new Date(order.createdAt).toLocaleString();
        const pickedDate = order.pickedAt ? new Date(order.pickedAt).toLocaleString() : 'In Progress';
        
        const orderHtml = `
            <div class="order-item" style="border-left-color: ${order.status === 'picked' ? '#17a2b8' : '#28a745'};">
                <div class="order-header">
                    <div class="order-info">
                        <div class="firm-name">${order.firmName}</div>
                        <div class="order-meta"><i class="fas fa-phone"></i> ${order.phone}</div>
                        <div class="order-meta"><i class="fas fa-car"></i> ${order.acceptedByName} (${order.acceptedByPhone})</div>
                        <div class="order-meta" style="font-size: 12px; color: #999;">
                            Ordered: ${orderDate}<br>
                            ${order.status === 'picked' ? `Picked: ${pickedDate}` : 'Status: Picking'}
                        </div>
                        ${statusBadge}
                    </div>
                    <div class="lot-badge">${order.numLots} LOT${order.numLots > 1 ? 'S' : ''}</div>
                </div>
            </div>
        `;
        
        container.innerHTML += orderHtml;
    });
}

function initializeReportControls() {
    const dailyInput = document.getElementById('daily-report-date');
    const monthlyInput = document.getElementById('monthly-report-month');

    if (dailyInput && !dailyInput.value) {
        dailyInput.value = getDateKey(new Date());
    }

    if (monthlyInput && !monthlyInput.value) {
        monthlyInput.value = getMonthKey(new Date());
    }
}

function loadReportsTab() {
    initializeReportControls();
    applyDailyReport();
    applyMonthlyReport();
}

function applyDailyReport() {
    const dateValue = document.getElementById('daily-report-date').value || getDateKey(new Date());
    const users = getUsers();
    const orders = getOrders().filter(o => getDateKey(o.createdAt) === dateValue);
    const driverMap = {};

    users.forEach(user => {
        if (user.role === 'autodriver' && user.approved) {
            driverMap[user.id] = {
                name: user.name,
                phone: user.phone,
                pickedLots: 0,
                acceptedLots: 0
            };
        }
    });

    orders.forEach(order => {
        if (!order.acceptedBy) return;
        if (!driverMap[order.acceptedBy]) {
            driverMap[order.acceptedBy] = {
                name: order.acceptedByName || 'Driver',
                phone: order.acceptedByPhone || 'N/A',
                pickedLots: 0,
                acceptedLots: 0
            };
        }

        if (order.status === 'picked') {
            driverMap[order.acceptedBy].pickedLots += Number(order.numLots) || 0;
        }
        if (order.status === 'accepted' || order.status === 'picked') {
            driverMap[order.acceptedBy].acceptedLots += Number(order.numLots) || 0;
        }
    });

    const activeDrivers = Object.values(driverMap).filter(d => d.acceptedLots > 0);
    const totalPickedLots = activeDrivers.reduce((sum, d) => sum + d.pickedLots, 0);

    document.getElementById('report-daily-date-label').textContent = dateValue;
    document.getElementById('report-daily-active-drivers').textContent = activeDrivers.length;
    document.getElementById('report-daily-picked-lots').textContent = totalPickedLots;

    const tbody = document.getElementById('report-daily-driver-table');
    if (activeDrivers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No driver activity for selected date.</td></tr>';
        return;
    }

    tbody.innerHTML = activeDrivers.map(driver => `
        <tr>
            <td>${driver.name}</td>
            <td>${driver.phone}</td>
            <td>${driver.acceptedLots}</td>
            <td>${driver.pickedLots}</td>
        </tr>
    `).join('');
}

function applyMonthlyReport() {
    const monthValue = document.getElementById('monthly-report-month').value || getMonthKey(new Date());
    const orders = getOrders().filter(o => getMonthKey(o.createdAt) === monthValue);
    const users = getUsers();

    const userMap = {};
    users.forEach(user => {
        userMap[user.id] = user;
    });

    const dailyMap = {};
    const driverMap = {};

    orders.forEach(order => {
        if (!order.acceptedBy) return;

        const dayKey = getDateKey(order.createdAt);
        if (!dailyMap[dayKey]) {
            dailyMap[dayKey] = {
                activeDriverIds: new Set(),
                pickedLots: 0
            };
        }
        dailyMap[dayKey].activeDriverIds.add(order.acceptedBy);
        if (order.status === 'picked') {
            dailyMap[dayKey].pickedLots += Number(order.numLots) || 0;
        }

        if (!driverMap[order.acceptedBy]) {
            const user = userMap[order.acceptedBy];
            driverMap[order.acceptedBy] = {
                name: user ? user.name : (order.acceptedByName || 'Driver'),
                phone: user ? user.phone : (order.acceptedByPhone || 'N/A'),
                pickedLots: 0,
                activeDays: new Set()
            };
        }
        driverMap[order.acceptedBy].activeDays.add(dayKey);
        if (order.status === 'picked') {
            driverMap[order.acceptedBy].pickedLots += Number(order.numLots) || 0;
        }
    });

    const dayRows = Object.keys(dailyMap).sort();
    const driverRows = Object.values(driverMap).sort((a, b) => b.pickedLots - a.pickedLots);
    const totalMonthPickedLots = dayRows.reduce((sum, day) => sum + dailyMap[day].pickedLots, 0);
    const uniqueActiveDrivers = Object.keys(driverMap).length;

    document.getElementById('report-month-label').textContent = monthValue;
    document.getElementById('report-month-total-picked').textContent = totalMonthPickedLots;
    document.getElementById('report-month-active-drivers').textContent = uniqueActiveDrivers;

    const daywiseTbody = document.getElementById('report-month-daywise-table');
    if (dayRows.length === 0) {
        daywiseTbody.innerHTML = '<tr><td colspan="3">No activity for selected month.</td></tr>';
    } else {
        daywiseTbody.innerHTML = dayRows.map(day => `
            <tr>
                <td>${day}</td>
                <td>${dailyMap[day].activeDriverIds.size}</td>
                <td>${dailyMap[day].pickedLots}</td>
            </tr>
        `).join('');
    }

    const driverwiseTbody = document.getElementById('report-month-driverwise-table');
    if (driverRows.length === 0) {
        driverwiseTbody.innerHTML = '<tr><td colspan="4">No driver data for selected month.</td></tr>';
    } else {
        driverwiseTbody.innerHTML = driverRows.map(driver => `
            <tr>
                <td>${driver.name}</td>
                <td>${driver.phone}</td>
                <td>${driver.activeDays.size}</td>
                <td>${driver.pickedLots}</td>
            </tr>
        `).join('');
    }
}

function loadUserRequests() {
    const users = getUsers();
    const pendingUsers = users.filter(u => u.role === 'user' && !u.approved);
    
    const container = document.getElementById('user-requests-list');
    
    if (pendingUsers.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-check"></i>
                <p>No pending user requests</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    pendingUsers.forEach(user => {
        const requestDate = new Date(user.createdAt).toLocaleString();
        
        const requestHtml = `
            <div class="request-item">
                <div class="request-info">
                    <div class="firm-name">${user.name}</div>
                    <div class="request-meta"><i class="fas fa-building"></i> ${user.firmName}</div>
                    <div class="request-meta"><i class="fas fa-phone"></i> ${user.phone}</div>
                    <div class="request-meta"><i class="fas fa-box"></i> ${user.products.join(', ')}</div>
                    <div class="request-meta"><i class="fas fa-credit-card"></i> ${user.paymentType}</div>
                    <div class="request-meta" style="font-size: 12px; color: #999;">${requestDate}</div>
                </div>
                <div class="request-actions">
                    <button class="btn-icon btn-accept" onclick="approveUser('${user.id}')" title="Approve">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn-icon btn-reject" onclick="rejectUser('${user.id}')" title="Reject">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        container.innerHTML += requestHtml;
    });
}

function loadDriverRequests() {
    const users = getUsers();
    const pendingDrivers = users.filter(u => u.role === 'autodriver' && !u.approved);
    
    const container = document.getElementById('driver-requests-list');
    
    if (pendingDrivers.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-car"></i>
                <p>No pending auto driver requests</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    pendingDrivers.forEach(driver => {
        const requestDate = new Date(driver.createdAt).toLocaleString();
        
        const requestHtml = `
            <div class="request-item">
                <div class="request-info">
                    <div class="firm-name">${driver.name}</div>
                    <div class="request-meta"><i class="fas fa-phone"></i> ${driver.phone}</div>
                    <div class="request-meta" style="font-size: 12px; color: #999;">${requestDate}</div>
                </div>
                <div class="request-actions">
                    <button class="btn-icon btn-accept" onclick="approveDriver('${driver.id}')" title="Approve">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn-icon btn-reject" onclick="rejectDriver('${driver.id}')" title="Reject">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        container.innerHTML += requestHtml;
    });
}

function loadAdminRequests() {
    const users = getUsers();
    const pendingAdmins = users.filter(u => u.role === 'transporter' && !u.approved);
    
    const container = document.getElementById('admin-requests-list');
    
    if (pendingAdmins.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-user-shield"></i>
                <p>No pending admin requests</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    
    pendingAdmins.forEach(admin => {
        const requestDate = new Date(admin.createdAt).toLocaleString();
        
        const requestHtml = `
            <div class="request-item">
                <div class="request-info">
                    <div class="firm-name">${admin.name}</div>
                    <div class="request-meta"><i class="fas fa-phone"></i> ${admin.phone}</div>
                    <div class="request-meta"><i class="fas fa-envelope"></i> ${admin.email}</div>
                    <div class="request-meta" style="font-size: 12px; color: #999;">${requestDate}</div>
                </div>
                <div class="request-actions">
                    <button class="btn-icon btn-accept" onclick="approveAdmin('${admin.id}')" title="Approve as Admin">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn-icon btn-reject" onclick="rejectAdmin('${admin.id}')" title="Reject">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
        `;
        
        container.innerHTML += requestHtml;
    });
}

function approveUser(userId) {
    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) return;
    
    users[userIndex].approved = true;
    localStorage.setItem('users', JSON.stringify(users));
    
    showToast('User approved successfully', 'success');
    loadUserRequests();
}

function rejectUser(userId) {
    const users = getUsers();
    const filteredUsers = users.filter(u => u.id !== userId);
    
    localStorage.setItem('users', JSON.stringify(filteredUsers));
    
    showToast('User rejected and removed', 'success');
    loadUserRequests();
}

function approveDriver(driverId) {
    const users = getUsers();
    const driverIndex = users.findIndex(u => u.id === driverId);
    
    if (driverIndex === -1) return;
    
    users[driverIndex].approved = true;
    localStorage.setItem('users', JSON.stringify(users));
    
    showToast('Auto driver approved successfully', 'success');
    loadDriverRequests();
}

function rejectDriver(driverId) {
    const users = getUsers();
    const filteredUsers = users.filter(u => u.id !== driverId);
    
    localStorage.setItem('users', JSON.stringify(filteredUsers));
    
    showToast('Auto driver rejected and removed', 'success');
    loadDriverRequests();
}

function approveAdmin(adminId) {
    const users = getUsers();
    const adminIndex = users.findIndex(u => u.id === adminId);
    
    if (adminIndex === -1) return;
    
    users[adminIndex].approved = true;
    users[adminIndex].isAdmin = true;
    localStorage.setItem('users', JSON.stringify(users));
    
    showToast('Admin approved successfully', 'success');
    loadAdminRequests();
}

function rejectAdmin(adminId) {
    const users = getUsers();
    const filteredUsers = users.filter(u => u.id !== adminId);
    
    localStorage.setItem('users', JSON.stringify(filteredUsers));
    
    showToast('Admin request rejected and removed', 'success');
    loadAdminRequests();
}

// Auto-refresh admin dashboard every 15 seconds
setInterval(() => {
    const currentPage = document.querySelector('.page.active');
    if (currentPage && currentPage.id === 'transporter-dashboard') {
        const activeTab = document.querySelector('#transporter-dashboard .tabs .tab-btn.active');
        if (activeTab) {
            const tabText = activeTab.textContent.trim();
            if (tabText === 'Orders') {
                loadAdminOrders();
            } else if (tabText === 'Reports') {
                loadReportsTab();
            } else if (tabText === 'User Requests') {
                loadUserRequests();
            } else if (tabText === 'Auto Driver Requests') {
                loadDriverRequests();
            } else if (tabText === 'Admin Requests') {
                loadAdminRequests();
            }
        }
    }
}, 15000);
