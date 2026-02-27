// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyBUTGkVuUJKOPCdNchLqwyl4AzU_JlG9tQ",
    authDomain: "digitoolify-348a3.firebaseapp.com",
    databaseURL: "https://digitoolify-348a3-default-rtdb.firebaseio.com",
    projectId: "digitoolify-348a3",
    storageBucket: "digitoolify-348a3.firebasestorage.app",
    messagingSenderId: "674415147829",
    appId: "1:674415147829:web:40ee682f1b3f7f907dea7c"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Global Variables
let currentApp = null;
let apps = [];
let settings = {};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    try {
        await Promise.all([
            loadApps(),
            loadSettings()
        ]);
        updateUI();
        hideLoadingState();
    } catch (error) {
        console.error('Failed to initialize app:', error);
        showError('Failed to load application data');
    }
}

// Load apps from Firebase Realtime Database
function loadApps() {
    return new Promise((resolve, reject) => {
        database.ref('apps').on('value', (snapshot) => {
            apps = [];
            snapshot.forEach((childSnapshot) => {
                apps.push({
                    id: childSnapshot.key,
                    ...childSnapshot.val()
                });
            });
            renderApps();
            resolve();
        }, (error) => {
            console.error('Error loading apps:', error);
            reject(error);
        });
    });
}

// Load settings from Firebase Realtime Database
function loadSettings() {
    return new Promise((resolve, reject) => {
        database.ref('settings').on('value', (snapshot) => {
            settings = snapshot.val() || {};
            updateNavigation();
            resolve();
        }, (error) => {
            console.error('Error loading settings:', error);
            reject(error);
        });
    });
}

// Update UI with loaded data
function updateUI() {
    renderApps();
    updateNavigation();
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
        <div class="app-card glass-dark rounded-xl p-3 sm:p-4 lg:p-5 neon-border hover:neon-border cursor-pointer">
            <div class="flex flex-col items-center text-center">
                <!-- Large Logo with 3:4 aspect ratio -->
                <div class="w-32 h-40 sm:w-36 sm:h-48 lg:w-40 lg:h-52 xl:w-44 xl:h-56 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center overflow-hidden mb-3">
                    ${app.logoUrl ? 
                        `<img src="${app.logoUrl}" alt="${app.name}" class="w-full h-full object-cover">` :
                        `<i class="fas fa-mobile-alt text-3xl sm:text-4xl lg:text-5xl text-white"></i>`
                    }
                </div>
                
                <!-- Tight Cluster of Elements -->
                <div class="w-full space-y-2 mb-3">
                    <h3 class="font-bold text-sm sm:text-base lg:text-lg">${app.name}</h3>
                    
                    <div class="flex justify-center">
                        <span class="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-semibold border border-blue-500/30">Updated</span>
                    </div>
                </div>
                
                <!-- Button moved higher -->
                <button 
                    onclick="openPasswordModal('${app.id}')"
                    class="unlock-btn w-full py-2 sm:py-2.5 px-3 sm:px-4 rounded-lg font-semibold text-white text-sm sm:text-base"
                >
                    <i class="fas fa-unlock mr-1 sm:mr-2"></i>Unlock Download
                </button>
            </div>
        </div>
    `).join('');
}

// Update navigation links
function updateNavigation() {
    const whatsappLink = document.getElementById('whatsappLink');
    const youtubeLink = document.getElementById('youtubeLink');
    const telegramLink = document.getElementById('telegramLink');
    
    if (settings.whatsappLink) {
        whatsappLink.href = settings.whatsappLink;
    }
    
    if (settings.youtubeLink) {
        youtubeLink.href = settings.youtubeLink;
    }
    
    if (settings.telegramLink) {
        telegramLink.href = settings.telegramLink;
    }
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
    
    if (currentApp.logoUrl) {
        modalAppIcon.innerHTML = `<img src="${currentApp.logoUrl}" alt="${currentApp.name}" class="w-full h-full object-cover">`;
    } else {
        modalAppIcon.innerHTML = '<i class="fas fa-mobile-alt text-3xl sm:text-4xl"></i>';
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
function checkPassword() {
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
        
        // Wait exactly 3 seconds
        setTimeout(() => {
            hideLoadingOverlay();
            redirectToDownload(currentApp.downloadUrl);
            showSuccess('Download started successfully!');
        }, 3000);
        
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

// Redirect to download
function redirectToDownload(downloadUrl) {
    if (!downloadUrl) {
        showError('Download link not available');
        return;
    }
    
    // Redirect to the download URL
    window.location.href = downloadUrl;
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
