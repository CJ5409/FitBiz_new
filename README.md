# 🏃‍♂️ FitBiz - Comprehensive Fitness Tracking Application

[![React Native](https://img.shields.io/badge/React%20Native-0.81.4-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-54.0.9-black.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue.svg)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-12.3.0-orange.svg)](https://firebase.google.com/)

A production-grade fitness tracking application built with React Native, TypeScript, and advanced sensor integration. Developed as part of Coventry University coursework, demonstrating professional-level mobile development skills and computer science concepts.

## 🎯 Project Overview

FitBiz is a comprehensive fitness application that showcases:
- **Real-time sensor processing** with advanced algorithms
- **Cross-platform mobile development** using React Native
- **Professional UI/UX design** following Material Design principles
- **Firebase cloud integration** for authentication and data sync
- **SQLite local storage** for offline functionality
- **Advanced state management** with React Context
- **Simulator-friendly testing** with intelligent sensor simulation

## ✨ Key Features

### 📱 **Core Functionality**
- **Workout Tracking**: Real-time fitness monitoring with timer and controls
- **Sensor Integration**: DeviceMotion, LightSensor, Barometer, and simulated step counting
- **Analytics Dashboard**: Interactive charts and comprehensive health metrics
- **User Authentication**: Secure Firebase-based login and registration
- **Exercise Management**: Custom workout creation with templates
- **Weather Integration**: Location-based workout recommendations

### 🎨 **UI/UX Excellence**
- Material Design-inspired interface
- Automatic light/dark theme switching
- Responsive design for phones and tablets
- Smooth animations and transitions
- Professional navigation with animated progress bar
- Accessibility-compliant design

### 🔧 **Technical Architecture**
- **TypeScript**: Complete type safety throughout the application
- **React Navigation**: Professional navigation with bottom tabs
- **Context API**: Efficient state management for themes and workouts
- **SQLite**: Local database for offline functionality
- **Firebase**: Cloud authentication and data synchronization
- **Expo Sensors**: Advanced sensor processing and simulation

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (Xcode) or Android Emulator

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/[your-username]/fitbiz-app.git
   cd fitbiz-app
   ```

2. **Install dependencies**
   ```bash
   yarn install
   # or
   npm install
   ```

3. **Set up Firebase**
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication and Firestore
   - Add your Firebase config to `src/services/FirebaseService.ts`

4. **Start the development server**
   ```bash
   npx expo start
   ```

5. **Run on simulator**
   - Press `i` for iOS Simulator
   - Press `a` for Android Emulator
   - Scan QR code with Expo Go for physical device

## 🧪 Testing & Demo

### **iOS Simulator Demo**
The application is optimized for demonstration using the iOS Simulator:

```bash
# Start the app in iOS Simulator
npx expo start --ios

# Test credentials for demo
Email: demo@student.coventry.ac.uk
Password: password123
```

### **Sensor Testing**
Navigate to the "Sensors" tab to test all sensor implementations:
- **DeviceMotion**: 3D acceleration data processing
- **Light Sensor**: Ambient light measurement with time-based simulation
- **Barometer**: Atmospheric pressure monitoring
- **Step Counter**: Advanced algorithm with vector magnitude calculation

## 📊 Technical Implementation

### **Sensor Processing Algorithm**
The step detection implements sophisticated signal processing:
```typescript
// Vector magnitude calculation
magnitude = √(x² + y² + z²)

// Low-pass filtering for noise reduction
filtered = α * previous + (1-α) * current

// Peak detection with temporal validation
steps = detectPeaks(filtered, threshold, minInterval)
```

### **Architecture Highlights**
- **Modular Component Design**: Reusable components following React best practices
- **Type-Safe Development**: Complete TypeScript integration with strict type checking
- **Performance Optimization**: Efficient rendering with React.memo and optimized re-renders
- **Error Handling**: Comprehensive error boundaries and graceful fallbacks
- **Memory Management**: Circular buffers for continuous sensor data processing

## 🏛️ Academic Context

This project was developed as part of **Coventry University Coursework 2 (CW2)**, demonstrating:

### **Computer Science Concepts**
- **Algorithms & Data Structures**: Sensor processing, circular buffers, signal filtering
- **Software Engineering**: Design patterns, SOLID principles, clean architecture
- **Mobile Computing**: Cross-platform development, sensor integration, performance optimization
- **Database Systems**: SQLite operations, Firebase integration, data synchronization
- **User Interface Design**: Material Design, accessibility, responsive layouts

### **Professional Development Skills**
- **Version Control**: Git workflow with meaningful commit messages
- **Documentation**: Comprehensive technical documentation and presentation materials
- **Testing**: Simulator-based testing strategies and error handling
- **Code Quality**: TypeScript, linting, and professional coding standards

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
├── screens/            # Main application screens
├── navigation/         # Navigation configuration
├── context/           # React Context providers
├── services/          # API and database services
├── types/             # TypeScript type definitions
├── utils/             # Utility functions
└── assets/            # Images and static resources

docs/                   # Academic documentation
├── StepCounterTechnicalReport.md
├── UniversityPresentation.md
└── CW2_Demo_Script.html
```

## 🎓 Academic Documentation

The project includes comprehensive academic materials:
- **Technical Report**: Detailed analysis of the step detection algorithm
- **Presentation Outline**: University-level presentation structure
- **Demo Script**: Complete 10-minute demonstration guide with exact words

## 🔄 Development Workflow

### **Git Workflow**
```bash
# Check status
git status

# Stage changes
git add .

# Commit with descriptive message
git commit -m "feat: implement sensor processing algorithm"

# Push to repository
git push origin main
```

### **Available Scripts**
- `yarn start` - Start Expo development server
- `yarn ios` - Run on iOS Simulator
- `yarn android` - Run on Android Emulator
- `yarn web` - Run on web browser

## 🚀 Future Enhancements

- [ ] Push notifications for workout reminders
- [ ] AI-powered workout recommendations using OpenAI API
- [ ] Social features and workout sharing
- [ ] Advanced analytics with machine learning insights
- [ ] Wearable device integration
- [ ] Offline workout synchronization

## 🛡️ Privacy & Security

- **Data Encryption**: All sensitive data encrypted at rest and in transit
- **Firebase Security**: Industry-standard authentication and authorization
- **Local Storage**: Secure SQLite database with proper data isolation
- **Privacy First**: Minimal data collection with user consent

## 📄 License

This project is developed for academic purposes as part of Coventry University coursework. All rights reserved.

## 👨‍💻 Author

**[Your Name]** - Coventry University Student  
Student ID: [Your Student ID]  
Module: [Module Code]  
Coursework: CW2 - Mobile Application Development

---

*Developed with ❤️ using React Native, TypeScript, and Firebase*