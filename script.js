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
const starterVideos = [
 {id:"sample1",title:"HTML, CSS සහ JavaScript මූලික පාඩම",url:"https://www.youtube.com/watch?v=UB1O30fR-EE",category:"Web Development",description:"වෙබ් අඩවියක් නිර්මාණය කිරීමේ මූලික කරුණු ඉගෙනගන්න. මෙය ආදර්ශ වීඩියෝවකි."},
 {id:"sample2",title:"Artificial Intelligence කියන්නේ මොකක්ද?",url:"https://www.youtube.com/watch?v=ad79nYk2keg",category:"Artificial Intelligence",description:"AI තාක්ෂණය සහ එහි භාවිතයන් ගැන මූලික හැඳින්වීමක්."},
 {id:"sample3",title:"Python Programming for Beginners",url:"https://www.youtube.com/watch?v=_uQrJ0TkZlc",category:"Programming",description:"Python programming ආරම්භ කිරීමට අවශ්‍ය මූලික දැනුම."},
 {id:"sample4",title:"Computer Basics for Beginners",url:"https://www.youtube.com/watch?v=O5nskjZ_GoI",category:"Computer Technology",description:"පරිගණක භාවිතය සහ මූලික පරිගණක දැනුම."},
 {id:"sample5",title:"Graphic Design Fundamentals",url:"https://www.youtube.com/watch?v=YqQx75OPRA0",category:"Graphic Design",description:"හොඳ නිර්මාණයක් සඳහා අවශ්‍ය මූලික design principles."},
 {id:"sample6",title:"Learn English – Basic Conversation",url:"https://www.youtube.com/watch?v=juKd26qkNAw",category:"English Learning",description:"දෛනික ජීවිතයේ භාවිතා වන සරල ඉංග්‍රීසි සංවාද."}
];
const $ = s => document.querySelector(s);
const getVideos = () => {try{return JSON.parse(localStorage.getItem("klk_videos")) || starterVideos}catch{return starterVideos}};
let videos = getVideos(), activeFilter="all", currentVideo=null, saved = JSON.parse(localStorage.getItem("klk_saved")||"[]");
const saveVideos = () => localStorage.setItem("klk_videos",JSON.stringify(videos));
const ytId = url => {try{const u=new URL(url);if(u.hostname.includes("youtu.be"))return u.pathname.slice(1);if(u.searchParams.get("v"))return u.searchParams.get("v");const m=u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/);return m?m[1]:null}catch{return null}};
const thumb = v => `https://img.youtube.com/vi/${ytId(v.url)}/hqdefault.jpg`;
const catInfo = name => CATEGORIES.find(c=>c.name===name) || {name,si:name,icon:"📘",color:"#5b8cff"};
function renderCategories(){ $("#categoryGrid").innerHTML=CATEGORIES.map(c=>`<button class="category-card" data-category="${c.name}" style="--glow:${c.color}"><span class="category-icon">${c.icon}</span><b>${c.si}</b><small>${videos.filter(v=>v.category===c.name).length} වීඩියෝ</small></button>`).join(""); }
function renderFilters(){ $("#filterChips").innerHTML=`<button class="chip ${activeFilter==="all"?"selected":""}" data-filter="all">සියල්ල</button>`+CATEGORIES.map(c=>`<button class="chip ${activeFilter===c.name?"selected":""}" data-filter="${c.name}">${c.si}</button>`).join("");}
function renderVideos(){
 const query=($("#videoSearch").value||"").toLowerCase().trim(), sort=$("#sortSelect").value;
 let list=videos.filter(v=>(activeFilter==="all"||v.category===activeFilter)&&(`${v.title} ${v.description} ${v.category}`.toLowerCase().includes(query)));
 if(sort==="title")list.sort((a,b)=>a.title.localeCompare(b.title));
 $("#videoGrid").innerHTML=list.map(v=>{const c=catInfo(v.category);return `<article class="video-card" data-open="${v.id}"><div class="thumb"><img loading="lazy" src="${thumb(v)}" alt="" onerror="this.src='https://placehold.co/640x360/182746/ffffff?text=Knowledge+LK'"><span class="video-category">${c.icon} ${c.si}</span><span class="play-badge">▶</span></div><div class="video-card-content"><h3>${escapeHtml(v.title)}</h3><p>${escapeHtml(v.description||"අධ්‍යාපනික වීඩියෝවක්.")}</p><div class="card-bottom"><span>▶ YouTube වීඩියෝ</span><button class="bookmark ${saved.includes(v.id)?"saved":""}" data-save="${v.id}" title="Save video">${saved.includes(v.id)?"♥":"♡"}</button></div></div></article>`}).join("");
 $("#emptyState").classList.toggle("hidden",list.length>0);$("#statVideos").textContent=videos.length;$("#statCategories").textContent=CATEGORIES.length;
}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function refresh(){renderCategories();renderFilters();renderVideos();renderAdmin();}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function openVideo(id){const v=videos.find(x=>x.id===id);if(!v)return;currentVideo=v;const idY=ytId(v.url);if(!idY){toast("වලංගු YouTube link එකක් නොවේ.");return;}$("#playerWrap").innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(idY)}?autoplay=1&rel=0" title="${escapeHtml(v.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;$("#modalCategory").textContent=catInfo(v.category).si;$("#modalTitle").textContent=v.title;$("#modalDescription").textContent=v.description||"";$("#youtubeLink").href=v.url;$("#modalSave").textContent=saved.includes(v.id)?"♥ Saved":"♡ Save";$("#videoModal").classList.remove("hidden");}
function closeModal(id){$("#"+id).classList.add("hidden");if(id==="videoModal")$("#playerWrap").innerHTML="";}
function toggleSave(id){saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];localStorage.setItem("klk_saved",JSON.stringify(saved));renderVideos();if(currentVideo?.id===id)$("#modalSave").textContent=saved.includes(id)?"♥ Saved":"♡ Save";toast(saved.includes(id)?"Saved to your list":"Removed from saved list");}
document.addEventListener("click",e=>{const cat=e.target.closest("[data-category]");if(cat){activeFilter=cat.dataset.category;renderFilters();renderVideos();$("#library").scrollIntoView({behavior:"smooth"});}const chip=e.target.closest("[data-filter]");if(chip){activeFilter=chip.dataset.filter;renderFilters();renderVideos();}const card=e.target.closest("[data-open]");if(card&&!e.target.closest("[data-save]"))openVideo(card.dataset.open);const save=e.target.closest("[data-save]");if(save){e.stopPropagation();toggleSave(save.dataset.save);}const close=e.target.closest("[data-close]");if(close)closeModal(close.dataset.close);});
$("#modalSave").addEventListener("click",()=>currentVideo&&toggleSave(currentVideo.id));
$("#videoSearch").addEventListener("input",renderVideos);$("#sortSelect").addEventListener("change",renderVideos);
function doSearch(){const q=$("#heroSearch").value;$("#videoSearch").value=q;renderVideos();$("#library").scrollIntoView({behavior:"smooth"});}
$("#heroSearchBtn").addEventListener("click",doSearch);$("#heroSearch").addEventListener("keydown",e=>{if(e.key==="Enter")doSearch()});
$("#themeBtn").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("klk_theme",document.body.classList.contains("light")?"light":"dark")});
if(localStorage.getItem("klk_theme")==="light")document.body.classList.add("light");
$("#mobileMenu").addEventListener("click",()=>$(".desktop-nav").classList.toggle("open"));
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>$(".desktop-nav").classList.remove("open")));
$("#year").textContent=new Date().getFullYear();

// Demo admin panel. This is intentionally client-side only; do not use as production authentication.
$("#openAdmin").addEventListener("click",()=>{$("#adminModal").classList.remove("hidden");$("#adminLogin").classList.remove("hidden");$("#adminPanel").classList.add("hidden");$("#loginError").textContent="";});
$("#loginForm").addEventListener("submit",e=>{e.preventDefault();if($("#adminUser").value==="admin"&&$("#adminPass").value==="knowledge123"){$("#adminLogin").classList.add("hidden");$("#adminPanel").classList.remove("hidden");renderAdmin();}else $("#loginError").textContent="Username හෝ Password වැරදියි.";});
$("#logoutBtn").addEventListener("click",()=>{$("#adminModal").classList.add("hidden");$("#adminLogin").classList.remove("hidden");$("#adminPanel").classList.add("hidden");});
function renderAdmin(){
 $("#adminVideoCount").textContent=videos.length;$("#adminCategoryCount").textContent=CATEGORIES.length;$("#adminListCount").textContent=videos.length+" items";
 $("#videoCategory").innerHTML=CATEGORIES.map(c=>`<option value="${c.name}">${c.si}</option>`).join("");
 $("#adminVideoList").innerHTML=videos.map(v=>`<div class="admin-video-item"><img src="${thumb(v)}" alt=""><div><b>${escapeHtml(v.title)}</b><small>${escapeHtml(catInfo(v.category).si)}</small></div><button data-edit="${v.id}">Edit</button><button class="delete-btn" data-delete="${v.id}">Delete</button></div>`).join("")||"<p class='login-hint'>තවම වීඩියෝ එකතු කර නැහැ.</p>";
}
function resetForm(){$("#videoForm").reset();$("#editId").value="";$("#formHeading").textContent="＋ අලුත් වීඩියෝවක් එක් කරන්න";$("#submitVideo").textContent="වීඩියෝව එක් කරන්න";$("#cancelEdit").classList.add("hidden");}
$("#videoForm").addEventListener("submit",e=>{e.preventDefault();const url=$("#videoUrl").value.trim(),id=ytId(url);if(!id){$("#formMessage").textContent="කරුණාකර නිවැරදි YouTube URL එකක් ඇතුළත් කරන්න.";return;}const editId=$("#editId").value;const item={id:editId||("v"+Date.now()),title:$("#videoTitle").value.trim(),url,category:$("#videoCategory").value,description:$("#videoDescription").value.trim()};if(editId){videos=videos.map(v=>v.id===editId?item:v);toast("වීඩියෝව යාවත්කාලීන කළා.");}else{videos.unshift(item);toast("අලුත් වීඩියෝව එක් කළා.");}saveVideos();resetForm();$("#formMessage").textContent="";refresh();});
$("#adminVideoList").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]");const del=e.target.closest("[data-delete]");if(edit){const v=videos.find(x=>x.id===edit.dataset.edit);if(!v)return;$("#editId").value=v.id;$("#videoTitle").value=v.title;$("#videoUrl").value=v.url;$("#videoCategory").value=v.category;$("#videoDescription").value=v.description||"";$("#formHeading").textContent="✎ වීඩියෝව සංස්කරණය කරන්න";$("#submitVideo").textContent="වෙනස්කම් සුරකින්න";$("#cancelEdit").classList.remove("hidden");$("#videoForm").scrollIntoView({behavior:"smooth"});}if(del){if(confirm("මෙම වීඩියෝව ඉවත් කරන්නද?")){videos=videos.filter(v=>v.id!==del.dataset.delete);saved=saved.filter(x=>x!==del.dataset.delete);localStorage.setItem("klk_saved",JSON.stringify(saved));saveVideos();refresh();toast("වීඩියෝව ඉවත් කළා.");}}});
$("#cancelEdit").addEventListener("click",resetForm);
["videoModal","adminModal"].forEach(id=>$("#"+id).addEventListener("click",e=>{if(e.target.id===id)closeModal(id)}));
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal("videoModal");closeModal("adminModal")}});
refresh();