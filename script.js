const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const avatar = (n) => `https://i.pravatar.cc/100?img=${n}`;
const photos = [
 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900',
 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900',
 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900',
 'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=900',
 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=900',
 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=900',
 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=900',
 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900',
 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900'
];
const seedUsers = [
 ['Aarav Mehta', 'aarav.frames', 11], ['Mia Carter','mia.carter',22], ['Riya Sharma','riya.jpg',32],
 ['Noah Williams','noah.w',12], ['Ananya Rao','ananya.rao',44], ['Leo Martin','leo.creates',15],
 ['Zara Khan','zara.k',47], ['Ishan Patel','ishan.codes',51], ['Sofia Lee','sofialee',23],
 ['Arjun Nair','arjun.nair',59], ['Emma Wilson','emma.w',5], ['Dev Kapoor','dev.visuals',61]
].map((u,i)=>({id:i+1,name:u[0],username:u[1],avatar:avatar(u[2]),bio:'Creating, exploring and sharing little moments. ✦',following:false}));
let users = JSON.parse(localStorage.getItem('nx_users')||'null') || seedUsers;
let me = JSON.parse(localStorage.getItem('nx_me')||'null') || {name:'Harish A',username:'harish.a',avatar:avatar(12),bio:'Building ideas, collecting moments and exploring the digital universe. ✦'};
let posts = JSON.parse(localStorage.getItem('nx_posts')||'null') || Array.from({length:20},(_,i)=>({id:i+1,user:users[i%users.length],image:photos[i%photos.length],caption:['Chasing light and finding little pockets of peace. ✨','Somewhere between the clouds and my thoughts.','A new perspective changes everything. 🌙','Collect moments, not just milestones.','The world is full of beautiful details.'][i%5],likes:120+i*17,comments:[{name:'Mia Carter',text:'This is such a vibe ✨'}],liked:false,saved:false,time:`${i+1}h ago`}));
let ways = JSON.parse(localStorage.getItem('nx_ways')||'null') || users.slice(0,8).map((u,i)=>({user:u,image:photos[i%photos.length],caption:'A little moment from today ✨',video:false}));
let chats = JSON.parse(localStorage.getItem('nx_chats')||'null') || users.slice(0,5).map((u,i)=>({user:u,messages:[{mine:false,text:['Hey! How have you been?','Loved your latest post!','We should catch up soon.'][i%3],time:'10:42 AM'}]}));
let activeChat = null, storyIndex = 0, storyTimer = null;

function persist(){localStorage.setItem('nx_users',JSON.stringify(users));localStorage.setItem('nx_me',JSON.stringify(me));localStorage.setItem('nx_posts',JSON.stringify(posts));localStorage.setItem('nx_ways',JSON.stringify(ways));localStorage.setItem('nx_chats',JSON.stringify(chats));}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}
function userAvatar(u){return u.avatar||avatar(12)}
function switchPage(page){$$('.page').forEach(p=>p.classList.remove('active'));$('#page-'+page)?.classList.add('active');$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(page==='messages')renderChats();if(page==='notifications')renderNotifications();if(page==='profile')renderProfile();if(page==='explore')renderExplore();if(page==='ways')renderWays();if(page==='search')renderSearch('');window.scrollTo({top:0,behavior:'smooth'})}
$$('[data-page]').forEach(b=>b.addEventListener('click',()=>switchPage(b.dataset.page)));
$$('[data-action="create"]').forEach(b=>b.addEventListener('click',()=>openModal('createModal')));
$$('[data-action="addWay"]').forEach(b=>b.addEventListener('click',addWay));
$$('[data-action="editProfile"]').forEach(b=>b.addEventListener('click',()=>{ $('#editName').value=me.name;$('#editUsername').value=me.username;$('#editBio').value=me.bio;$('#editAvatar').value=me.avatar;openModal('editModal')}));
function openModal(id){$('#modalBackdrop').classList.add('open');$$('.modal').forEach(m=>m.classList.remove('show'));$('#'+id).classList.add('show')}
function closeModal(){$('#modalBackdrop').classList.remove('open');$$('.modal').forEach(m=>m.classList.remove('show'))}
$$('[data-close]').forEach(b=>b.addEventListener('click',closeModal));
$('#modalBackdrop').addEventListener('click',e=>{if(e.target.id==='modalBackdrop')closeModal()});

function renderWays(){const markup=`<div class="way-item add" data-action="addWay"><div class="way-ring">＋</div><span>Your WAY</span></div>`+ways.map((w,i)=>`<div class="way-item" data-story="${i}"><div class="way-ring"><img src="${userAvatar(w.user)}"></div><span>${w.user.username}</span></div>`).join('');$('#waysStrip').innerHTML=markup;$('#allWays').innerHTML=markup;$$('[data-story]').forEach(el=>el.onclick=()=>openStory(+el.dataset.story));$$('[data-action="addWay"]').forEach(el=>el.onclick=addWay)}
function openStory(i){storyIndex=i;showStory();openModal('storyModal');}
function showStory(){if(!ways.length)return;const w=ways[storyIndex];$('#storyAvatar').src=userAvatar(w.user);$('#storyUsername').textContent=w.user.username;$('#storyCaption').textContent=w.caption||'';const img=$('#storyImage'),vid=$('#storyVideo');vid.pause();if(w.video){img.classList.add('hidden');vid.classList.remove('hidden');vid.src=w.image;vid.play().catch(()=>{});}else{vid.classList.add('hidden');img.classList.remove('hidden');img.src=w.image;}$('#storyProgress').style.width='0%';clearTimeout(storyTimer);let start=Date.now();const bar=$('#storyProgress');const tick=()=>{let p=Math.min(100,(Date.now()-start)/6500*100);bar.style.width=p+'%';if(p<100)storyTimer=setTimeout(tick,80);else nextStory(1)};tick()}
function nextStory(dir){storyIndex=(storyIndex+dir+ways.length)%ways.length;showStory()}
$('#storyNext').onclick=()=>nextStory(1);$('#storyPrev').onclick=()=>nextStory(-1);
function addWay(){const url=prompt('Paste an image or video URL for your WAY:');if(!url)return;const isVideo=/\.(mp4|webm|ogg)(\?.*)?$/i.test(url);ways.unshift({user:{...me},image:url,caption:prompt('Add a short caption (optional):')||'A little moment ✨',video:isVideo});persist();renderWays();toast('Your WAY is live for this demo!')}

function renderFeed(){const feed=$('#feedList');feed.innerHTML=posts.map(p=>`<article class="panel post-card" data-post="${p.id}"><div class="post-head"><img src="${userAvatar(p.user)}"><div class="post-author"><b>${p.user.username}</b><small>${p.time||'Just now'} · ✦ Suggested for you</small></div><button class="more-btn" data-delete="${p.id}">•••</button></div><img class="post-media" src="${p.image}" alt="Post image" loading="lazy"><div class="post-actions"><button class="action-btn ${p.liked?'liked':''}" data-like="${p.id}">${p.liked?'♥':'♡'}</button><button class="action-btn" data-focus-comment="${p.id}">◯</button><button class="action-btn" data-share="${p.id}">↗</button><button class="action-btn ${p.saved?'saved':''}" data-save="${p.id}" style="margin-left:auto">▣</button></div><div class="post-meta"><b>${Number(p.likes).toLocaleString()} likes</b></div><div class="post-caption"><b>${p.user.username}</b>${escapeHtml(p.caption)}</div><div class="comments-view">${(p.comments||[]).slice(-2).map(c=>`<p><b>${escapeHtml(c.name)}</b> ${escapeHtml(c.text)}</p>`).join('')}<p style="color:#81798e;margin-top:5px">View all ${p.comments.length} comments</p></div><form class="comment-line" data-comment="${p.id}"><input placeholder="Add a comment..." aria-label="Comment"><button>Post</button></form></article>`).join('');
$$('[data-like]').forEach(b=>b.onclick=()=>{const p=posts.find(x=>x.id==b.dataset.like);p.liked=!p.liked;p.likes+=p.liked?1:-1;persist();renderFeed()});
$$('[data-save]').forEach(b=>b.onclick=()=>{const p=posts.find(x=>x.id==b.dataset.save);p.saved=!p.saved;persist();renderFeed();toast(p.saved?'Post saved':'Removed from saved')});
$$('[data-focus-comment]').forEach(b=>b.onclick=()=>{$(`[data-comment="${b.dataset.focusComment}"] input`).focus()});
$$('[data-share]').forEach(b=>b.onclick=()=>{const p=posts.find(x=>x.id==b.dataset.share);navigator.clipboard?.writeText(location.href+'#post-'+p.id);toast('Post link copied (demo)')});
$$('[data-delete]').forEach(b=>b.onclick=()=>{const p=posts.find(x=>x.id==b.dataset.delete);if(p.user.username!==me.username){toast('You can only delete your own posts');return}if(confirm('Delete this post?')){posts=posts.filter(x=>x.id!==p.id);persist();renderFeed();toast('Post deleted')}});
$$('[data-comment]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const input=f.querySelector('input');if(!input.value.trim())return;const p=posts.find(x=>x.id==f.dataset.comment);p.comments.push({name:me.name,text:input.value.trim()});persist();renderFeed();toast('Comment added')});
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderSuggestions(){ $('#suggestions').innerHTML=users.slice(0,4).map(u=>`<div class="suggestion"><img src="${userAvatar(u)}"><div><b>${u.username}</b><small>Suggested for you</small></div><button class="follow-btn" data-follow="${u.id}">Follow</button></div>`).join('');$$('[data-follow]').forEach(b=>b.onclick=()=>{b.textContent=b.textContent==='Follow'?'Following':'Follow';toast(b.textContent==='Following'?'Following creator':'Unfollowed')})}
function renderExplore(){ $('#exploreGrid').innerHTML=posts.map(p=>`<div class="explore-tile" data-open-post="${p.id}"><img src="${p.image}" loading="lazy"><div class="tile-overlay">♡ ${p.likes}　◯ ${p.comments.length}</div></div>`).join('')}
function renderProfile(){ $('#largeName').textContent=me.name;$('#largeAvatar').src=me.avatar;$('#profilePosts').textContent=posts.filter(p=>p.user.username===me.username).length;$('#profileGrid').innerHTML=posts.filter(p=>p.user.username===me.username).map(p=>`<div class="explore-tile"><img src="${p.image}"></div>`).join('')||'<p class="muted">Your posts will appear here.</p>'}
function renderSearch(q){const term=(q||'').toLowerCase();const found=users.filter(u=>(u.username+' '+u.name).toLowerCase().includes(term));$('#searchResults').innerHTML=found.map(u=>`<div class="person-card"><img src="${userAvatar(u)}"><b>${u.name}</b><small>@${u.username}</small><button data-person-follow="${u.id}">＋ Follow</button></div>`).join('')||'<p class="muted">No creators found. Try another search.</p>';$$('[data-person-follow]').forEach(b=>b.onclick=()=>{b.textContent='✓ Following';toast('Follow request updated (demo)')})}
$('#searchInput').addEventListener('input',e=>renderSearch(e.target.value));
$('#globalSearch').addEventListener('keydown',e=>{if(e.key==='Enter'){switchPage('search');$('#searchInput').value=e.target.value;renderSearch(e.target.value)}});
function renderChats(){const term=($('#chatSearch')?.value||'').toLowerCase();$('#chatContacts').innerHTML=chats.filter(c=>c.user.username.includes(term)||c.user.name.toLowerCase().includes(term)).map((c,i)=>`<div class="chat-contact ${activeChat===c?'selected':''}" data-chat="${chats.indexOf(c)}"><img src="${userAvatar(c.user)}"><div><b>${c.user.name}</b><small>${c.messages.at(-1)?.text||'Start a conversation'}</small></div>${i<2?'<i class="unread"></i>':''}</div>`).join('');$$('[data-chat]').forEach(el=>el.onclick=()=>selectChat(+el.dataset.chat))}
function selectChat(i){activeChat=chats[i];$('#chatPlaceholder').classList.add('hidden');$('#chatWindow').classList.remove('hidden');$('#chatAvatar').src=userAvatar(activeChat.user);$('#chatName').textContent=activeChat.user.name;renderChatMessages();renderChats()}
function renderChatMessages(){if(!activeChat)return;$('#chatMessages').innerHTML=activeChat.messages.map(m=>`<div class="bubble ${m.mine?'mine':''}">${escapeHtml(m.text)}<small>${m.time}</small></div>`).join('');$('#chatMessages').scrollTop=$('#chatMessages').scrollHeight}
$('#chatForm').onsubmit=e=>{e.preventDefault();if(!activeChat)return;const input=$('#messageInput');if(!input.value.trim())return;activeChat.messages.push({mine:true,text:input.value.trim(),time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});input.value='';persist();renderChatMessages();renderChats();setTimeout(()=>{if(activeChat) {activeChat.messages.push({mine:false,text:'Thanks for your message! ✨',time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})});persist();renderChatMessages();renderChats()}},1300)};
$('#chatSearch').addEventListener('input',renderChats);$('#emojiBtn').onclick=()=>$('#messageInput').value+=' ✨';
function renderNotifications(){$('#notificationList').innerHTML=[['♡','Mia Carter liked your post.','2 minutes ago',22],['＋','Aarav Mehta started following you.','18 minutes ago',11],['◯','Riya Sharma commented: “Amazing shot!”','1 hour ago',32],['↗','Noah Williams shared a post with you.','3 hours ago',12],['♡','Zara Khan liked your photo.','Yesterday',47]].map(n=>`<div class="notification-item"><img src="${avatar(n[3])}"><div><b>${n[1]}</b><small>${n[2]}</small></div><span class="notif-icon">${n[0]}</span></div>`).join('')}
$('#postForm').onsubmit=e=>{e.preventDefault();const file=$('#postFile').files[0];const addPost=url=>{posts.unshift({id:Date.now(),user:{...me},image:url,caption:$('#postCaption').value,likes:0,comments:[],liked:false,saved:false,time:'Just now'});persist();renderFeed();renderExplore();renderProfile();closeModal();e.target.reset();toast('Your post is live!')};if(file){const reader=new FileReader();reader.onload=()=>addPost(reader.result);reader.readAsDataURL(file)}else addPost($('#postImage').value)};
$('#editForm').onsubmit=e=>{e.preventDefault();me.name=$('#editName').value.trim()||me.name;me.username=$('#editUsername').value.trim().replace('@','')||me.username;me.bio=$('#editBio').value;me.avatar=$('#editAvatar').value||me.avatar;persist();updateIdentity();closeModal();toast('Profile updated')};
function updateIdentity(){$('#sideName').textContent=me.name;$('#sideAvatar').src=me.avatar;$('#topAvatar').src=me.avatar;$('#profileCardAvatar').src=me.avatar;$('#profileCardName').textContent=me.name;$('#largeName').textContent=me.name;$('#largeAvatar').src=me.avatar;$('#settingsName').value=me.name;$('#settingsUsername').value=me.username;$('#settingsBio').value=me.bio;$('#settingsAvatar').value=me.avatar;$('#profileCardName').textContent=me.name;$('#myPosts').textContent=posts.filter(p=>p.user.username===me.username).length}
$('#saveSettings').onclick=()=>{me.name=$('#settingsName').value;me.username=$('#settingsUsername').value.replace('@','');me.bio=$('#settingsBio').value;me.avatar=$('#settingsAvatar').value||me.avatar;persist();updateIdentity();toast('Settings saved')};
$('#logoutBtn').onclick=()=>toast('Demo mode: connect Django auth for secure logout');
$('#feedFilter').onclick=()=>toast('You are viewing the For you feed');
$$('.profile-tabs button').forEach(b=>b.onclick=()=>{ $$('.profile-tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast(b.textContent.trim()+' section')});
$$('.explore-filters .chip').forEach(b=>b.onclick=()=>{$$('.explore-filters .chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast('Showing '+b.textContent+' inspiration')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearch').focus()}});
$('#todayLabel').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
updateIdentity();renderWays();renderFeed();renderSuggestions();renderExplore();renderProfile();renderSearch('');renderChats();renderNotifications();
