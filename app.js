// app.js - COMPLETE FIXED VERSION (No CSP issues)
// SANKOFA CIRCLE 2026 - VIBRANT SOCIAL PLATFORM

// ======================
// GLOBAL VARIABLES
// ======================
let socket = null;
let connectionAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

// ======================
// INITIALIZATION
// ======================
async function init() {
    console.log('🌟 Sankofa Circle 2026 - Initializing vibrant social platform...');
    
    // Apply dark theme as default immediately
    initTheme();
    
    // Setup navigation with correct links
    setupNavigation();
    
    // Setup theme toggle with correct icons
    setupThemeToggle();
    
    // Setup all event listeners
    setupEventListeners();
    
    // Setup offline detection
    setupOfflineDetection();
    
    // Setup keyboard shortcuts
    setupKeyboardShortcuts();
    
    // Initialize socket connection
    initSocketConnection();
    
    // Load user preferences
    loadUserPreferences();
    
    console.log('🚀 Sankofa Circle 2026 initialized successfully');
}

// ======================
// THEME SYSTEM - DARK MODE DEFAULT
// ======================
function initTheme() {
    // Check for saved theme, default to DARK
    const savedTheme = localStorage.getItem('sankofaTheme');
    let theme = savedTheme || 'dark';
    
    // Apply theme
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sankofaTheme', theme);
    
    // Update meta theme-color for mobile browsers
    const themeColor = theme === 'dark' ? '#0A0F1C' : '#FFFFFF';
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
        metaThemeColor.setAttribute('content', themeColor);
    }
}

function setupThemeToggle() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;
    
    updateThemeIcon();
    toggleBtn.addEventListener('click', toggleTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('sankofaTheme', newTheme);
    
    const themeColor = newTheme === 'dark' ? '#0A0F1C' : '#FFFFFF';
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
        metaThemeColor.setAttribute('content', themeColor);
    }
    
    updateThemeIcon();
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: newTheme } }));
    
    showToast(`Switched to ${newTheme} mode`, 'info');
}

function updateThemeIcon() {
    const toggleBtn = document.getElementById('themeToggle');
    if (!toggleBtn) return;
    
    const icon = toggleBtn.querySelector('i');
    const currentTheme = document.documentElement.getAttribute('data-theme');
    
    if (currentTheme === 'dark') {
        icon.className = 'fas fa-sun';
        icon.setAttribute('aria-label', 'Switch to light mode');
    } else {
        icon.className = 'fas fa-moon';
        icon.setAttribute('aria-label', 'Switch to dark mode');
    }
}

// ======================
// NAVIGATION SYSTEM - FIXED
// ======================
function setupNavigation() {
    if (!document.querySelector('.navbar')) {
        createNavigationBar();
    }
    
    setupMobileMenu();
    highlightActiveNav();
}

function createNavigationBar() {
    const header = document.createElement('nav');
    header.className = 'navbar';
    header.innerHTML = `
        <div class="nav-container">
            <a href="/" class="nav-brand">
                <span style="font-size: 1.5rem; transform: rotate(180deg); display: inline-block;">🔗</span>
                <span style="font-weight: 800; margin-left: 8px;">Sankofa Circle</span>
            </a>
            
            <div class="nav-links">
                <a href="/" class="nav-link">Home</a>
                <a href="/app" class="nav-link">Get Support</a>
                <a href="/listener-choice" class="nav-link">For Listeners</a>
                <a href="/about" class="nav-link">About</a>
                <a href="/contact" class="nav-link">Contact</a>
                
                <button id="themeToggle" class="theme-toggle" aria-label="Toggle theme">
                    <i class="fas fa-moon"></i>
                </button>
            </div>
            
            <button class="mobile-menu-btn" aria-label="Toggle menu">
                <i class="fas fa-bars"></i>
            </button>
        </div>
    `;
    
    document.body.insertBefore(header, document.body.firstChild);
    
    // Add navigation styles
    addNavigationStyles();
    
    // Setup event listeners AFTER creating the navbar
    setupThemeToggle();
    setupMobileMenu();
}

function addNavigationStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .navbar {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1000;
            background: rgba(10, 15, 28, 0.95);
            backdrop-filter: blur(10px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            padding: 0;
        }
        
        .nav-container {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 16px 24px;
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .nav-brand {
            font-size: 1.5rem;
            font-weight: 800;
            color: #00D8A0;
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        
        .nav-brand:hover {
            color: #2E86DE;
        }
        
        .nav-links {
            display: flex;
            align-items: center;
            gap: 24px;
        }
        
        .nav-link {
            color: #94A3B8;
            text-decoration: none;
            font-weight: 500;
            padding: 8px 16px;
            border-radius: 10px;
            transition: all 0.3s;
        }
        
        .nav-link:hover {
            color: #FFFFFF;
            background: rgba(255, 255, 255, 0.1);
        }
        
        .nav-link.active {
            color: #00D8A0;
            background: rgba(0, 216, 160, 0.1);
        }
        
        .mobile-menu-btn {
            display: none;
            background: none;
            border: none;
            color: #FFFFFF;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 8px;
        }
        
        @media (max-width: 768px) {
            .mobile-menu-btn {
                display: block;
            }
            
            .nav-links {
                display: none;
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                background: rgba(10, 15, 28, 0.98);
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                padding: 16px;
                flex-direction: column;
                gap: 8px;
                backdrop-filter: blur(20px);
            }
            
            .nav-links.show {
                display: flex;
            }
            
            .nav-link {
                width: 100%;
                text-align: center;
                padding: 16px;
            }
        }
    `;
    
    document.head.appendChild(style);
}

function setupMobileMenu() {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
            const icon = menuBtn.querySelector('i');
            if (navLinks.classList.contains('show')) {
                icon.className = 'fas fa-times';
                menuBtn.setAttribute('aria-expanded', 'true');
            } else {
                icon.className = 'fas fa-bars';
                menuBtn.setAttribute('aria-expanded', 'false');
            }
        });
        
        document.addEventListener('click', (e) => {
            if (!menuBtn.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('show');
                menuBtn.querySelector('i').className = 'fas fa-bars';
                menuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }
}

function highlightActiveNav() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath || 
            (currentPath.startsWith(linkPath) && linkPath !== '/')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

// ======================
// EVENT LISTENERS
// ======================
function setupEventListeners() {
    document.addEventListener('click', (e) => {
        if (e.target.dataset.action) {
            handleDataAction(e.target.dataset.action, e.target);
        }
        
        if (e.target.classList.contains('modal-overlay')) {
            e.target.remove();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal-overlay');
            modals.forEach(modal => modal.remove());
            
            const mobileMenu = document.querySelector('.nav-links.show');
            if (mobileMenu) {
                mobileMenu.classList.remove('show');
                const menuBtn = document.querySelector('.mobile-menu-btn');
                if (menuBtn) {
                    menuBtn.querySelector('i').className = 'fas fa-bars';
                    menuBtn.setAttribute('aria-expanded', 'false');
                }
            }
        }
    });
}

function handleDataAction(action, element) {
    switch(action) {
        case 'toggle-theme':
            toggleTheme();
            break;
        case 'go-back':
            goBack();
            break;
        case 'show-donation':
            showDonationPopup();
            break;
        case 'share':
            shareContent(element.dataset.shareType);
            break;
    }
}

// ======================
// UTILITY FUNCTIONS
// ======================
function showToast(message, type = 'info') {
    document.querySelectorAll('.toast').forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="${icons[type] || icons.info}"></i>
        <span>${message}</span>
        <button class="toast-close" aria-label="Close">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    document.body.appendChild(toast);
    
    toast.querySelector('.toast-close').addEventListener('click', () => {
        toast.remove();
    });
    
    setTimeout(() => {
        if (toast.parentNode) {
            toast.style.animation = 'toastOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }
    }, 5000);
}

function showModal(title, content) {
    document.querySelectorAll('.modal-overlay').forEach(modal => modal.remove());
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" aria-label="Close">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    
    modal.querySelector('.modal-close').addEventListener('click', () => {
        closeModal(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal);
        }
    });
    
    return modal;
}

function closeModal(modal) {
    modal.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
        if (modal.parentNode) {
            modal.remove();
            document.body.style.overflow = '';
        }
    }, 300);
}

function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast('Copied to clipboard!', 'success');
    });
}

function shareContent(type) {
    const url = window.location.href;
    const title = document.title;
    const text = 'Check out Sankofa Circle - Ghana\'s social support platform';
    
    const shareData = { title, text, url };
    
    switch(type) {
        case 'whatsapp':
            window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank');
            break;
        case 'facebook':
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
            break;
        case 'twitter':
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank');
            break;
        default:
            if (navigator.share) {
                navigator.share(shareData).catch(console.error);
            } else {
                copyToClipboard(url);
            }
    }
}

// ======================
// OFFLINE DETECTION
// ======================
function setupOfflineDetection() {
    window.addEventListener('online', () => {
        showToast('You are back online', 'success');
        if (socket && !socket.connected) {
            initSocketConnection();
        }
    });
    
    window.addEventListener('offline', () => {
        showToast('You are offline. Some features may not work.', 'warning');
    });
}

// ======================
// KEYBOARD SHORTCUTS
// ======================
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if (e.target.matches('input, textarea, select')) return;
        
        if ((e.ctrlKey || e.metaKey) && e.key === 't') {
            e.preventDefault();
            toggleTheme();
        }
        
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal-overlay');
            if (modals.length > 0) {
                closeModal(modals[modals.length - 1]);
            }
        }
    });
}

// ======================
// SOCKET CONNECTION
// ======================
function initSocketConnection() {
    if (socket && socket.connected) return;
    
    const serverUrl = window.location.origin;
    
    socket = io(serverUrl, {
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        timeout: 20000,
        transports: ['websocket', 'polling']
    });
    
    socket.on('connect', () => {
        console.log('✅ Connected to server');
        showToast('Connected to Sankofa Circle', 'success');
        connectionAttempts = 0;
    });
    
    socket.on('disconnect', () => {
        console.log('❌ Disconnected from server');
        showToast('Disconnected from server. Reconnecting...', 'warning');
    });
    
    socket.on('connect_error', (error) => {
        console.error('🔌 Connection error:', error);
        connectionAttempts++;
        
        if (connectionAttempts >= MAX_RECONNECT_ATTEMPTS) {
            showToast('Unable to connect to server. Please check your internet.', 'error');
        }
    });
    
    socket.on('stats-update', (stats) => {
        window.dispatchEvent(new CustomEvent('stats-updated', { detail: stats }));
    });
}

// ======================
// HELPER FUNCTIONS
// ======================
function goBack() {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.href = '/';
    }
}

function loadUserPreferences() {
    try {
        const preferences = localStorage.getItem('sankofaPreferences');
        if (preferences) {
            return JSON.parse(preferences);
        }
    } catch (error) {
        console.error('Error loading preferences:', error);
    }
    return null;
}

function showDonationPopup(amount = null) {
    const modalContent = `
        <div class="text-center space-y-6">
            <div class="text-4xl" style="color: #FF9F43;">💝</div>
            <div>
                <h4 class="h4">Support Our Community</h4>
                <p class="text-secondary">Help keep Sankofa Circle free for everyone</p>
            </div>
            
            <div class="space-y-3">
                <button class="btn btn-energy btn-block" onclick="processDonation(10)">
                    <i class="fas fa-heart"></i> Donate ₵10
                </button>
                <button class="btn btn-primary btn-block" onclick="processDonation(50)">
                    <i class="fas fa-star"></i> Donate ₵50
                </button>
                <button class="btn btn-sunshine btn-block" onclick="processDonation(100)">
                    <i class="fas fa-crown"></i> Donate ₵100
                </button>
                <button class="btn btn-ghost btn-block" onclick="showCustomDonation()">
                    <i class="fas fa-edit"></i> Custom Amount
                </button>
            </div>
            
            <p class="text-sm text-tertiary">
                All donations support free emotional support for Ghanaians
            </p>
        </div>
    `;
    
    showModal('Support Sankofa Circle', modalContent);
}

function processDonation(amount) {
    if (socket && socket.connected) {
        socket.emit('submit-donation', {
            amount: amount,
            currency: 'GHS',
            method: 'web'
        });
        
        showToast(`Thank you for your ₵${amount} donation! 💙`, 'success');
        closeModal(document.querySelector('.modal-overlay'));
    } else {
        showToast('Donation system offline. Please try again later.', 'error');
    }
}

function showCustomDonation() {
    const modalContent = `
        <div class="space-y-6">
            <div class="text-center">
                <div class="text-4xl mb-4" style="color: #00D8A0;">💰</div>
                <h4 class="h4">Custom Donation</h4>
            </div>
            
            <div class="space-y-4">
                <div>
                    <label class="form-label">Amount (₵)</label>
                    <input type="number" id="customAmount" class="form-input" 
                           placeholder="Enter amount" min="1" step="1" value="10">
                </div>
                
                <div>
                    <label class="form-label">Message (Optional)</label>
                    <textarea id="donationMessage" class="form-textarea" 
                              placeholder="Add a message of support..." rows="3"></textarea>
                </div>
            </div>
            
            <div class="flex gap-3">
                <button class="btn btn-primary flex-1" onclick="processCustomDonation()">
                    <i class="fas fa-paper-plane"></i> Donate
                </button>
                <button class="btn btn-secondary" onclick="showDonationPopup()">
                    Back
                </button>
            </div>
        </div>
    `;
    
    showModal('Custom Donation', modalContent);
    
    setTimeout(() => {
        document.getElementById('customAmount').focus();
    }, 100);
}

function processCustomDonation() {
    const amount = parseInt(document.getElementById('customAmount').value);
    const message = document.getElementById('donationMessage').value;
    
    if (!amount || amount < 1) {
        showToast('Please enter a valid amount', 'error');
        return;
    }
    
    if (socket && socket.connected) {
        socket.emit('submit-donation', {
            amount: amount,
            currency: 'GHS',
            method: 'web',
            message: message
        });
        
        showToast(`Thank you for your ₵${amount} donation! 💙`, 'success');
        closeModal(document.querySelector('.modal-overlay'));
    } else {
        showToast('Donation system offline. Please try again later.', 'error');
    }
}

// ======================
// INITIALIZATION
// ======================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export functions to window
window.toggleTheme = toggleTheme;
window.goBack = goBack;
window.showToast = showToast;
window.showModal = showModal;
window.copyToClipboard = copyToClipboard;
window.shareContent = shareContent;
window.showDonationPopup = showDonationPopup;
window.processDonation = processDonation;
window.showCustomDonation = showCustomDonation;
window.processCustomDonation = processCustomDonation;