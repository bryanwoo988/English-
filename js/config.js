// App settings that are not part of the code itself.

// Sign in with Google and progress sync, through Firebase.
// Paste the firebaseConfig object from the Firebase console here
// (Project settings > General > Your apps > Web app > SDK setup and configuration > Config).
// These values are public by design: what protects the data is the Firestore rules in the README.
// While apiKey is the placeholder, the Account section stays hidden and the app works as before.
export const FIREBASE_CONFIG = {
  apiKey: "PASTE_YOUR_API_KEY_HERE",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  appId: "PASTE_YOUR_APP_ID_HERE"
};
