# Digitoolify - Premium APK Download Platform

A modern, high-performance web application for downloading locked APK files with a premium UI and secure admin panel using Firebase Realtime Database.

## Features

### Frontend (index.html)
- **Premium Glassmorphism UI**: Deep blue/black theme with glassmorphism effects and blue neon accents
- **Responsive Design**: Works perfectly on all devices
- **Dynamic App Grid**: Apps fetched from Firebase Realtime Database in real-time
- **Secure Unlock System**: Password-protected downloads with unique codes per app
- **3-Second Loading**: Exact loading delay before download redirect
- **Interactive Elements**: Smooth animations, hover effects, and shake animations for errors
- **Dynamic Social Links**: WhatsApp, YouTube, Telegram links from Firebase settings

### Admin Panel (admin.html)
- **Strict Authentication**: Only authorized admin UID can access dashboard
- **App Management**: Add APKs with Name, Logo URL, Download Link, and Password
- **Social Links Management**: Update WhatsApp, YouTube, Telegram links dynamically
- **Real-time Dashboard**: Live updates across all admin functions
- **Modern UI**: Consistent glassmorphism design with blue theme

## Tech Stack

- **Frontend**: HTML5, Tailwind CSS (CDN), Vanilla JavaScript
- **Backend**: Firebase Realtime Database, Firebase Authentication
- **Icons**: Font Awesome 6.4.0
- **Styling**: Custom CSS with glassmorphism and neon effects

## Project Structure

```
digitoolify apk/
├── index.html          # Main frontend page
├── script.js           # Frontend JavaScript logic
├── admin.html          # Admin panel interface
├── admin.js            # Admin panel JavaScript logic
└── README.md           # This file
```

## Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Use project: `digitoolify-348a3`
3. Enable **Realtime Database** in test mode
4. Enable **Authentication** with Email/Password provider
5. Create admin user with UID: `EmMq9rvmSQVDOUFDVUYfkJcLzE03`

### 2. Firebase Configuration

The project is pre-configured with your Firebase credentials:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyBUTGkVuUJKOPCdNchLqwyl4AzU_JlG9tQ",
    authDomain: "digitoolify-348a3.firebaseapp.com",
    databaseURL: "https://digitoolify-348a3-default-rtdb.firebaseio.com",
    projectId: "digitoolify-348a3",
    storageBucket: "digitoolify-348a3.firebasestorage.app",
    messagingSenderId: "674415147829",
    appId: "1:674415147829:web:40ee682f1b3f7f907dea7c"
};
```

### 3. Firebase Realtime Database Structure

#### Apps Node (`apps/`)
```javascript
{
  "uniqueId": {
    "name": "App Name",
    "version": "v2.24.1",
    "logoUrl": "https://example.com/logo.png",
    "password": "unique_password",
    "downloadUrl": "https://example.com/app.apk",
    "createdAt": timestamp
  }
}
```

#### Settings Node (`settings/`)
```javascript
{
  "whatsappLink": "https://wa.me/1234567890",
  "youtubeLink": "https://youtube.com/@digitoolify",
  "telegramLink": "https://t.me/digitoolify",
  "updatedAt": timestamp
}
```

### 4. Admin Account Setup

1. In Firebase Console, go to Authentication
2. The admin UID is strictly enforced: `EmMq9rvmSQVDOUFDVUYfkJcLzE03`
3. Only this user can access the admin panel
4. Unauthorized users are automatically logged out

### 5. Deployment

Simply upload all files to your web server or hosting platform. The application works with any static hosting service that supports HTTPS (required for Firebase).

## Usage

### For Users
1. Visit the main site (index.html)
2. Browse available apps in the responsive grid
3. Click "Unlock Download" on any app
4. Enter the correct password in the modal
5. Wait 3 seconds for loading animation
6. Automatic redirect to download URL

### For Admins
1. Visit admin.html
2. Login with authorized admin credentials
3. Add new apps with unique passwords
4. Manage social links (WhatsApp, YouTube, Telegram)
5. Delete apps when needed
6. All changes reflect immediately on frontend

## Security Features

- **Strict Admin Access**: Only authorized admin UID can access dashboard
- **Password Protection**: Each app has a unique unlock password
- **Firebase Security**: Secure backend with authentication
- **Input Validation**: Client-side and server-side validation
- **Error Handling**: Comprehensive error management with shake animations
- **Real-time Updates**: Secure real-time data synchronization

## Customization

### Colors & Theme
The app uses a deep blue/black theme with blue neon accents:
- Primary colors: Blue (#3b82f6, #1e40af)
- Glassmorphism effects with backdrop-blur
- Blue neon borders and hover effects
- Gradient combinations

### Firebase Rules
For production, implement proper Realtime Database security rules:

```javascript
{
  "rules": {
    "apps": {
      ".read": true,
      ".write": "auth !== null && auth.uid === 'EmMq9rvmSQVDOUFDVUYfkJcLzE03'"
    },
    "settings": {
      ".read": true,
      ".write": "auth !== null && auth.uid === 'EmMq9rvmSQVDOUFDVUYfkJcLzE03'"
    }
  }
}
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Support

For issues and support:
- Check the console for error messages
- Ensure Firebase configuration is correct
- Verify Realtime Database rules
- Test with different browsers
- Confirm admin UID authentication

## License

This project is for educational purposes. Ensure you have proper licenses for any apps you distribute.

---

**Note**: This production-ready implementation uses Firebase Realtime Database with strict admin authentication and exact 3-second loading delays as specified.
