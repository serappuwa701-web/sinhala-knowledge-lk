// Sinhala Knowledge LK — Firebase-powered website
const CATEGORIES = [
  {name:"Computer Technology",si:"පරිගණක තාක්ෂණය",icon:"💻",color:"#4d8eff"},
  {name:"Artificial Intelligence",si:"කෘත්‍රිම බුද්ධිය",icon:"🤖",color:"#9a70ff"},
  {name:"Web Development",si:"වෙබ් නිර්මාණය",icon:"🌐",color:"#37c9d9"},
  {name:"Graphic Design",si:"ග්‍රැෆික් නිර්මාණය",icon:"🎨",color:"#ff8cba"},
  {name:"Video Editing",si:"වීඩියෝ සංස්කරණය",icon:"🎬",color:"#ff9b55"},
  {name:"Programming",si:"ක්‍රමලේඛනය",icon:"⌘",color:"#68d6a5"},
  {name:"Science & Technology",si:"විද්‍යාව සහ තාක්ෂණය",icon:"🔬",color:"#72a6ff"},
  {name:"English Learning",si:"ඉංග්‍රීසි ඉගෙනුම",icon:"🇬🇧",color:"#e7c35c"},
  {name:"Mathematics",si:"ගණිතය",icon:"📐",color:"#8f9cff"},
  {name:"Online Business",si:"Online ව්‍යාපාර",icon:"📈",color:"#50d5bd"}
];

// Firebase web configuration supplied for the Sinhala Knowledge LK project.
const firebaseConfig = {
  apiKey: "AIzaSyADsWwrxRDmhsB6-rvume-tVmKIkl9dbkM",
  authDomain: "sinhala-knowledge-lk.firebaseapp.com",
  projectId: "sinhala-knowledge-lk",
  storageBucket: "sinhala-knowledge-lk.firebasestorage.app",
  messagingSenderId: "1084798658963",
  appId: "1:1084798658963:web:796ae1a9705faf17e1e066",
  measurementId: "G-29ELEW76Q8"
};
const ADMIN_UID = "QX5p03djATdra6xeUJ9VZIPhGPl1";
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const videoCollection = db.collection("videos");

const $ = s => document.querySelector(s);
let videos = [], activeFilter = "all", currentVideo = null;
let saved = JSON.parse(localStorage.getItem("klk_saved") || "[]");
let isAuthorizedAdmin = false;
const ytId = url => { try { const u = new URL(url); if (u.hostname.includes("youtu.be")) return u.pathname.slice(1); if (u.searchParams.get("v")) return u.searchParams.get("v"); const m = u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/); return m ? m[1] : null; } catch { return null; } };
const thumb = v => `https://img.youtube.com/vi/${ytId(v.url)}/hqdefault.jpg`;
const catInfo = name => CATEGORIES.find(c => c.name === name) || {name,si:name,icon:"📘",color:"#5b8cff"};
function escapeHtml(s="") { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function toast(msg) { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); }
function renderCategories() { $("#categoryGrid").innerHTML=CATEGORIES.map(c=>`<button class="category-card" data-category="${c.name}" style="--glow:${c.color}"><span class="category-icon">${c.icon}</span><b>${c.si}</b><small>${videos.filter(v=>v.category===c.name).length} වීඩියෝ</small></button>`).join(""); }
function renderFilters() { $("#filterChips").innerHTML=`<button class="chip ${activeFilter==="all"?"selected":""}" data-filter="all">සියල්ල</button>`+CATEGORIES.map(c=>`<button class="chip ${activeFilter===c.name?"selected":""}" data-filter="${c.name}">${c.si}</button>`).join(""); }
function renderVideos() {
 const query=( $("#videoSearch").value || "").toLowerCase().trim(), sort=$("#sortSelect").value;
 let list=videos.filter(v=>(activeFilter==="all"||v.category===activeFilter)&&(`${v.title} ${v.description||""} ${v.category}`.toLowerCase().includes(query)));
 if(sort==="title") list.sort((a,b)=>a.title.localeCompare(b.title));
 $("#videoGrid").innerHTML=list.map(v=>{const c=catInfo(v.category);return `<article class="video-card" data-open="${escapeHtml(v.id)}"><div class="thumb"><img loading="lazy" src="${thumb(v)}" alt="" onerror="this.src='https://placehold.co/640x360/182746/ffffff?text=Knowledge+LK'"><span class="video-category">${c.icon} ${c.si}</span><span class="play-badge">▶</span></div><div class="video-card-content"><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.description||"අධ්‍යාපනික වීඩියෝවක්.")}</p><div class="card-bottom"><span>▶ YouTube වීඩියෝ</span><button class="bookmark ${saved.includes(v.id)?"saved":""}" data-save="${escapeHtml(v.id)}" title="Save video">${saved.includes(v.id)?"♥":"♡"}</button></div></div></article>`;}).join("");
 $("#emptyState").classList.toggle("hidden",list.length>0); $("#statVideos").textContent=videos.length; $("#statCategories").textContent=CATEGORIES.length;
}
function renderAdmin() {
 if(!isAuthorizedAdmin) return;
 $("#adminVideoCount").textContent=videos.length; $("#adminCategoryCount").textContent=CATEGORIES.length; $("#adminListCount").textContent=videos.length+" items";
 $("#videoCategory").innerHTML=CATEGORIES.map(c=>`<option value="${c.name}">${c.si}</option>`).join("");
 $("#adminVideoList").innerHTML=videos.map(v=>`<div class="admin-video-item"><img src="${thumb(v)}" alt=""><div><b>${escapeHtml(v.title)}</b><small>${escapeHtml(catInfo(v.category).si)}</small></div><button data-edit="${escapeHtml(v.id)}">Edit</button><button class="delete-btn" data-delete="${escapeHtml(v.id)}">Delete</button></div>`).join("")||"<p class='login-hint'>තවම වීඩියෝ එකතු කර නැහැ. ඉහත form එක භාවිතා කරන්න.</p>";
}
function refresh() { renderCategories(); renderFilters(); renderVideos(); renderAdmin(); }
function openVideo(id) { const v=videos.find(x=>x.id===id); if(!v)return; currentVideo=v; const y=ytId(v.url); if(!y){toast("වලංගු YouTube link එකක් නොවේ.");return;} $("#playerWrap").innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(y)}?autoplay=1&rel=0" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`; $("#modalCategory").textContent=catInfo(v.category).si; $("#modalTitle").textContent=v.title; $("#modalDescription").textContent=v.description||""; $("#youtubeLink").href=v.url; $("#modalSave").textContent=saved.includes(v.id)?"♥ Saved":"♡ Save"; $("#videoModal").classList.remove("hidden"); }
function closeModal(id) { $("#"+id).classList.add("hidden"); if(id==="videoModal")$("#playerWrap").innerHTML=""; }
function toggleSave(id) { saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]; localStorage.setItem("klk_saved",JSON.stringify(saved)); renderVideos(); if(currentVideo?.id===id)$("#modalSave").textContent=saved.includes(id)?"♥ Saved":"♡ Save"; toast(saved.includes(id)?"Saved to your list":"Removed from saved list"); }
function resetForm() { $("#videoForm").reset(); $("#editId").value=""; $("#formHeading").textContent="＋ අලුත් වීඩියෝවක් එක් කරන්න"; $("#submitVideo").textContent="වීඩියෝව එක් කරන්න"; $("#cancelEdit").classList.add("hidden"); }

// Public visitors read the published video collection. Firestore rules control access.
videoCollection.orderBy("createdAt","desc").onSnapshot(snapshot=>{
 videos=snapshot.docs.map(doc=>({id:doc.id,...doc.data()}));
 refresh();
}, error=>{
 console.error("Firestore read error:",error);
 toast("වීඩියෝ ලබාගැනීමට නොහැකි වුණා. Firebase Firestore Rules පරීක්ෂා කරන්න.");
});

// Authentication state is checked against the one authorized admin UID.
auth.onAuthStateChanged(async user=>{
 if(user && user.uid===ADMIN_UID) {
   isAuthorizedAdmin=true; $("#adminLogin").classList.add("hidden"); $("#adminPanel").classList.remove("hidden"); renderAdmin();
 } else {
   isAuthorizedAdmin=false;
   if(user) { await auth.signOut(); $("#loginError").textContent="මෙම ගිණුමට Admin අවසරය ලබා දී නැහැ."; }
   $("#adminLogin").classList.remove("hidden"); $("#adminPanel").classList.add("hidden");
 }
});

$("#openAdmin").addEventListener("click",()=>{
 $("#adminModal").classList.remove("hidden"); $("#loginError").textContent="";
 if(auth.currentUser && auth.currentUser.uid===ADMIN_UID){$("#adminLogin").classList.add("hidden");$("#adminPanel").classList.remove("hidden");}
 else {$("#adminLogin").classList.remove("hidden");$("#adminPanel").classList.add("hidden");}
});
$("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault(); const btn=$("#loginSubmit"); btn.disabled=true; btn.textContent="Signing in…"; $("#loginError").textContent="";
 try { const result=await auth.signInWithEmailAndPassword($("#adminEmail").value.trim(),$("#adminPass").value); if(result.user.uid!==ADMIN_UID){await auth.signOut();throw new Error("මෙම ගිණුමට Admin අවසරය ලබා දී නැහැ.");} }
 catch(err) { console.error(err); let msg=err.message||"Login අසාර්ථකයි."; if(err.code==="auth/invalid-credential"||err.code==="auth/wrong-password"||err.code==="auth/user-not-found")msg="Email හෝ Password වැරදියි."; if(err.code==="auth/unauthorized-domain")msg="Firebase Authentication → Settings → Authorized domains තුළ ඔබගේ GitHub Pages domain එක එක් කරන්න."; $("#loginError").textContent=msg; }
 finally {btn.disabled=false;btn.textContent="Secure Login →";}
});
$("#logoutBtn").addEventListener("click",async()=>{await auth.signOut();$("#adminModal").classList.add("hidden");resetForm();});

$("#videoForm").addEventListener("submit",async e=>{
 e.preventDefault(); if(!isAuthorizedAdmin){$("#formMessage").textContent="Admin අවසරය අවශ්‍යයි.";return;}
 const url=$("#videoUrl").value.trim(); if(!ytId(url)){$("#formMessage").textContent="කරුණාකර නිවැරදි YouTube URL එකක් ඇතුළත් කරන්න.";return;}
 const editId=$("#editId").value, item={title:$("#videoTitle").value.trim(),url,category:$("#videoCategory").value,description:$("#videoDescription").value.trim(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 const btn=$("#submitVideo"); btn.disabled=true;
 try {
   if(editId) await videoCollection.doc(editId).update(item);
   else await videoCollection.add({...item,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
   resetForm(); $("#formMessage").textContent=""; toast(editId?"වීඩියෝව යාවත්කාලීන කළා.":"අලුත් වීඩියෝව එක් කළා.");
 } catch(err) { console.error(err); $("#formMessage").textContent="සුරැකීමට නොහැකි වුණා. Firebase Rules සහ internet connection පරීක්ෂා කරන්න."; }
 finally {btn.disabled=false;}
});
$("#adminVideoList").addEventListener("click",async e=>{
 const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
 if(edit){const v=videos.find(x=>x.id===edit.dataset.edit);if(!v)return;$("#editId").value=v.id;$("#videoTitle").value=v.title;$("#videoUrl").value=v.url;$("#videoCategory").value=v.category;$("#videoDescription").value=v.description||"";$("#formHeading").textContent="✎ වීඩියෝව සංස්කරණය කරන්න";$("#submitVideo").textContent="වෙනස්කම් සුරකින්න";$("#cancelEdit").classList.remove("hidden");$("#videoForm").scrollIntoView({behavior:"smooth"});}
 if(del && confirm("මෙම වීඩියෝව Firestore වෙතින් ඉවත් කරන්නද?")){try{await videoCollection.doc(del.dataset.delete).delete();saved=saved.filter(x=>x!==del.dataset.delete);localStorage.setItem("klk_saved",JSON.stringify(saved));toast("වීඩියෝව ඉවත් කළා.");}catch(err){console.error(err);toast("මකා දැමීමට නොහැකි වුණා. අවසර පරීක්ෂා කරන්න.");}}
});
$("#cancelEdit").addEventListener("click",resetForm);

document.addEventListener("click",e=>{
 const cat=e.target.closest("[data-category]");if(cat){activeFilter=cat.dataset.category;renderFilters();renderVideos();$("#library").scrollIntoView({behavior:"smooth"});}
 const chip=e.target.closest("[data-filter]");if(chip){activeFilter=chip.dataset.filter;renderFilters();renderVideos();}
 const card=e.target.closest("[data-open]");if(card&&!e.target.closest("[data-save]"))openVideo(card.dataset.open);
 const save=e.target.closest("[data-save]");if(save){e.stopPropagation();toggleSave(save.dataset.save);}
 const close=e.target.closest("[data-close]");if(close)closeModal(close.dataset.close);
});
$("#modalSave").addEventListener("click",()=>currentVideo&&toggleSave(currentVideo.id));
$("#videoSearch").addEventListener("input",renderVideos);$("#sortSelect").addEventListener("change",renderVideos);
function doSearch(){ $("#videoSearch").value=$("#heroSearch").value;renderVideos();$("#library").scrollIntoView({behavior:"smooth"}); }
$("#heroSearchBtn").addEventListener("click",doSearch);$("#heroSearch").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch();});
// Light + dark theme toggle; saved locally without affecting Firebase data.
const savedTheme=localStorage.getItem("klk_theme");
if(savedTheme==="dark") document.body.classList.remove("light");
else document.body.classList.add("light");
function updateThemeButton(){
 const light=document.body.classList.contains("light");
 $("#themeBtn").textContent=light?"☾":"☼";
 $("#themeBtn").title=light?"Dark mode":"Light mode";
 $("#themeBtn").setAttribute("aria-label",light?"Switch to dark mode":"Switch to light mode");
}
updateThemeButton();
$("#themeBtn").addEventListener("click",()=>{
 document.body.classList.toggle("light");
 localStorage.setItem("klk_theme",document.body.classList.contains("light")?"light":"dark");
 updateThemeButton();
});
$("#mobileMenu").addEventListener("click",()=>$(".desktop-nav").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$(".desktop-nav").classList.remove("open")));
$("#year").textContent=new Date().getFullYear();
["videoModal","adminModal"].forEach(id=>$("#"+id).addEventListener("click",e=>{if(e.target.id===id)closeModal(id);}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal("videoModal");closeModal("adminModal");}});
renderCategories();renderFilters();renderVideos();
