> Archived structure notes for the browser-only prototype. The current server-backed app is documented in [README.md](./README.md).

# 📁 Project Structure - Hanuman Parcel Service

## Directory Tree

```
hanuman-parcel-service/
│
├── 📄 index.html                    (Main application - 21KB)
├── 📄 quickstart.html               (Quick start guide - 11KB)
│
├── 📚 README.md                     (Complete documentation)
├── 📚 TESTING.md                    (Testing procedures)
├── 📚 FEATURES.md                   (Feature summary)
├── 📚 DEPLOYMENT.md                 (Deployment guide)
├── 📚 STRUCTURE.md                  (This file)
│
├── 📁 css/
│   └── 📄 style.css                (Main stylesheet - 13KB)
│
└── 📁 js/
    ├── 📄 auth.js                  (Authentication & registration - 10KB)
    ├── 📄 user.js                  (User dashboard logic - 4KB)
    ├── 📄 driver.js                (Auto driver dashboard - 9KB)
    ├── 📄 admin.js                 (Transporter/admin dashboard - 14KB)
    └── 📄 main.js                  (Utilities & navigation - 7KB)
```

---

## 📄 File Descriptions

### Main Application Files

#### **index.html** (20,748 bytes)
**Purpose:** Main application file containing all pages and UI structure

**Contains:**
- Landing page with role selection
- User login/registration pages
- Transporter login/registration pages
- Auto driver login/registration pages
- User dashboard
- Auto driver dashboard
- Transporter (admin) dashboard
- All HTML structure and layouts

**Key Sections:**
- Landing page (#landing-page)
- Transporter choice page (#transporter-choice-page)
- User login/register (#user-login-page, #user-register-page)
- Transporter login/register (#transporter-login-page, #transporter-register-page)
- Auto driver login/register (#autodriver-login-page, #autodriver-register-page)
- User dashboard (#user-dashboard)
- Auto driver dashboard (#autodriver-dashboard)
- Transporter dashboard (#transporter-dashboard)

**External Resources:**
- Google Fonts (Inter)
- Font Awesome icons
- CSS: css/style.css
- JavaScript: js/auth.js, js/user.js, js/driver.js, js/admin.js, js/main.js

---

#### **quickstart.html** (11,289 bytes)
**Purpose:** User-friendly quick start guide with visual instructions

**Features:**
- Beautiful gradient design
- Step-by-step instructions
- Default credentials display
- Role explanations
- Quick navigation to main app
- Testing tips
- Common issues and solutions

**Best For:**
- First-time users
- Training sessions
- Quick reference
- Non-technical users

---

### Documentation Files

#### **README.md** (11,774 bytes)
**Purpose:** Comprehensive project documentation

**Sections:**
- Feature overview
- User roles and capabilities
- Workflows for each role
- Data storage explanation
- Security features
- Location features
- Technical stack
- File structure
- Getting started guide
- Default credentials
- Implemented features list
- Real-time updates
- Browser support
- Order status flow
- Business rules
- Future enhancements
- Troubleshooting
- Quick start guide

**Audience:** Developers, admins, technical users

---

#### **TESTING.md** (9,986 bytes)
**Purpose:** Complete testing procedures and checklist

**Sections:**
- Initial setup testing
- Admin testing procedures
- User registration & approval
- Auto driver registration & approval
- Order placement & tracking
- Order acceptance & pickup workflow
- User notifications testing
- Admin order monitoring
- Additional admin features
- Edge cases & validation
- Single order rule testing
- Location features testing
- Auto-refresh testing
- Mobile responsiveness
- Final verification
- Common issues & solutions
- Test results template
- Quick test scenario

**Audience:** QA testers, developers, admins

---

#### **FEATURES.md** (9,182 bytes)
**Purpose:** Detailed feature list and specifications

**Sections:**
- UI features (10+)
- Authentication & authorization (15+)
- User features (10+)
- Auto driver features (12+)
- Transporter features (15+)
- Location features (5+)
- Data management (8+)
- Real-time features (5+)
- Mobile optimization (10+)
- Business logic (8+)
- Security features (6+)
- UI/UX features (8+)
- Technical features (8+)
- Statistics tracking
- Intentional limitations
- Scalability notes
- Quality assurance
- Deliverables

**Total Features:** 100+

**Audience:** Stakeholders, project managers, sales teams

---

#### **DEPLOYMENT.md** (10,126 bytes)
**Purpose:** Deployment guide and checklist

**Sections:**
- Pre-deployment verification
- File checklist
- Testing requirements
- Cross-browser testing
- Deployment options (3 methods)
- Static web hosting (recommended)
- Web server hosting
- Local network deployment
- Security recommendations
- Mobile app deployment (PWA)
- Post-deployment tasks
- Monitoring & maintenance
- Data backup/restore
- Troubleshooting
- Support documentation
- Final deployment checklist
- Deployment log template

**Audience:** DevOps, system administrators, technical leads

---

#### **STRUCTURE.md** (This file)
**Purpose:** Project structure reference and file organization

**Sections:**
- Directory tree visualization
- File descriptions
- File sizes and purposes
- Dependencies mapping
- Code organization
- Data flow
- Page relationships

**Audience:** Developers, new team members

---

### Stylesheet

#### **css/style.css** (13,114 bytes)
**Purpose:** Complete styling for all pages and components

**Contains:**
- Global styles and CSS variables
- Page management and animations
- Container and layout styles
- Header and logo styles
- Button styles (primary, secondary, success, danger, outline)
- Form styles (inputs, textareas, labels)
- Checkbox and radio button styles
- Alert and notification styles
- Dashboard styles
- Tab navigation styles
- Card and order item styles
- Badge and status indicators
- Toast notifications
- Empty states and loading indicators
- Responsive media queries
- Mobile optimizations

**CSS Variables:**
- Primary color: #ff6b35 (orange)
- Secondary color: #004e89 (blue)
- Success: #28a745 (green)
- Danger: #dc3545 (red)
- Warning: #ffc107 (yellow)

**Responsive Breakpoints:**
- Desktop: Default
- Tablet: < 768px
- Mobile: Handled by flexible layouts

---

### JavaScript Files

#### **js/auth.js** (10,768 bytes)
**Purpose:** Authentication, registration, and session management

**Functions:**
- `initializeApp()` - Initialize default admin and check session
- `generateId()` - Generate unique IDs
- `getUsers()` - Retrieve users from localStorage
- `saveUser()` - Save new user
- `updateUser()` - Update existing user
- `getCurrentUser()` - Get logged-in user
- `setCurrentUser()` - Set session user
- `clearCurrentUser()` - Logout
- `handleUserLogin()` - User login handler
- `handleTransporterLogin()` - Transporter login handler
- `handleAutoDriverLogin()` - Auto driver login handler
- `handleTransporterRegister()` - Transporter registration
- `handleUserRegister()` - User registration
- `handleAutoDriverRegister()` - Auto driver registration
- `logout()` - Logout handler
- `navigateToDashboard()` - Role-based navigation

**Data Models:**
- User (all roles)
- Session data

**Dependencies:** None (localStorage API)

---

#### **js/user.js** (4,406 bytes)
**Purpose:** User dashboard functionality

**Functions:**
- `loadUserDashboard()` - Initialize user dashboard
- `handlePlaceOrder()` - Order placement handler
- `loadUserNotifications()` - Load and display notifications
- `getOrders()` - Retrieve orders from localStorage

**Features:**
- Order placement form
- Real-time notifications
- Order status tracking
- Auto-refresh (10 seconds)

**Dependencies:** auth.js (getCurrentUser)

---

#### **js/driver.js** (9,670 bytes)
**Purpose:** Auto driver dashboard functionality

**Functions:**
- `loadAutoDriverDashboard()` - Initialize driver dashboard
- `switchDriverTab()` - Tab switching
- `loadDriverOrders()` - Load all order data
- `loadAllOrders()` - Load available orders
- `loadAcceptedOrders()` - Load driver's accepted orders
- `acceptOrder()` - Accept order handler
- `confirmPickup()` - Confirm pickup handler
- `rejectPickup()` - Reject pickup handler

**Features:**
- Two-tab interface (All/Accepted)
- Order acceptance with lock
- Pickup confirmation workflow
- Google Maps integration
- Auto-refresh (10 seconds)

**Global Variables:**
- `currentAcceptedOrder` - Track driver's current order

**Dependencies:** auth.js (getCurrentUser), main.js (getOrders)

---

#### **js/admin.js** (14,471 bytes)
**Purpose:** Transporter (admin) dashboard functionality

**Functions:**
- `loadTransporterDashboard()` - Initialize admin dashboard
- `switchAdminTab()` - Main tab switching
- `switchOrdersSubTab()` - Orders sub-tab switching
- `loadAdminOrders()` - Load all orders data
- `loadAllOrdersAdmin()` - Load all orders view
- `loadPickedOrdersAdmin()` - Load picked/picking orders
- `loadUserRequests()` - Load pending user approvals
- `loadDriverRequests()` - Load pending driver approvals
- `loadAdminRequests()` - Load pending admin approvals
- `approveUser()` - Approve user handler
- `rejectUser()` - Reject user handler
- `approveDriver()` - Approve driver handler
- `rejectDriver()` - Reject driver handler
- `approveAdmin()` - Approve admin handler
- `rejectAdmin()` - Reject admin handler

**Features:**
- Four-tab interface
- Two-level tab system (Orders has sub-tabs)
- Complete order monitoring
- User/driver/admin approval system
- Auto-refresh (15 seconds)

**Dependencies:** auth.js (getUsers, getCurrentUser), main.js (getOrders)

---

#### **js/main.js** (7,756 bytes)
**Purpose:** Utility functions and page navigation

**Functions:**
- `showPage()` - Page navigation handler
- `showToast()` - Toast notification display
- `toggleOthersInput()` - Product "Others" toggle
- `getCurrentLocation()` - GPS location handler
- `validateForm()` - Form validation helper
- `clearForm()` - Clear form fields
- `formatDate()` - Date formatting
- `generateId()` - Unique ID generation
- `getOrders()` - Get orders from storage
- `getUsers()` - Get users from storage
- `checkForUpdates()` - Background update checker

**Features:**
- Page management (SPA-like)
- Geolocation with reverse geocoding
- Form utilities
- Auto-refresh coordination
- Online/offline detection
- PWA support preparation
- Double-tap zoom prevention

**External APIs:**
- OpenStreetMap Nominatim (reverse geocoding)
- Browser Geolocation API

**Auto-refresh:** Every 30 seconds (background)

**Event Listeners:**
- DOMContentLoaded
- popstate (browser back button)
- touchend (double-tap prevention)
- online/offline status
- beforeinstallprompt (PWA)

---

## 🔗 Dependencies Map

### External Dependencies
```
index.html
├── Google Fonts API (Inter font)
├── Font Awesome CDN (icons)
├── css/style.css
├── js/auth.js
├── js/user.js
├── js/driver.js
├── js/admin.js
└── js/main.js

js/main.js
└── OpenStreetMap Nominatim API (geocoding)

js/driver.js & Order Items
└── Google Maps API (navigation)
```

### Internal Dependencies
```
js/user.js
└── depends on → js/auth.js (getCurrentUser)

js/driver.js
└── depends on → js/auth.js (getCurrentUser)
                 js/main.js (getOrders)

js/admin.js
└── depends on → js/auth.js (getUsers, getCurrentUser)
                 js/main.js (getOrders)
```

### Data Dependencies
```
All JS files
└── localStorage
    ├── users (User accounts)
    └── orders (Order records)

js/auth.js
└── sessionStorage
    └── currentUser (Session data)
```

---

## 📊 Data Flow

### Registration Flow
```
User fills form → auth.js validates → Save to localStorage.users
→ Admin dashboard displays request → Admin approves → User.approved = true
```

### Login Flow
```
User enters credentials → auth.js validates → Check approved status
→ Create session (sessionStorage) → Navigate to role-specific dashboard
```

### Order Flow
```
User places order → user.js creates order → Save to localStorage.orders
→ Driver dashboard displays → Driver accepts → Order.status = 'accepted'
→ User receives notification → Driver confirms pickup → Order.status = 'picked'
```

---

## 🎯 Page Relationships

```
Landing Page
├── Transporter Login (choice)
│   ├── Transporter Login Page
│   │   ├── Transporter Register Page
│   │   └── Transporter Dashboard
│   └── Auto Driver Login Page
│       ├── Auto Driver Register Page
│       └── Auto Driver Dashboard
└── User Login Page
    ├── User Register Page
    └── User Dashboard
```

---

## 💾 Storage Structure

### localStorage.users (Array)
```javascript
[
  {
    id: "unique_id",
    userId: "login_id",
    password: "password",
    role: "user|autodriver|transporter",
    approved: true|false,
    // Role-specific fields...
  }
]
```

### localStorage.orders (Array)
```javascript
[
  {
    id: "order_id",
    userId: "user_id",
    firmName: "Company Name",
    numLots: 5,
    status: "pending|accepted|picked",
    acceptedBy: "driver_id",
    createdAt: "ISO timestamp",
    // Additional fields...
  }
]
```

### sessionStorage.currentUser (Object)
```javascript
{
  id: "user_id",
  role: "user|autodriver|transporter",
  // User data...
}
```

---

## 📈 Code Statistics

| File | Lines | Size | Purpose |
|------|-------|------|---------|
| index.html | ~450 | 21KB | Main UI |
| css/style.css | ~850 | 13KB | Styling |
| js/auth.js | ~280 | 10KB | Auth |
| js/user.js | ~100 | 4KB | User logic |
| js/driver.js | ~250 | 9KB | Driver logic |
| js/admin.js | ~360 | 14KB | Admin logic |
| js/main.js | ~200 | 7KB | Utilities |
| **Total** | **~2,490** | **~78KB** | **Application** |

**Documentation:** ~42KB (5 files)  
**Total Project:** ~120KB

---

## 🎨 Code Organization Principles

1. **Separation of Concerns**
   - HTML: Structure
   - CSS: Presentation
   - JavaScript: Behavior

2. **Modular JavaScript**
   - auth.js: Authentication only
   - user.js: User features only
   - driver.js: Driver features only
   - admin.js: Admin features only
   - main.js: Shared utilities

3. **Single Responsibility**
   - Each function does one thing
   - Clear naming conventions
   - Minimal dependencies

4. **DRY Principle**
   - Reusable functions
   - Shared utilities in main.js
   - Common styles in CSS

---

## 🚀 Quick Navigation

| Need to... | Open file... |
|------------|--------------|
| View the app | `index.html` or `quickstart.html` |
| Understand features | `README.md` or `FEATURES.md` |
| Test the app | `TESTING.md` |
| Deploy the app | `DEPLOYMENT.md` |
| Modify styles | `css/style.css` |
| Change auth logic | `js/auth.js` |
| Update user dashboard | `js/user.js` |
| Update driver dashboard | `js/driver.js` |
| Update admin dashboard | `js/admin.js` |
| Add utilities | `js/main.js` |

---

## ✅ Project Completeness

✅ All HTML pages implemented  
✅ Complete styling with responsive design  
✅ Full authentication system  
✅ All user roles functional  
✅ Order workflow complete  
✅ Approval system working  
✅ Location features integrated  
✅ Real-time updates implemented  
✅ Documentation comprehensive  
✅ Testing guide provided  
✅ Deployment guide included  

**Status:** 100% Complete ✅

---

**Project Version:** 1.0.0  
**Last Updated:** 2026-02-14  
**Total Development Time:** Complete implementation  
**Lines of Code:** ~2,490 lines (application only)
