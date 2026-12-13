සිංහල Knowledge LK — Firebase Edition with Playlists

Files:
- index.html
- style.css
- script.js

Setup:
1. Firebase Console → Authentication → Email/Password enable
2. Admin user UID = QX5p03djATdra6xeUJ9VZIPhGPl1
3. Firestore Rules publish (see below)
4. Upload files to GitHub Pages

Firestore Rules:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null && request.auth.uid == "QX5p03djATdra6xeUJ9VZIPhGPl1";
    }
    match /videos/{id} { allow read: if true; allow write: if isAdmin(); }
    match /playlists/{id} { allow read: if true; allow write: if isAdmin(); }
    match /categories/{id} { allow read: if true; allow write: if isAdmin(); }
    match /settings/{id} { allow read: if true; allow write: if isAdmin(); }
  }
}