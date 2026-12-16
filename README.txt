සිංහල Knowledge LK — Firebase Edition
======================================

මෙම version එක Firebase Authentication සහ Cloud Firestore සමඟ සම්බන්ධ කර ඇත.

අඩංගු ගොනු
- index.html: Website structure + Firebase SDK
- style.css: Website design
- script.js: Firebase connection, public video listing, secure admin functions

GitHub Pages වෙත update කිරීම
1. ZIP එක extract කරන්න.
2. GitHub repository එකේ පැරණි index.html, style.css, script.js වෙනුවට මෙම ගොනු තුන upload/replace කරන්න. README.txt ද replace කළ හැක.
3. GitHub Pages deploy වන තෙක් රැඳී website එක refresh කරන්න.

Firebase පරීක්ෂා කිරීම්
1. Firebase Console → Authentication → Sign-in method තුළ Email/Password Enabled විය යුතුය.
2. Authentication → Users තුළ admin account එක තිබිය යුතුය.
3. එම account එකේ UID එක script.js හි ADMIN_UID අගයට හරියටම සමාන විය යුතුය. දැනට සකසා ඇත්තේ ලබාදුන් UID එකයි.
4. Firestore Database → Rules තුළ admin UID එකට videos collection එක create/update/delete කිරීමට අවසර දෙන rules publish කර තිබිය යුතුය. Public read අවසරය නිසා visitors ලාට වීඩියෝ බැලිය හැක.
5. Login කිරීමේදී unauthorized-domain දෝෂයක් ආවොත් Authentication → Settings → Authorized domains වෙත ගොස් ඔබගේ GitHub Pages domain එක (උදා: username.github.io) එක් කරන්න.

භාවිතය
- සාමාන්‍ය visitors: Firestore videos collection එකේ පළ කර ඇති වීඩියෝ බලයි.
- Admin: Admin Login → Firebase email/password → වීඩියෝ Add / Edit / Delete.
- වීඩියෝ දත්ත Firestore තුළ සුරැකෙන නිසා වෙනත් device එකකින්ද පෙන්වයි.
- Save/bookmark සහ theme preference මෙම device/browser එකේ පමණක් තබා ඇත.
- YouTube වීඩියෝ embed කර පෙන්වයි; download නොකරයි. සමහර YouTube වීඩියෝවල embedding අක්‍රිය කර තිබිය හැක.

ආරක්ෂාව
Firebase web config එක browser එකට පෙනෙන public configuration එකකි. එය password එකක් නොවේ. ආරක්ෂාව සඳහා Firebase Authentication සහ Firestore Security Rules භාවිතා කරයි. Admin password එක කිසිවිටක script.js තුළ ලියන්න එපා. ADMIN_UID පරීක්ෂාව UI පැත්තේ අමතර පාලනයක් පමණක් වන අතර සැබෑ ලිවීමේ ආරක්ෂාව Firestore Rules මඟින් පාලනය වේ.

සටහන: Firestore collection එකේ තවම ලේඛන නොමැති නම් වීඩියෝ ලැයිස්තුව හිස්ව පෙන්වයි. Admin Dashboard එකෙන් පළමු වීඩියෝව එක් කරන්න.

Theme
- Minimal, clean layout with Light and Dark modes.
- Use the sun/moon button in the top navigation to switch modes.
- Your selected mode is saved in this browser using localStorage.
