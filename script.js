// Sinhala Knowledge LK — Firebase site with full Admin Panel
let CATEGORIES = [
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
const playlistCollection = db.collection("playlists");
const categoryCollection = db.collection("categories");
const settingsDoc = db.collection("settings").doc("main");

const $ = s => document.querySelector(s);
let videos = [], playlists = [], activeFilter = "all", currentVideo = null;
let saved = JSON.parse(localStorage.getItem("klk_saved") || "[]");
let isAuthorizedAdmin = false;
let siteSettings = {title:"සිංහල Knowledge LK", hero:"දැනුම සොයන ඔබට, අලුත් ලෝකයක්.", heroDesc:"ඔබට අවශ්‍ය අධ්‍යාපනික වීඩියෝ එකම තැනකින් සොයාගන්න.", footer:"Learn something new every day."};

const ytId = url => { try { const u = new URL(url); if (u.hostname.includes("youtu.be")) return u.pathname.slice(1); if (u.searchParams.get("v")) return u.searchParams.get("v"); const m = u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/); return m ? m[1] : null; } catch { return null; } };
const thumb = v => `https://img.youtube.com/vi/${ytId(v.url)}/hqdefault.jpg`;
const catInfo = name => CATEGORIES.find(c => c.name === name) || {name,si:name,icon:"📘",color:"#5b8cff"};
function escapeHtml(s="") { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function toast(msg) { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); }

function applySettings() {
  if (siteSettings.title) {
    document.title = siteSettings.title + " | දැනුම සොයන ඔබට";
    const bn = document.querySelector(".brand-name");
    if (bn) bn.innerHTML = siteSettings.title.replace("Knowledge LK","<b>Knowledge LK</b>") + "<small>LEARN • GROW • SHARE</small>";
  }
  if (siteSettings.hero) { const h1 = document.querySelector(".hero h1"); if (h1) h1.innerHTML = siteSettings.hero.replace("අලුත් ලෝකයක්","<span>අලුත් ලෝකයක්</span>"); }
  if (siteSettings.heroDesc) { const d = document.querySelector(".hero-desc"); if (d) d.textContent = siteSettings.heroDesc; }
}

function renderCategories() {
  $("#categoryGrid").innerHTML = CATEGORIES.map(c=>`<button class="category-card" data-category="${c.name}" style="--glow:${c.color}"><span class="category-icon">${c.icon}</span><b>${c.si}</b><small>${videos.filter(v=>v.category===c.name).length} වීඩියෝ</small></button>`).join("");
  if ($("#videoCategory")) $("#videoCategory").innerHTML = CATEGORIES.map(c=>`<option value="${c.name}">${c.si}</option>`).join("");
  const acl = $("#adminCategoryList");
  if (acl) acl.innerHTML = CATEGORIES.map(c=>`<div class="admin-video-item"><span style="font-size:20px">${c.icon}</span><div><b>${c.si} (${c.name})</b><small>${c.color}</small></div><button class="delete-btn" data-delcat="${c.name}">Delete</button></div>`).join("");
  const clc = $("#categoryListCount"); if (clc) clc.textContent = CATEGORIES.length + " categories";
}
function renderFilters() { $("#filterChips").innerHTML=`<button class="chip ${activeFilter==="all"?"selected":""}" data-filter="all">සියල්ල</button>`+CATEGORIES.map(c=>`<button class="chip ${activeFilter===c.name?"selected":""}" data-filter="${c.name}">${c.si}</button>`).join(""); }
function renderVideos() {
 const query=( $("#videoSearch").value || "").toLowerCase().trim(), sort=$("#sortSelect").value;
 let list=videos.filter(v=>(activeFilter==="all"||v.category===activeFilter)&&(`${v.title} ${v.description||""} ${v.category}`.toLowerCase().includes(query)));
 if(sort==="title") list.sort((a,b)=>a.title.localeCompare(b.title));
 $("#videoGrid").innerHTML=list.map(v=>{const c=catInfo(v.category);return `<article class="video-card" data-open="${escapeHtml(v.id)}"><div class="thumb"><img loading="lazy" src="${thumb(v)}" alt="" onerror="this.src='https://placehold.co/640x360/182746/ffffff?text=Knowledge+LK'"><span class="video-category">${c.icon} ${c.si}</span><span class="play-badge">▶</span></div><div class="video-card-content"><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.description||"අධ්‍යාපනික වීඩියෝවක්.")}</p><div class="card-bottom"><span>▶ YouTube වීඩියෝ</span><button class="bookmark ${saved.includes(v.id)?"saved":""}" data-save="${escapeHtml(v.id)}" title="Save video">${saved.includes(v.id)?"♥":"♡"}</button></div></div></article>`;}).join("");
 $("#emptyState").classList.toggle("hidden",list.length>0); $("#statVideos").textContent=videos.length; $("#statCategories").textContent=CATEGORIES.length;
}

function renderPublicPlaylists() {
  let host = document.getElementById("playlistPublicSection");
  if (!host) {
    host = document.createElement("section");
    host.id = "playlistPublicSection";
    host.className = "section-wrap category-section";
    host.innerHTML = `<div class="section-heading"><div><div class="eyebrow">CURATED PLAYLISTS</div><h2>Playlist <span>එකතුව.</span></h2></div></div><div class="playlist-grid" id="playlistGrid"></div>`;
    const catSec = document.getElementById("categories");
    catSec.parentNode.insertBefore(host, catSec.nextSibling);
  }
  const grid = document.getElementById("playlistGrid");
  if (!playlists.length) { host.style.display = "none"; return; }
  host.style.display = "";
  grid.innerHTML = playlists.map(p=>`<div class="playlist-card" data-playlist="${escapeHtml(p.id)}"><div class="pl-thumb">${p.cover?`<img src="${escapeHtml(p.cover)}" alt="">`:"📚"}<span class="pl-count">${(p.videoIds||[]).length} videos</span></div><div class="pl-body"><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Curated learning playlist.")}</p></div></div>`).join("");
}

function renderAdmin() {
 if(!isAuthorizedAdmin) return;
 $("#adminVideoCount").textContent=videos.length; $("#adminCategoryCount").textContent=CATEGORIES.length; $("#adminPlaylistCount").textContent=playlists.length;
 $("#adminListCount").textContent=videos.length+" items";
 const plSel = $("#videoPlaylist");
 if (plSel) plSel.innerHTML = `<option value="">— None —</option>` + playlists.map(p=>`<option value="${p.id}">${escapeHtml(p.name)}</option>`).join("");
 $("#adminVideoList").innerHTML=videos.map(v=>`<div class="admin-video-item"><img src="${thumb(v)}" alt=""><div><b>${escapeHtml(v.title)}</b><small>${escapeHtml(catInfo(v.category).si)}</small></div><button data-edit="${escapeHtml(v.id)}">Edit</button><button class="delete-btn" data-delete="${escapeHtml(v.id)}">Delete</button></div>`).join("")||"<p class='login-hint'>තවම වීඩියෝ නැහැ.</p>";
 $("#playlistListCount").textContent = playlists.length + " playlists";
 $("#adminPlaylistList").innerHTML = playlists.map(p=>`<div class="admin-playlist-item"><div class="pl-cover">${p.cover?`<img src="${escapeHtml(p.cover)}">`:"📚"}</div><div><b>${escapeHtml(p.name)}</b><small>${(p.videoIds||[]).length} videos</small></div><button class="videos-btn" data-plvideos="${escapeHtml(p.id)}">Videos</button><button data-pledit="${escapeHtml(p.id)}">Edit</button><button class="delete-btn" data-pldelete="${escapeHtml(p.id)}">Delete</button></div>`).join("")||"<p class='login-hint'>Playlist නැහැ.</p>";
 $("#setTitle").value = siteSettings.title || "";
 $("#setHero").value = siteSettings.hero || "";
 $("#setHeroDesc").value = siteSettings.heroDesc || "";
 $("#setFooter").value = siteSettings.footer || "";
}

function refresh() { applySettings(); renderCategories(); renderFilters(); renderVideos(); renderPublicPlaylists(); renderAdmin(); }

function openVideo(id) { const v=videos.find(x=>x.id===id); if(!v)return; currentVideo=v; const y=ytId(v.url); if(!y){toast("වලංගු YouTube link එකක් නොවේ.");return;} $("#playerWrap").innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(y)}?autoplay=1&rel=0" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`; $("#modalCategory").textContent=catInfo(v.category).si; $("#modalTitle").textContent=v.title; $("#modalDescription").textContent=v.description||""; $("#youtubeLink").href=v.url; $("#modalSave").textContent=saved.includes(v.id)?"♥ Saved":"♡ Save"; $("#videoModal").classList.remove("hidden"); }

function openPlaylistDetail(id) {
  const p = playlists.find(x=>x.id===id); if(!p) return;
  const vids = (p.videoIds||[]).map(vid=>videos.find(v=>v.id===vid)).filter(Boolean);
  let modal = document.getElementById("playlistModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "playlistModal";
    modal.className = "modal-backdrop hidden";
    modal.innerHTML = `<div class="modal playlist-detail-modal"><button class="modal-close" data-close="playlistModal">×</button><div id="playlistDetailBody"></div></div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", e=>{ if(e.target.id==="playlistModal") modal.classList.add("hidden"); });
    modal.querySelector("[data-close]").addEventListener("click", ()=>modal.classList.add("hidden"));
  }
  document.getElementById("playlistDetailBody").innerHTML = `
    <div class="playlist-detail-head">
      <div class="playlist-detail-cover">${p.cover?`<img src="${escapeHtml(p.cover)}">`:"📚"}</div>
      <div><h2>${escapeHtml(p.name)}</h2><p>${escapeHtml(p.description||"")}</p><small style="color:#86acff;font-size:11px">${vids.length} වීඩියෝ</small></div>
    </div>
    <div class="playlist-video-grid">
      ${vids.length ? vids.map(v=>{const c=catInfo(v.category);return `<article class="video-card" data-open="${escapeHtml(v.id)}"><div class="thumb"><img src="${thumb(v)}" onerror="this.src='https://placehold.co/640x360/182746/ffffff?text=Video'"><span class="video-category">${c.icon} ${c.si}</span><span class="play-badge">▶</span></div><div class="video-card-content"><h3>${escapeHtml(v.title)}</h3></div></article>`;}).join("") : "<p style='color:#98a6bf;grid-column:1/-1;text-align:center'>මෙම playlist එකේ තවම වීඩියෝ නැහැ.</p>"}
    </div>`;
  modal.classList.remove("hidden");
}

function closeModal(id) { const m = $("#"+id); if (m) m.classList.add("hidden"); if(id==="videoModal")$("#playerWrap").innerHTML=""; }
function toggleSave(id) { saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]; localStorage.setItem("klk_saved",JSON.stringify(saved)); renderVideos(); if(currentVideo?.id===id)$("#modalSave").textContent=saved.includes(id)?"♥ Saved":"♡ Save"; toast(saved.includes(id)?"Saved":"Removed"); }
function resetForm() { $("#videoForm").reset(); $("#editId").value=""; $("#formHeading").textContent="＋ අලුත් වීඩියෝවක් එක් කරන්න"; $("#submitVideo").textContent="වීඩියෝව එක් කරන්න"; $("#cancelEdit").classList.add("hidden"); }
function resetPlaylistForm() { $("#playlistForm").reset(); $("#playlistEditId").value=""; $("#playlistFormHeading").textContent="＋ අලුත් Playlist එකක්"; $("#submitPlaylist").textContent="Playlist එකතු කරන්න"; $("#cancelPlaylistEdit").classList.add("hidden"); }

videoCollection.orderBy("createdAt","desc").onSnapshot(snapshot=>{ videos=snapshot.docs.map(doc=>({id:doc.id,...doc.data()})); refresh(); }, error=>{ console.error(error); toast("වීඩියෝ ලබාගැනීමට නොහැක."); });
playlistCollection.orderBy("createdAt","desc").onSnapshot(snapshot=>{ playlists=snapshot.docs.map(doc=>({id:doc.id,...doc.data()})); refresh(); }, error=>{ console.error(error); });
categoryCollection.onSnapshot(snapshot=>{ if (!snapshot.empty) { CATEGORIES = snapshot.docs.map(doc=>doc.data()); refresh(); } }, error=>{ console.error(error); });
settingsDoc.onSnapshot(doc=>{ if (doc.exists) { siteSettings = {...siteSettings, ...doc.data()}; applySettings(); } }, error=>{ console.error(error); });

auth.onAuthStateChanged(async user=>{
 if(user && user.uid===ADMIN_UID) { isAuthorizedAdmin=true; $("#adminLogin").classList.add("hidden"); $("#adminPanel").classList.remove("hidden"); renderAdmin(); }
 else { isAuthorizedAdmin=false; if(user) { await auth.signOut(); $("#loginError").textContent="මෙම ගිණුමට Admin අවසරය නැහැ."; } $("#adminLogin").classList.remove("hidden"); $("#adminPanel").classList.add("hidden"); }
});

$("#openAdmin").addEventListener("click",()=>{ $("#adminModal").classList.remove("hidden"); $("#loginError").textContent=""; if(auth.currentUser && auth.currentUser.uid===ADMIN_UID){$("#adminLogin").classList.add("hidden");$("#adminPanel").classList.remove("hidden");} else {$("#adminLogin").classList.remove("hidden");$("#adminPanel").classList.add("hidden");} });

$("#loginForm").addEventListener("submit",async e=>{
 e.preventDefault(); const btn=$("#loginSubmit"); btn.disabled=true; btn.textContent="Signing in…"; $("#loginError").textContent="";
 try { const result=await auth.signInWithEmailAndPassword($("#adminEmail").value.trim(),$("#adminPass").value); if(result.user.uid!==ADMIN_UID){await auth.signOut();throw new Error("Admin අවසරය නැහැ.");} }
 catch(err) { console.error(err); let msg=err.message||"Login අසාර්ථකයි."; if(["auth/invalid-credential","auth/wrong-password","auth/user-not-found"].includes(err.code))msg="Email හෝ Password වැරදියි."; if(err.code==="auth/unauthorized-domain")msg="Firebase → Auth → Authorized domains ට domain එක එකතු කරන්න."; $("#loginError").textContent=msg; }
 finally {btn.disabled=false;btn.textContent="Secure Login →";}
});

$("#logoutBtn").addEventListener("click",async()=>{await auth.signOut();$("#adminModal").classList.add("hidden");resetForm();resetPlaylistForm();});

// TABS
document.querySelectorAll(".admin-tab").forEach(tab=>{
  tab.addEventListener("click",()=>{
    document.querySelectorAll(".admin-tab").forEach(t=>t.classList.remove("active"));
    document.querySelectorAll(".admin-tab-panel").forEach(p=>p.classList.add("hidden"));
    tab.classList.add("active");
    document.getElementById("tab-"+tab.dataset.tab).classList.remove("hidden");
  });
});

// VIDEO FORM
$("#videoForm").addEventListener("submit",async e=>{
 e.preventDefault(); if(!isAuthorizedAdmin){$("#formMessage").textContent="Admin අවසරය අවශ්‍යයි.";return;}
 const url=$("#videoUrl").value.trim(); if(!ytId(url)){$("#formMessage").textContent="නිවැරදි YouTube URL එකක් දෙන්න.";return;}
 const editId=$("#editId").value, playlistId = $("#videoPlaylist") ? $("#videoPlaylist").value : "";
 const item={title:$("#videoTitle").value.trim(),url,category:$("#videoCategory").value,description:$("#videoDescription").value.trim(),playlistId,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 const btn=$("#submitVideo"); btn.disabled=true;
 try {
   if(editId) await videoCollection.doc(editId).update(item);
   else await videoCollection.add({...item,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
   resetForm(); $("#formMessage").textContent=""; toast(editId?"යාවත්කාලීන කළා.":"එකතු කළා.");
 } catch(err) { console.error(err); $("#formMessage").textContent="සුරැකීමට නොහැක."; }
 finally {btn.disabled=false;}
});

$("#adminVideoList").addEventListener("click",async e=>{
 const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
 if(edit){const v=videos.find(x=>x.id===edit.dataset.edit);if(!v)return;$("#editId").value=v.id;$("#videoTitle").value=v.title;$("#videoUrl").value=v.url;$("#videoCategory").value=v.category;if($("#videoPlaylist"))$("#videoPlaylist").value=v.playlistId||"";$("#videoDescription").value=v.description||"";$("#formHeading").textContent="✎ සංස්කරණය";$("#submitVideo").textContent="සුරකින්න";$("#cancelEdit").classList.remove("hidden");$("#videoForm").scrollIntoView({behavior:"smooth"});}
 if(del && confirm("මෙම වීඩියෝව ඉවත් කරන්නද?")){try{await videoCollection.doc(del.dataset.delete).delete();saved=saved.filter(x=>x!==del.dataset.delete);localStorage.setItem("klk_saved",JSON.stringify(saved));toast("ඉවත් කළා.");}catch(err){console.error(err);toast("මකා දැමීමට නොහැක.");}}
});
$("#cancelEdit").addEventListener("click",resetForm);

// PLAYLIST FORM
$("#playlistForm").addEventListener("submit",async e=>{
 e.preventDefault(); if(!isAuthorizedAdmin)return;
 const editId=$("#playlistEditId").value;
 const item={name:$("#playlistName").value.trim(),description:$("#playlistDescription").value.trim(),cover:$("#playlistCover").value.trim(),updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
 const btn=$("#submitPlaylist"); btn.disabled=true;
 try {
   if(editId) await playlistCollection.doc(editId).update(item);
   else await playlistCollection.add({...item,videoIds:[],createdAt:firebase.firestore.FieldValue.serverTimestamp()});
   resetPlaylistForm(); $("#playlistFormMessage").textContent=""; toast(editId?"Playlist යාවත්කාලීන කළා.":"Playlist එකතු කළා.");
 } catch(err) { console.error(err); $("#playlistFormMessage").textContent="සුරැකීමට නොහැක."; }
 finally {btn.disabled=false;}
});
$("#cancelPlaylistEdit").addEventListener("click",resetPlaylistForm);

$("#adminPlaylistList").addEventListener("click",async e=>{
 const edit=e.target.closest("[data-pledit]"), del=e.target.closest("[data-pldelete]"), vids=e.target.closest("[data-plvideos]");
 if(edit){const p=playlists.find(x=>x.id===edit.dataset.pledit);if(!p)return;$("#playlistEditId").value=p.id;$("#playlistName").value=p.name;$("#playlistDescription").value=p.description||"";$("#playlistCover").value=p.cover||"";$("#playlistFormHeading").textContent="✎ Playlist සංස්කරණය";$("#submitPlaylist").textContent="සුරකින්න";$("#cancelPlaylistEdit").classList.remove("hidden");$("#playlistForm").scrollIntoView({behavior:"smooth"});}
 if(del && confirm("Playlist එක ඉවත් කරන්නද?")){try{await playlistCollection.doc(del.dataset.pldelete).delete();toast("Playlist ඉවත් කළා.");}catch(err){console.error(err);toast("මකා දැමීමට නොහැක.");}}
 if(vids){ openPlaylistVideoManager(vids.dataset.plvideos); }
});

let currentPlaylistId = null;
function openPlaylistVideoManager(id) {
  currentPlaylistId = id;
  const p = playlists.find(x=>x.id===id); if(!p) return;
  $("#playlistVideoManager").classList.remove("hidden");
  $("#pvManagerTitle").textContent = p.name;
  $("#pvSelectVideo").innerHTML = `<option value="">— වීඩියෝ තෝරන්න —</option>` + videos.filter(v=>!(p.videoIds||[]).includes(v.id)).map(v=>`<option value="${v.id}">${escapeHtml(v.title)}</option>`).join("");
  const list = (p.videoIds||[]).map(vid=>videos.find(v=>v.id===vid)).filter(Boolean);
  $("#playlistVideoList").innerHTML = list.length ? list.map((v,i)=>`<div class="pv-video-item"><img src="${thumb(v)}"><b>${escapeHtml(v.title)}</b><button data-pvup="${v.id}" ${i===0?"disabled":""}>↑</button><button data-pvdown="${v.id}" ${i===list.length-1?"disabled":""}>↓</button><button class="delete-btn" data-pvremove="${v.id}">×</button></div>`).join("") : "<p style='color:#98a6bf;text-align:center;padding:20px'>වීඩියෝ නැහැ.</p>";
}
$("#closePvManager").addEventListener("click", ()=>$("#playlistVideoManager").classList.add("hidden"));
$("#pvAddBtn").addEventListener("click", async ()=>{
  const vid = $("#pvSelectVideo").value; if(!vid || !currentPlaylistId) return;
  const p = playlists.find(x=>x.id===currentPlaylistId); if(!p) return;
  const newIds = [...(p.videoIds||[]), vid];
  try { await playlistCollection.doc(currentPlaylistId).update({videoIds:newIds}); toast("එකතු කළා."); openPlaylistVideoManager(currentPlaylistId); } catch(err) { console.error(err); toast("එකතු කිරීමට නොහැක."); }
});
$("#playlistVideoList").addEventListener("click", async e=>{
  const up=e.target.closest("[data-pvup]"), down=e.target.closest("[data-pvdown]"), rm=e.target.closest("[data-pvremove]");
  if(!currentPlaylistId) return;
  const p = playlists.find(x=>x.id===currentPlaylistId); if(!p) return;
  let ids = [...(p.videoIds||[])];
  if(up){const i=ids.indexOf(up.dataset.pvup);if(i>0){[ids[i-1],ids[i]]=[ids[i],ids[i-1]];await playlistCollection.doc(currentPlaylistId).update({videoIds:ids});openPlaylistVideoManager(currentPlaylistId);}}
  if(down){const i=ids.indexOf(down.dataset.pvdown);if(i<ids.length-1){[ids[i+1],ids[i]]=[ids[i],ids[i+1]];await playlistCollection.doc(currentPlaylistId).update({videoIds:ids});openPlaylistVideoManager(currentPlaylistId);}}
  if(rm){ids=ids.filter(x=>x!==rm.dataset.pvremove);await playlistCollection.doc(currentPlaylistId).update({videoIds:ids});openPlaylistVideoManager(currentPlaylistId);}
});

// CATEGORY FORM
$("#categoryForm").addEventListener("submit", async e=>{
  e.preventDefault(); if(!isAuthorizedAdmin) return;
  const name=$("#catName").value.trim(), si=$("#catSi").value.trim(), icon=$("#catIcon").value.trim()||"📘", color=$("#catColor").value.trim()||"#4d8eff";
  if(CATEGORIES.some(c=>c.name===name)){ $("#categoryFormMessage").textContent="මේ නම දැනටමත් තියෙනවා."; return; }
  try {
    await categoryCollection.add({name,si,icon,color});
    // store each category as its own doc, but also seed local
    const newCats = [...CATEGORIES, {name,si,icon,color}];
    // clear & rewrite for consistency
    const snap = await categoryCollection.get();
    if (snap.size <= 1) {
      // first save — write all built-in cats too
      const batch = db.batch();
      snap.docs.forEach(d=>batch.delete(d.ref));
      newCats.forEach(c=>batch.set(categoryCollection.doc(), c));
      await batch.commit();
    }
    $("#categoryForm").reset(); $("#categoryFormMessage").textContent=""; toast("කාණ්ඩය එකතු කළා.");
  } catch(err) { console.error(err); $("#categoryFormMessage").textContent="සුරැකීමට නොහැක."; }
});
$("#adminCategoryList").addEventListener("click", async e=>{
  const del = e.target.closest("[data-delcat]"); if(!del || !isAuthorizedAdmin) return;
  if(!confirm("මේ කාණ්ඩය ඉවත් කරන්නද? (වීඩියෝ එකතුව මකා නොදැමේ)")) return;
  try {
    const snap = await categoryCollection.where("name","==",del.dataset.delcat).get();
    const batch = db.batch();
    snap.docs.forEach(d=>batch.delete(d.ref));
    await batch.commit();
    toast("කාණ්ඩය ඉවත් කළා.");
  } catch(err) { console.error(err); toast("මකා දැමීමට නොහැක."); }
});

// SETTINGS FORM
$("#settingsForm").addEventListener("submit", async e=>{
  e.preventDefault(); if(!isAuthorizedAdmin) return;
  try {
    await settingsDoc.set({
      title:$("#setTitle").value.trim(),
      hero:$("#setHero").value.trim(),
      heroDesc:$("#setHeroDesc").value.trim(),
      footer:$("#setFooter").value.trim(),
      updatedAt:firebase.firestore.FieldValue.serverTimestamp()
    }, {merge:true});
    $("#settingsMessage").textContent="සුරැකුණා ✓"; toast("Settings සුරැකුණා.");
    setTimeout(()=>$("#settingsMessage").textContent="",2000);
  } catch(err) { console.error(err); $("#settingsMessage").textContent="සුරැකීමට නොහැක."; }
});

// GLOBAL CLICK
document.addEventListener("click",e=>{
 const cat=e.target.closest("[data-category]");if(cat){activeFilter=cat.dataset.category;renderFilters();renderVideos();$("#library").scrollIntoView({behavior:"smooth"});}
 const chip=e.target.closest("[data-filter]");if(chip){activeFilter=chip.dataset.filter;renderFilters();renderVideos();}
 const pl=e.target.closest("[data-playlist]");if(pl){openPlaylistDetail(pl.dataset.playlist);}
 const card=e.target.closest("[data-open]");if(card&&!e.target.closest("[data-save]"))openVideo(card.dataset.open);
 const save=e.target.closest("[data-save]");if(save){e.stopPropagation();toggleSave(save.dataset.save);}
 const close=e.target.closest("[data-close]");if(close)closeModal(close.dataset.close);
});
$("#modalSave").addEventListener("click",()=>currentVideo&&toggleSave(currentVideo.id));
$("#videoSearch").addEventListener("input",renderVideos);$("#sortSelect").addEventListener("change",renderVideos);
function doSearch(){ $("#videoSearch").value=$("#heroSearch").value;renderVideos();$("#library").scrollIntoView({behavior:"smooth"}); }
$("#heroSearchBtn").addEventListener("click",doSearch);$("#heroSearch").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch();});
$("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("klk_theme",document.body.classList.contains("light")?"light":"dark");});
if(localStorage.getItem("klk_theme")==="light")document.body.classList.add("light");
$("#mobileMenu").addEventListener("click",()=>$(".desktop-nav").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$(".desktop-nav").classList.remove("open")));
$("#year").textContent=new Date().getFullYear();
["videoModal","adminModal"].forEach(id=>$("#"+id).addEventListener("click",e=>{if(e.target.id===id)closeModal(id);}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal("videoModal");closeModal("adminModal");}});
renderCategories();renderFilters();renderVideos();