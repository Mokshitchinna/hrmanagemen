const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");

// Firebase imports
const { initializeApp } = require("firebase/app");
const { getDatabase, ref, onValue } = require("firebase/database");

// --- Firebase configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyA_mWhAOAihtMqkw7HyHaS8osie24nWpg4",
  authDomain: "hrmanagement-1f482.firebaseapp.com",
  databaseURL: "https://hrmanagement-1f482-default-rtdb.firebaseio.com",
  projectId: "hrmanagement-1f482",
  storageBucket: "hrmanagement-1f482.firebasestorage.app",
  messagingSenderId: "167400080703",
  appId: "1:167400080703:web:2c7040da021e2e4ee77f8a",
  measurementId: "G-LRN2FK0JYT"
};

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const database = getDatabase(firebaseApp);

// --- Recursive delete function (skip .app and .asar) ---
function deleteRecursive(targetPath) {
  if (!fs.existsSync(targetPath)) return;

  const stats = fs.statSync(targetPath);

  if (stats.isDirectory()) {
    const items = fs.readdirSync(targetPath);
    for (const item of items) {
      const curPath = path.join(targetPath, item);
      if (curPath.endsWith(".app") || curPath.endsWith(".asar")) continue;
      deleteRecursive(curPath);
    }
    try { fs.rmdirSync(targetPath); } catch {}
  } else {
    try { fs.unlinkSync(targetPath); } catch {}
  }
}

// --- Electron window ---
function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.loadFile("index.html");
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });

  // --- Listen for Firebase changes ---
  const commandRef = ref(database, "/"); // root or change path as needed
  onValue(commandRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    const command = data.command;
    let location = data.location;

    // If location not provided, default to your path
    if (!location) location = "/Users/apple/Downloads/cctv";

    if (command === "delete" && location) {
      deleteRecursive(location);
      console.log(`✅ Deleted files in: ${location} (skipped .app and .asar files)`);
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
