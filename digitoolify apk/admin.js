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

// Admin UID for strict authentication
const ADMIN_UID = "EmMq9rvmSQVDOUFDVUYfkJcLzE03";

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const auth = firebase.auth();

// Global Variables
let currentUser = null;
let apps = [];
let siteSettings = {};
let editingAppId = null;

// Initialize the admin panel
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    setupEventListeners();
});

// Check authentication status
function checkAuthStatus() {
    auth.onAuthStateChanged(user => {
        if (user) {
            // Strictly check if user is the authorized admin
            if (user.uid === ADMIN_UID) {
                currentUser = user;
                showDashboard();
                loadDashboardData();
            } else {
                // Unauthorized user - logout immediately and show error
                auth.signOut();
                showLoginError('Unauthorized access. Admin privileges required.');
                showLoginScreen();
            }
        } else {
            showLoginScreen();
        }
    });
}

// Setup event listeners
function setupEventListeners() {
    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // App form
    document.getElementById('appForm').addEventListener('submit', handleAppSubmit);
    
    // Settings form
    document.getElementById('settingsForm').addEventListener('submit', handleSaveSettings);
}

// Show login error
function showLoginError(message) {
    const loginError = document.getElementById('loginError');
    const loginErrorText = document.getElementById('loginErrorText');
    
    loginErrorText.textContent = message;
    loginError.classList.remove('hidden');
    
    // Hide error after 5 seconds
    setTimeout(() => {
        loginError.classList.add('hidden');
    }, 5000);
}

// Handle login
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('emailInput').value;
    const password = document.getElementById('passwordInput').value;
    const loginError = document.getElementById('loginError');
    const loginErrorText = document.getElementById('loginErrorText');
    
    try {
        // Show loading state
        const submitButton = event.target.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Signing in...';
        submitButton.disabled = true;
        
        await auth.signInWithEmailAndPassword(email, password);
        
        // Reset form
        event.target.reset();
        loginError.classList.add('hidden');
        
    } catch (error) {
        console.error('Login error:', error);
        
        // Show error message
        let errorMessage = 'Invalid credentials';
        if (error.code === 'auth/user-not-found') {
            errorMessage = 'User not found';
        } else if (error.code === 'auth/wrong-password') {
            errorMessage = 'Incorrect password';
        } else if (error.code === 'auth/too-many-requests') {
            errorMessage = 'Too many attempts. Try again later';
        }
        
        loginErrorText.textContent = errorMessage;
        loginError.classList.remove('hidden');
        
        // Reset button
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Show login screen
function showLoginScreen() {
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('dashboardScreen').classList.add('hidden');
}

// Show dashboard
function showDashboard() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('dashboardScreen').classList.remove('hidden');
}

// Load dashboard data
async function loadDashboardData() {
    try {
        await Promise.all([
            loadApps(),
            loadSettings()
        ]);
        updateDashboardUI();
    } catch (error) {
        console.error('Failed to load dashboard data:', error);
        showError('Failed to load dashboard data');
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
            renderAppsTable();
            resolve();
        }, (error) => {
            console.error('Error loading apps:', error);
            reject(error);
        });
    });
}

// Load site settings from Firebase Realtime Database
function loadSettings() {
    return new Promise((resolve, reject) => {
        database.ref('settings').on('value', (snapshot) => {
            siteSettings = snapshot.val() || {};
            renderSettingsForm();
            resolve();
        }, (error) => {
            console.error('Error loading settings:', error);
            reject(error);
        });
    });
}

// Update dashboard UI
function updateDashboardUI() {
    renderAppsTable();
    renderSettingsForm();
}

// Render apps table
function renderAppsTable() {
    const appsLoading = document.getElementById('appsLoading');
    const appsTable = document.getElementById('appsTable');
    const appsTableBody = document.getElementById('appsTableBody');
    
    // Hide loading, show table
    appsLoading.classList.add('hidden');
    appsTable.classList.remove('hidden');
    
    if (apps.length === 0) {
        appsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center p-8 text-gray-400">
                    <i class="fas fa-folder-open text-4xl mb-2"></i>
                    <p>No apps added yet</p>
                </td>
            </tr>
        `;
        return;
    }
    
    appsTableBody.innerHTML = apps.map(app => `
        <tr class="table-row border-b border-white/5">
            <td class="p-4">
                <div class="flex items-center space-x-3">
                    <div class="w-12 h-16 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center overflow-hidden">
                        ${app.logoUrl ? 
                            `<img src="${app.logoUrl}" alt="${app.name}" class="w-full h-full object-cover">` :
                            `<i class="fas fa-mobile-alt text-sm text-white"></i>`
                        }
                    </div>
                    <div>
                        <div class="font-medium">${app.name}</div>
                    </div>
                </div>
            </td>
            <td class="p-4 text-gray-300">${app.version || 'N/A'}</td>
            <td class="p-4">
                <code class="bg-white/10 px-2 py-1 rounded text-xs">${app.password}</code>
            </td>
            <td class="p-4">
                <span class="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded border border-green-500/30">Active</span>
            </td>
            <td class="p-4">
                <div class="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                    <button 
                        onclick="editApp('${app.id}')"
                        class="px-3 py-1 rounded text-xs bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors"
                    >
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button 
                        onclick="deleteApp('${app.id}')"
                        class="px-3 py-1 rounded text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                    >
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Render settings form
function renderSettingsForm() {
    document.getElementById('whatsappLink').value = siteSettings.whatsappLink || '';
    document.getElementById('youtubeLink').value = siteSettings.youtubeLink || '';
    document.getElementById('telegramLink').value = siteSettings.telegramLink || '';
}

// Handle add/edit app
async function handleAppSubmit(event) {
    event.preventDefault();
    
    const appData = {
        name: document.getElementById('appName').value,
        version: document.getElementById('appVersion').value,
        logoUrl: document.getElementById('appLogoUrl').value,
        password: document.getElementById('appPassword').value,
        downloadUrl: document.getElementById('appDownloadUrl').value,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    try {
        // Show loading state
        const submitButton = document.getElementById('appSubmitBtn');
        const originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Saving...';
        submitButton.disabled = true;
        
        if (editingAppId) {
            // Update existing app
            appData.updatedAt = firebase.database.ServerValue.TIMESTAMP;
            await database.ref('apps/' + editingAppId).update(appData);
            showSuccess('App updated successfully!');
            cancelEdit();
        } else {
            // Add new app
            appData.createdAt = firebase.database.ServerValue.TIMESTAMP;
            await database.ref('apps').push(appData);
            showSuccess('App added successfully!');
        }
        
        // Reset form
        event.target.reset();
        
    } catch (error) {
        console.error('Error saving app:', error);
        showError('Failed to save app');
    } finally {
        // Reset button
        const submitButton = document.getElementById('appSubmitBtn');
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }
}

// Edit app
function editApp(appId) {
    const app = apps.find(a => a.id === appId);
    if (!app) return;
    
    // Set editing mode
    editingAppId = appId;
    
    // Populate form
    document.getElementById('appName').value = app.name || '';
    document.getElementById('appVersion').value = app.version || '';
    document.getElementById('appLogoUrl').value = app.logoUrl || '';
    document.getElementById('appPassword').value = app.password || '';
    document.getElementById('appDownloadUrl').value = app.downloadUrl || '';
    
    // Update button
    const submitBtn = document.getElementById('appSubmitBtn');
    submitBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Save Changes';
    
    // Show cancel button
    document.getElementById('cancelEditBtn').classList.remove('hidden');
    
    // Scroll to form
    document.getElementById('appForm').scrollIntoView({ behavior: 'smooth' });
}

// Cancel edit
function cancelEdit() {
    editingAppId = null;
    
    // Reset form
    document.getElementById('appForm').reset();
    
    // Reset button
    const submitBtn = document.getElementById('appSubmitBtn');
    submitBtn.innerHTML = '<i class="fas fa-plus mr-2"></i>Add App';
    
    // Hide cancel button
    document.getElementById('cancelEditBtn').classList.add('hidden');
}

// Delete app
async function deleteApp(appId) {
    if (!confirm('Are you sure you want to delete this app? This action cannot be undone.')) {
        return;
    }
    
    try {
        await database.ref('apps/' + appId).remove();
        
        showSuccess('App deleted successfully!');
        
    } catch (error) {
        console.error('Error deleting app:', error);
        showError('Failed to delete app');
    }
}

// Handle save settings
async function handleSaveSettings(event) {
    event.preventDefault();
    
    const settingsData = {
        whatsappLink: document.getElementById('whatsappLink').value,
        youtubeLink: document.getElementById('youtubeLink').value,
        telegramLink: document.getElementById('telegramLink').value,
        updatedAt: firebase.database.ServerValue.TIMESTAMP
    };
    
    try {
        // Show loading state
        const submitButton = event.target.querySelector('button[type="submit"]');
        const originalText = submitButton.innerHTML;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Saving...';
        submitButton.disabled = true;
        
        await database.ref('settings').set(settingsData);
        
        showSuccess('Settings saved successfully!');
        
    } catch (error) {
        console.error('Error saving settings:', error);
        showError('Failed to save settings');
    } finally {
        // Reset button
        const submitButton = event.target.querySelector('button[type="submit"]');
        submitButton.innerHTML = '<i class="fas fa-save mr-2"></i>Save Settings';
        submitButton.disabled = false;
    }
}

// Show section
function showSection(section) {
    // Hide all sections
    document.getElementById('appsSection').classList.add('hidden');
    document.getElementById('settingsSection').classList.add('hidden');
    
    // Remove active class from all tabs
    document.getElementById('appsTab').classList.remove('active');
    document.getElementById('settingsTab').classList.remove('active');
    
    // Show selected section
    if (section === 'apps') {
        document.getElementById('appsSection').classList.remove('hidden');
        document.getElementById('appsTab').classList.add('active');
    } else if (section === 'settings') {
        document.getElementById('settingsSection').classList.remove('hidden');
        document.getElementById('settingsTab').classList.add('active');
    }
}

// Logout
async function logout() {
    try {
        await auth.signOut();
        showLoginScreen();
    } catch (error) {
        console.error('Logout error:', error);
        showError('Failed to logout');
    }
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

// Real-time listeners are already set up in loadApps() and loadSettings() functions
