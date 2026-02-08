# Bike Service Shop – React Native App

Android app for a bike service shop: login, register/search customers, and manage service history with job cards and bills (images stored on device). Uses **React Native (Expo)** and **SQLite** (expo-sqlite).

## Features

1. **Login** – Default credentials: `admin` / `admin123`
2. **Home** – Search customer or Add new customer
3. **Register customer** – Vehicle number, Customer name, Mobile number
4. **Search customer** – By vehicle number → Service history list
5. **Service detail** – Service amount, Job card image, Bill image
6. **Add service** – Amount, notes, Upload Job card, Upload Bill (camera or gallery)
7. **Edit service** – Update amount, notes, job card, bill

Data and images are stored locally on the device (SQLite + file system).

## Prerequisites

- **Node.js** (v18 or later) – [nodejs.org](https://nodejs.org)
- **npm** or **yarn**
- **Expo account** (free) – [expo.dev](https://expo.dev) – for building APK with EAS
- **Android device** or emulator for testing

## Setup and run

1. Open a terminal in the project folder:
   ```bash
   cd BikeServiceApp
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the app:
   ```bash
   npx expo start
   ```

4. Run on Android:
   - Press `a` in the terminal, or
   - Scan the QR code with **Expo Go** on your Android phone (same network), or
   - Use an Android emulator

## Build APK (installable on Android)

You need an Expo account and EAS CLI.

1. Install EAS CLI (one time):
   ```bash
   npm install -g eas-cli
   ```

2. Log in to Expo:
   ```bash
   eas login
   ```

3. Build APK (preview profile = APK for testing):
   ```bash
   eas build --platform android --profile preview
   ```

4. When the build finishes, Expo will show a download link for the `.apk`. Download and install it on your Android device (enable “Install from unknown sources” if prompted).

To build a release AAB for Play Store, use:
```bash
eas build --platform android --profile production
```

## Project structure

- `App.js` – Entry, DB init, navigation
- `database/db.js` – SQLite init and schema
- `database/services.js` – All DB operations (login, customers, services)
- `screens/` – Login, Home, Register, Search, Service History, Service Detail, Add Service, Edit Service
- `utils/imageHelper.js` – Pick/take photos, copy to app storage
- `styles/theme.js` – Colors and spacing

## Database (SQLite)

- **users** – username, password (default admin/admin123)
- **customers** – vehicle_number, customer_name, mobile_number
- **services** – customer_id, service_amount, job_card_path, bill_path, notes, service_date

Job card and bill images are saved under the app’s document directory and their file paths are stored in the `services` table.

## Optional: custom app icon and splash

To use your own icon and splash:

1. Add images to an `assets` folder, e.g.:
   - `assets/icon.png` (1024×1024)
   - `assets/splash.png` (e.g. 1284×2778)
   - `assets/adaptive-icon.png` (1024×1024, Android)

2. In `app.json`, set:
   - `"icon": "./assets/icon.png"`
   - Under `splash`: `"image": "./assets/splash.png"`
   - Under `android.adaptiveIcon`: `"foregroundImage": "./assets/adaptive-icon.png"`

Then run `eas build` again.
