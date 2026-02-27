// Firebase Configuration - Replace with your config
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Global Variables
let currentApp = null;
let apps = [];
let siteSettings = {};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        await Promise.all([
            loadApps(),
            loadSiteSettings()
        ]);
        updateUI();
        hideLoadingState();
    } catch (error) {
        console.error('Failed to initialize app:', error);
        showError('Failed to load application data');
    }
}

// Load apps from Firebase
async function loadApps() {
    try {
        const snapshot = await db.collection('apps').where('active', '==', true).get();
        apps = [];
        snapshot.forEach(doc => {
            apps.push({
                id: doc.id,
                ...doc.data()
            });
        });
    } catch (error) {
        console.error('Error loading apps:', error);
        throw error;
    }
}

// Load site settings from Firebase
async function loadSiteSettings() {
    try {
        const doc = await db.collection('settings').doc('site').get();
        if (doc.exists) {
            siteSettings = doc.data();
        } else {
            // Default settings
            siteSettings = {
                telegramLink: '#',
                supportLink: '#',
                activeUsers: 0
            };
        }
    } catch (error) {
        console.error('Error loading settings:', error);
        // Use default settings on error
        siteSettings = {
            telegramLink: '#',
            supportLink: '#',
            activeUsers: 0
        };
    }
}

// Update UI with loaded data
function updateUI() {
    renderApps();
    updateNavigation();
    updateUserCount();
}

// Render apps in the grid
function renderApps() {
    const appGrid = document.getElementById('appGrid');
    
    if (apps.length === 0) {
        document.getElementById('emptyState').classList.remove('hidden');
        appGrid.innerHTML = '';
        return;
    }
    
    document.getElementById('emptyState').classList.add('hidden');
    
    appGrid.innerHTML = apps.map(app => `
        <div class="app-card glass-dark rounded-xl p-6 neon-border hover:neon-border cursor-pointer">
            <div class="flex flex-col items-center text-center space-y-4">
                <div class="w-20 h-20 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center overflow-hidden">
                    ${app.iconUrl ? 
                        `<img src="${app.iconUrl}" alt="${app.name}" class="w-full h-full object-cover">` :
                        `<i class="fas fa-mobile-alt text-3xl text-white"></i>`
                    }
                </div>
                
                <div class="flex-1">
                    <h3 class="font-bold text-lg mb-1">${app.name}</h3>
                    <p class="text-sm text-gray-400 mb-2">${app.version || 'Latest Version'}</p>
                    
                    <div class="flex justify-center space-x-2 mb-3">
                        ${app.isPremium ? 
                            '<span class="badge-gold px-2 py-1 rounded-full text-xs font-semibold">Premium Unlocked</span>' :
                            ''
                        }
                        ${app.isUpdated ? 
                            '<span class="bg-green-500/20 text-green-400 px-2 py-1 rounded-full text-xs font-semibold border border-green-500/30">Updated</span>' :
                            ''
                        }
                    </div>
                </div>
                
                <button 
                    onclick="openPasswordModal('${app.id}')"
                    class="unlock-btn w-full py-2 px-4 rounded-lg font-semibold text-white"
                >
                    <i class="fas fa-unlock mr-2"></i>Unlock
                </button>
            </div>
        </div>
    `).join('');
}

// Update navigation links
function updateNavigation() {
    const telegramLink = document.getElementById('telegramLink');
    const supportLink = document.getElementById('supportLink');
    
    if (siteSettings.telegramLink) {
        telegramLink.href = siteSettings.telegramLink;
    }
    
    if (siteSettings.supportLink) {
        supportLink.href = siteSettings.supportLink;
    }
}

// Update user count
function updateUserCount() {
    const activeUsersElement = document.getElementById('activeUsers');
    if (activeUsersElement && siteSettings.activeUsers) {
        // Animate counter
        animateCounter(activeUsersElement, 0, siteSettings.activeUsers, 2000);
    }
}

// Animate counter
function animateCounter(element, start, end, duration) {
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const current = Math.floor(start + (end - start) * progress);
        element.textContent = current.toLocaleString();
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// Hide loading state
function hideLoadingState() {
    document.getElementById('loadingState').classList.add('hidden');
}

// Open password modal
function openPasswordModal(appId) {
    currentApp = apps.find(app => app.id === appId);
    if (!currentApp) return;
    
    const modal = document.getElementById('passwordModal');
    const modalAppName = document.getElementById('modalAppName');
    const modalAppIcon = document.getElementById('modalAppIcon');
    const passwordInput = document.getElementById('passwordInput');
    const errorMessage = document.getElementById('errorMessage');
    
    // Update modal content
    modalAppName.textContent = currentApp.name;
    
    if (currentApp.iconUrl) {
        modalAppIcon.innerHTML = `<img src="${currentApp.iconUrl}" alt="${currentApp.name}" class="w-full h-full object-cover">`;
    } else {
        modalAppIcon.innerHTML = '<i class="fas fa-mobile-alt text-3xl"></i>';
    }
    
    // Reset form
    passwordInput.value = '';
    errorMessage.classList.add('hidden');
    passwordInput.classList.remove('shake');
    
    // Show modal
    modal.classList.remove('hidden');
    
    // Focus input
    setTimeout(() => {
        passwordInput.focus();
    }, 100);
}

// Close modal
function closeModal() {
    const modal = document.getElementById('passwordModal');
    modal.classList.add('hidden');
    currentApp = null;
}

// Check password
async function checkPassword() {
    if (!currentApp) return;
    
    const passwordInput = document.getElementById('passwordInput');
    const errorMessage = document.getElementById('errorMessage');
    const enteredPassword = passwordInput.value.trim();
    
    if (!enteredPassword) {
        showError('Please enter a password');
        return;
    }
    
    if (enteredPassword === currentApp.password) {
        // Correct password
        errorMessage.classList.add('hidden');
        passwordInput.classList.remove('shake');
        
        // Close modal and show loading
        closeModal();
        showLoadingOverlay();
        
        // Simulate preparation time
        setTimeout(() => {
            hideLoadingOverlay();
            triggerDownload(currentApp.downloadUrl);
            showSuccess('Download started successfully!');
        }, 2500);
        
    } else {
        // Wrong password
        errorMessage.classList.remove('hidden');
        passwordInput.classList.add('shake');
        
        // Remove shake animation after it completes
        setTimeout(() => {
            passwordInput.classList.remove('shake');
        }, 500);
        
        // Clear input
        passwordInput.value = '';
        passwordInput.focus();
    }
}

// Show loading overlay
function showLoadingOverlay() {
    document.getElementById('loadingOverlay').classList.remove('hidden');
}

// Hide loading overlay
function hideLoadingOverlay() {
    document.getElementById('loadingOverlay').classList.add('hidden');
}

// Trigger download
function triggerDownload(downloadUrl) {
    if (!downloadUrl) {
        showError('Download link not available');
        return;
    }
    
    // Create temporary link and trigger download
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = '';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Show success toast
function showSuccess(message) {
    showToast(message, 'success');
}

// Show error toast
function showError(message) {
    showToast(message, 'error');
}

// Show toast notification
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    
    const toast = document.createElement('div');
    toast.className = `toast glass-dark rounded-lg p-4 mb-2 flex items-center space-x-3 ${
        type === 'success' ? 'border-green-500/30' :
        type === 'error' ? 'border-red-500/30' :
        'border-blue-500/30'
    } border`;
    
    const icon = type === 'success' ? 'fa-check-circle text-green-400' :
                 type === 'error' ? 'fa-exclamation-circle text-red-400' :
                 'fa-info-circle text-blue-400';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Handle escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});

// Real-time listeners for updates
db.collection('apps').where('active', '==', true).onSnapshot(async (snapshot) => {
    await loadApps();
    renderApps();
});

db.collection('settings').doc('site').onSnapshot(async (doc) => {
    await loadSiteSettings();
    updateNavigation();
    updateUserCount();
});
