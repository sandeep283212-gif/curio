# Firebase setup for Curio login

Curio now supports real email/password login using Firebase Authentication.
Follow these steps once. Login will not work until you finish them.

## 1. Create a Firebase project

1. Go to https://console.firebase.google.com
2. Click "Add project", name it (for example "curio"), and follow the steps.
3. You do not need Google Analytics for this project.

## 2. Register a web app

1. In your project, click the web icon (</>) to add a web app.
2. Give it a nickname (for example "curio-web").
3. Do not enable Firebase Hosting.
4. Copy the `firebaseConfig` object shown. You need these six values:
   - apiKey
   - authDomain
   - projectId
   - storageBucket
   - messagingSenderId
   - appId

## 3. Enable email/password sign-in

1. In the Firebase console, open Authentication -> Sign-in method.
2. Click "Email/Password", turn it on, and save.

## 4. Put the config into Curio

Open `firebase-config.js` (and `public/firebase-config.js`) and replace the placeholder values with your own. Example:

```js
window.CURIO_FIREBASE_CONFIG = {
  apiKey: 'AIza...',
  authDomain: 'curio-xxxx.firebaseapp.com',
  projectId: 'curio-xxxx',
  storageBucket: 'curio-xxxx.firebasestorage.app',
  messagingSenderId: '1234567890',
  appId: '1:1234567890:web:abcdef'
};
```

## 5. Redeploy

After you edit the config, redeploy the site (preview first, then production) and test sign up, sign in, and sign out.

## Notes

- Firebase config values are client-side config, not secrets. It is safe to ship them in the app.
- Progress (lessons, quiz score, flashcards) is still saved in this browser only. Signing in keeps your identity; syncing progress across devices is not enabled yet.
- To allow your production domain, add it in Firebase Console -> Authentication -> Settings -> Authorized domains.
