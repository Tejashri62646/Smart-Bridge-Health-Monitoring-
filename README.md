<<<<<<< HEAD
# Smart Bridge Monitoring Dashboard - Local Setup Guide

This guide will help you run the **Smart Bridge Structural Health Monitoring Dashboard** on your local machine using VS Code.

## Prerequisites

1.  **Node.js**: Install the latest LTS version from [nodejs.org](https://nodejs.org/).
2.  **VS Code**: Install [Visual Studio Code](https://code.visualstudio.com/).

## Step-by-Step Instructions

### 1. Download the Code
Download the project files from AI Studio (use the **Export** or **Download ZIP** option in the settings menu).

### 2. Open in VS Code
1.  Extract the ZIP file if you downloaded one.
2.  Open VS Code.
3.  Go to `File > Open Folder...` and select the project folder.

### 3. Install Dependencies
1.  Open the terminal in VS Code (`Ctrl + ` ` or `Terminal > New Terminal`).
2.  Run the following command to install all required libraries:
    ```bash
    npm install
    ```

### 4. Setup Environment Variables
1.  In the root folder, create a new file named `.env`.
2.  Copy the contents from `.env.example` into `.env`.
3.  (Optional) Add your Firebase keys if you want to use your own project, otherwise the default one provided in the code will work for testing.
    ```env
    VITE_FIREBASE_API_KEY=your_api_key
    VITE_FIREBASE_DATABASE_URL=https://bridgehealth-883c9-default-rtdb.asia-southeast1.firebasedatabase.app/
    VITE_FIREBASE_PROJECT_ID=bridgehealth-883c9
    ```

### 5. Run the Application
1.  In the VS Code terminal, run:
    ```bash
    npm run dev
    ```
2.  The terminal will show a link like `http://localhost:5173` (or `http://localhost:3000`).
3.  **Ctrl + Click** the link to open the dashboard in your browser.

## Project Structure

- `src/App.tsx`: Main dashboard logic and UI.
- `src/firebase.ts`: Firebase connection setup.
- `src/index.css`: Custom glassmorphism styles and animations.

## Connecting your Hardware (ESP8266/Arduino)

To send real data from your sensors to this dashboard:
1.  Use the **Firebase ESP8266 Client** library in your Arduino IDE.
2.  Send data to the `/sensors` path in your Realtime Database.
3.  The dashboard will update automatically!
=======
# Smart-Bridge-Health-Monitoring-
>>>>>>> 1ab850c42c3da77011bb2a48654593a724d782e5
