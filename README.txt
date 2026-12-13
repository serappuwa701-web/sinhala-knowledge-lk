සිංහල Knowledge LK — Website Starter
======================================

ආරම්භ කරන ආකාරය
1. ZIP file එක Extract කරන්න.
2. index.html file එක Chrome / Edge / Firefox browser එකෙන් open කරන්න.
3. අන්තර්ජාල සම්බන්ධතාවය තිබිය යුතුයි (Google Fonts සහ YouTube thumbnails/player සඳහා).

Admin Demo Login
Username: admin
Password: knowledge123

Admin භාවිතය
- Header එකේ Admin Login ඔබන්න.
- Demo credentials යොදා login වෙන්න.
- YouTube video URL, title, category සහ description ඇතුළත් කර වීඩියෝ එකතු කරන්න.
- Edit / Delete buttons මඟින් වීඩියෝ කළමනාකරණය කරන්න.

වැදගත් — Production / Security
මෙය HTML, CSS සහ JavaScript පමණක් භාවිතා කරන front-end prototype එකකි.
Admin login එක client-side demo එකක් වන අතර ආරක්ෂිත authentication එකක් නොවේ.
දත්ත browser එකේ LocalStorage තුළ පමණක් ගබඩා වේ. වෙනත් device එකකින් හෝ browser එකකින්
එම දත්ත ස්වයංක්‍රීයව නොපෙනේ. Public website එකක් ලෙස deploy කිරීමට පෙර Firebase
Authentication + Firestore වැනි backend එකක් සම්බන්ධ කර admin access ආරක්ෂා කරන්න.

YouTube භාවිතය
- Website එකේ වීඩියෝ embed කරන්නේ YouTube player හරහාය.
- Video එකක් එක් කිරීමට public/embeddable YouTube URL එකක් භාවිතා කරන්න.
- Video owner විසින් embedding අක්‍රිය කර ඇත්නම් player එකේ වීඩියෝව නොපෙන්විය හැක.
- මෙම project එක YouTube වීඩියෝ download නොකරයි; embed පමණක් කරයි.

Files
index.html  - Website structure
style.css   - Design, responsive layout, animations
script.js   - Search, categories, video player, bookmarks, demo admin
README.txt  - Instructions
