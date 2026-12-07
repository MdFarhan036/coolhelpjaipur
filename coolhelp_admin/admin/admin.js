const API = "/api";
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let currentUser = null;
let currentView = "dashboard";
let cache = {};

async function api(path, options={}) {
  const response = await fetch(`${API}${path}`, {
    credentials:"include",
    headers: { "Content-Type":"application/json", ...(options.headers||{}) },
    ...options
  });
  const data = response.status === 204 ? {} : await response.json().catch(()=>({}));
  if (response.status === 401 && !path.startsWith("/auth/")) {
    showLogin();
    throw new Error("Your session expired. Please sign in again.");
  }
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
function toast(message) {
  const el=$("#toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),2600);
}
function showLogin() {
  $("#appView").hidden=true; $("#loginView").hidden=false;
}
function showApp(user) {
  currentUser=user; $("#loginView").hidden=true; $("#appView").hidden=false;
  $("#userName").textContent=user.name; $("#userRole").textContent=user.role.replace("_"," ");
  $("#userInitial").textContent=(user.name||"A").slice(0,1).toUpperCase();
  $$(".super-only").forEach(el=>el.hidden=user.role!=="super_admin");
  navigate("dashboard");
}
async function checkSession() {
  try { const data=await api("/auth/me"); showApp(data.user); }
  catch { showLogin(); }
}
$("#loginForm").addEventListener("submit", async e=>{
  e.preventDefault(); const form=new FormData(e.currentTarget);
  $("#loginMessage").textContent="Signing in…";
  try { const data=await api("/auth/login",{method:"POST",body:JSON.stringify({email:form.get("email"),password:form.get("password")})}); showApp(data.user); }
  catch(err){ $("#loginMessage").textContent=err.message; }
});
$("#logoutBtn").addEventListener("click",async()=>{try{await api("/auth/logout",{method:"POST",body:"{}"});}finally{showLogin();}});
$("#sideNav").addEventListener("click",e=>{const btn=e.target.closest("[data-view]");if(btn)navigate(btn.dataset.view);});
$("#refreshBtn").addEventListener("click",()=>renderView(currentView));
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));

function navigate(view) {
  currentView=view; $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $("#sidebar").classList.remove("open");
  renderView(view);
}
const titles={dashboard:"Dashboard",enquiries:"Enquiries",services:"Services",articles:"Blog articles",pages:"Website pages",reviews:"Customer reviews",settings:"Website settings",users:"Admin users",media:"Media library"};
async function renderView(view) {
  $("#viewTitle").textContent=titles[view]||"Dashboard";
  $("#viewRoot").innerHTML='<div class="empty-state">Loading workspace…</div>';
  try {
    const renderers={dashboard:renderDashboard,enquiries:renderEnquiries,services:()=>renderContent("services"),articles:()=>renderContent("articles"),pages:()=>renderContent("pages"),reviews:renderReviews,settings:renderSettings,users:renderUsers,media:renderMedia};
    await (renderers[view]||renderDashboard)();
  } catch(err){$("#viewRoot").innerHTML=`<div class="panel empty-state">${escapeHtml(err.message)}</div>`;}
}
function escapeHtml(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function dateText(value){return value?new Date(value).toLocaleString():"—";}
function statusPill(status){return `<span class="status-pill status-${escapeHtml(status)}">${escapeHtml(String(status||"").replaceAll("_"," "))}</span>`;}
function pageHead(title,desc,button=""){return `<div class="page-head"><div><h2>${title}</h2><p>${desc}</p></div>${button}</div>`;}

async function renderDashboard(){
 const d=await api("/dashboard");
 const cards=[
  ["Total enquiries",d.enquiries.total||0,"All received enquiries","▤"],
  ["New enquiries",d.enquiries.new_count||0,"Awaiting first response","✦"],
  ["Published articles",d.articles.published||0,"Live blog content","▧"],
  ["Pending reviews",d.reviews.pending||0,"Waiting for moderation","☆"]
 ];
 $("#viewRoot").innerHTML=`${pageHead("Good to see you, "+escapeHtml(currentUser.name.split(" ")[0]),"Here's what's happening across your website.")}
 <div class="stats-grid">${cards.map(c=>`<div class="stat-card"><div class="stat-top"><span>${c[0]}</span><span class="stat-icon">${c[3]}</span></div><div class="stat-number">${c[1]}</div><div class="stat-caption">${c[2]}</div></div>`).join("")}</div>
 <div class="dashboard-grid"><div class="panel"><h3>Quick actions</h3><div class="quick-links"><button class="quick-link" data-go="enquiries"><b>View enquiries →</b><small>Follow up with customers</small></button><button class="quick-link" data-go="articles"><b>Write an article →</b><small>Publish helpful AC content</small></button><button class="quick-link" data-go="services"><b>Manage services →</b><small>Update service information</small></button><button class="quick-link" data-go="reviews"><b>Moderate reviews →</b><small>Review customer feedback</small></button></div></div>
 <div class="panel"><h3>Recent enquiries</h3><div class="activity-list">${(d.recent||[]).map(r=>`<div class="activity-item"><div><strong>${escapeHtml(r.name)}</strong><small>${escapeHtml(r.service)} · ${escapeHtml(r.phone)}</small></div>${statusPill(r.status)}</div>`).join("")||'<div class="empty-state">No enquiries yet.</div>'}</div></div></div>`;
 $$("[data-go]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.go)));
}

async function renderEnquiries(){
 const data=await api("/enquiries"); cache.enquiries=data.enquiries||[];
 $("#viewRoot").innerHTML=`${pageHead("Enquiry inbox","Review customer requests and manage follow-ups.")}<div class="toolbar"><input id="leadSearch" placeholder="Search name, phone or service…"><select id="leadStatus"><option value="">All statuses</option>${["new","contacted","in_progress","converted","closed","spam"].map(s=>`<option value="${s}">${s.replaceAll("_"," ")}</option>`).join("")}</select></div><div class="table-panel"><table><thead><tr><th>Customer</th><th>Service / Location</th><th>Received</th><th>Status</th><th>Priority</th><th>Actions</th></tr></thead><tbody id="leadRows"></tbody></table></div>`;
 const draw=()=>{const q=$("#leadSearch").value.toLowerCase(),s=$("#leadStatus").value;const rows=cache.enquiries.filter(x=>(!s||x.status===s)&&[x.name,x.phone,x.service,x.location].join(" ").toLowerCase().includes(q));$("#leadRows").innerHTML=rows.map(x=>`<tr><td><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.phone)} ${x.email?"· "+escapeHtml(x.email):""}</small></td><td>${escapeHtml(x.service)}<small>${escapeHtml(x.location||"Location not provided")}</small></td><td>${dateText(x.created_at)}</td><td>${statusPill(x.status)}</td><td>${escapeHtml(x.priority)}</td><td><button class="tiny-btn" data-lead="${x.id}">Manage</button></td></tr>`).join("")||'<tr><td colspan="6" class="empty-state">No enquiries found.</td></tr>';};
 $("#leadSearch").addEventListener("input",draw);$("#leadStatus").addEventListener("change",draw);draw();
 $("#leadRows").addEventListener("click",e=>{const b=e.target.closest("[data-lead]");if(b)openLead(Number(b.dataset.lead));});
 $("#newLeadBadge").hidden=!cache.enquiries.some(x=>x.status==="new");
}
function openModal(title,body){const wrap=document.createElement("div");wrap.className="modal-backdrop";wrap.innerHTML=`<div class="modal"><div class="modal-head"><h3>${title}</h3><button class="modal-close">✕</button></div>${body}</div>`;document.body.append(wrap);wrap.addEventListener("click",e=>{if(e.target===wrap||e.target.closest(".modal-close"))wrap.remove();});return wrap;}
async function openLead(id){
 const lead=cache.enquiries.find(x=>x.id===id);if(!lead)return;
 const modal=openModal("Manage enquiry",`<p><strong>${escapeHtml(lead.name)}</strong> · ${escapeHtml(lead.phone)}</p><p>${escapeHtml(lead.service)} · ${escapeHtml(lead.location||"No location")}<br>${escapeHtml(lead.message)}</p><div class="form-grid"><label class="field">Status<select id="editLeadStatus">${["new","contacted","in_progress","converted","closed","spam"].map(s=>`<option ${lead.status===s?"selected":""} value="${s}">${s}</option>`).join("")}</select></label><label class="field">Priority<select id="editLeadPriority">${["low","normal","high","urgent"].map(s=>`<option ${lead.priority===s?"selected":""} value="${s}">${s}</option>`).join("")}</select></label></div><label class="field">Internal note<textarea id="leadNote" placeholder="Add follow-up details…"></textarea></label><div class="form-actions"><button class="secondary-action" id="saveNote">Add note</button><button class="primary-action" id="saveLead">Save changes</button></div><div id="leadNotes" class="activity-list" style="margin-top:15px"></div>`);
 const loadNotes=async()=>{const n=await api(`/enquiries/${id}/notes`);$("#leadNotes",modal).innerHTML=n.notes.map(x=>`<div class="activity-item"><div>${escapeHtml(x.note)}<small>${escapeHtml(x.admin_name)} · ${dateText(x.created_at)}</small></div></div>`).join("")||"<small>No internal notes yet.</small>";};
 $("#saveLead",modal).onclick=async()=>{try{await api(`/enquiries/${id}`,{method:"PATCH",body:JSON.stringify({status:$("#editLeadStatus",modal).value,priority:$("#editLeadPriority",modal).value})});modal.remove();toast("Enquiry updated");renderEnquiries();}catch(e){toast(e.message);}};
 $("#saveNote",modal).onclick=async()=>{try{await api(`/enquiries/${id}/notes`,{method:"POST",body:JSON.stringify({note:$("#leadNote",modal).value})});$("#leadNote",modal).value="";loadNotes();toast("Note added");}catch(e){toast(e.message);}};
 loadNotes();
}

const contentMeta={
 services:{title:"Services",desc:"Manage the services shown in your website content library.",fields:[["title","Title","text",true],["slug","URL slug","text",true],["short_description","Short description","textarea"],["content","Full description / content","textarea","full"],["image_url","Image URL","text"],["sort_order","Display order","number"],["is_published","Published","checkbox"],["seo_title","SEO title","text"],["seo_description","SEO description","textarea","full"]]},
 articles:{title:"Blog articles",desc:"Create and manage educational articles for the Cool Help blog.",fields:[["title","Article title","text",true],["slug","URL slug","text",true],["excerpt","Excerpt","textarea","full"],["category","Category","text"],["cover_image","Cover image URL","text"],["body","Article body (HTML supported)","textarea","full"],["status","Publication status","select",["draft","published","archived"]],["seo_title","SEO title","text"],["seo_description","SEO description","textarea","full"]]},
 pages:{title:"Website pages",desc:"Manage page content records and search metadata. Existing static templates require API integration to render these records.",fields:[["title","Page title","text",true],["slug","URL slug","text",true],["template_key","Template key","text"],["intro","Intro","textarea","full"],["content","Content blocks / HTML","textarea","full"],["status","Status","select",["draft","published"]],["seo_title","SEO title","text"],["seo_description","SEO description","textarea","full"]]}
};
async function renderContent(type){
 const meta=contentMeta[type],data=await api(`/content/${type}`);cache[type]=data.items||[];
 $("#viewRoot").innerHTML=`${pageHead(meta.title,meta.desc,`<button class="primary-action" id="addContent">+ Add ${type==="articles"?"article":type==="pages"?"page":"service"}</button>`)}<div class="toolbar"><input id="contentSearch" placeholder="Search ${type}…"></div><div class="table-panel"><table><thead><tr><th>Title</th><th>Slug</th><th>Status</th><th>Updated</th><th>Actions</th></tr></thead><tbody id="contentRows"></tbody></table></div>`;
 const draw=()=>{const q=$("#contentSearch").value.toLowerCase();const rows=cache[type].filter(x=>(x.title+" "+x.slug).toLowerCase().includes(q));$("#contentRows").innerHTML=rows.map(x=>`<tr><td><strong>${escapeHtml(x.title)}</strong><small>${escapeHtml(x.short_description||x.excerpt||x.intro||"")}</small></td><td>/${escapeHtml(x.slug)}</td><td>${statusPill(type==="services"?(x.is_published?"published":"draft"):x.status)}</td><td>${dateText(x.updated_at)}</td><td><div class="row-actions"><button class="tiny-btn" data-edit="${x.id}">Edit</button><button class="tiny-btn" data-delete="${x.id}">Delete</button></div></td></tr>`).join("")||'<tr><td colspan="5" class="empty-state">No records yet. Add your first item.</td></tr>';};
 $("#contentSearch").addEventListener("input",draw);draw();
 $("#addContent").onclick=()=>editContent(type,null);
 $("#contentRows").addEventListener("click",e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit)editContent(type,Number(edit.dataset.edit));if(del)deleteContent(type,Number(del.dataset.delete));});
}
function editContent(type,id){
 const meta=contentMeta[type],item=id?cache[type].find(x=>x.id===id):{};
 const fields=meta.fields.map(([key,label,kind,extra])=>{
  const val=item[key]??(key==="is_published"?1:key==="sort_order"?0:"");
  if(kind==="textarea")return `<label class="field ${extra==="full"?"full":""}">${label}<textarea name="${key}">${escapeHtml(val)}</textarea></label>`;
  if(kind==="select")return `<label class="field">${label}<select name="${key}">${extra.map(v=>`<option value="${v}" ${val===v?"selected":""}>${v}</option>`).join("")}</select></label>`;
  if(kind==="checkbox")return `<label class="field"><input type="checkbox" name="${key}" ${val?"checked":""}> ${label}</label>`;
  return `<label class="field ${extra==="full"?"full":""}">${label}<input name="${key}" type="${kind}" value="${escapeHtml(val)}" ${extra===true?"required":""}></label>`;
 }).join("");
 const modal=openModal(`${id?"Edit":"Add"} ${type==="articles"?"article":type==="pages"?"page":"service"}`,`<form id="contentForm"><div class="form-grid">${fields}</div><div class="form-actions"><button type="button" class="secondary-action modal-close">Cancel</button><button class="primary-action">Save</button></div></form>`);
 $("#contentForm",modal).onsubmit=async e=>{e.preventDefault();const form=new FormData(e.currentTarget),body={};meta.fields.forEach(([key,,kind])=>{if(kind==="checkbox")body[key]=form.has(key)?1:0;else body[key]=form.get(key);});try{await api(`/content/${type}${id?"/"+id:""}`,{method:id?"PUT":"POST",body:JSON.stringify(body)});modal.remove();toast("Saved successfully");renderContent(type);}catch(err){toast(err.message);}};
}
async function deleteContent(type,id){if(!confirm("Delete this item? This cannot be undone."))return;try{await api(`/content/${type}/${id}`,{method:"DELETE"});toast("Item deleted");renderContent(type);}catch(e){toast(e.message);}}

async function renderReviews(){
 const data=await api("/reviews");cache.reviews=data.reviews||[];
 $("#viewRoot").innerHTML=`${pageHead("Customer reviews","Moderate customer feedback. Only reviews with publication permission can be approved.")}<div class="table-panel"><table><thead><tr><th>Customer</th><th>Service</th><th>Rating</th><th>Feedback</th><th>Permission</th><th>Status / Action</th></tr></thead><tbody>${cache.reviews.map(r=>`<tr><td><strong>${escapeHtml(r.customer_name)}</strong><small>${dateText(r.created_at)}</small></td><td>${escapeHtml(r.service||"—")}</td><td>${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</td><td>${escapeHtml(r.review_text)}</td><td>${r.permission_to_publish?"Yes":"No"}</td><td>${statusPill(r.status)}<div class="row-actions" style="margin-top:7px"><button class="tiny-btn" data-review="${r.id}" data-status="approved">Approve</button><button class="tiny-btn" data-review="${r.id}" data-status="rejected">Reject</button></div></td></tr>`).join("")||'<tr><td colspan="6" class="empty-state">No reviews received yet.</td></tr>'}</tbody></table></div>`;
 $("#viewRoot").addEventListener("click",async e=>{const b=e.target.closest("[data-review]");if(!b)return;try{await api(`/reviews/${b.dataset.review}`,{method:"PATCH",body:JSON.stringify({status:b.dataset.status})});toast("Review updated");renderReviews();}catch(err){toast(err.message);}});
}
async function renderSettings(){
 const data=await api("/settings");const values=Object.fromEntries(data.settings.map(x=>[x.setting_key,x.setting_value]));
 const fields=[["business_name","Business name"],["phone","Phone"],["email","Email"],["whatsapp_number","WhatsApp number (country code, no +)"],["service_area","Service area"],["business_hours","Business hours"],["default_seo_title","Default SEO title"],["default_seo_description","Default SEO description"]];
 $("#viewRoot").innerHTML=`${pageHead("Website settings","Update business contact details and default search metadata.")}<form id="settingsForm" class="editor-panel"><div class="settings-grid">${fields.map(([k,l])=>`<label class="field">${l}<input name="${k}" value="${escapeHtml(values[k]||"")}"></label>`).join("")}</div><div class="form-actions"><button class="primary-action">Save settings</button></div></form>`;
 $("#settingsForm").onsubmit=async e=>{e.preventDefault();const data=new FormData(e.currentTarget),settings=Object.fromEntries(data.entries());try{await api("/settings",{method:"PUT",body:JSON.stringify({settings})});toast("Settings saved");}catch(err){toast(err.message);}};
}
async function renderUsers(){
 if(currentUser.role!=="super_admin")throw new Error("Only super administrators can manage users.");
 const data=await api("/users");
 $("#viewRoot").innerHTML=`${pageHead("Admin users","Manage access to the Cool Help administration panel.",'<button class="primary-action" id="addUser">+ Add admin user</button>')}<div class="table-panel"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th><th>Last login</th></tr></thead><tbody>${data.users.map(u=>`<tr><td><strong>${escapeHtml(u.name)}</strong></td><td>${escapeHtml(u.email)}</td><td><select data-role="${u.id}">${["super_admin","editor","support"].map(r=>`<option ${u.role===r?"selected":""}>${r}</option>`).join("")}</select></td><td><input type="checkbox" data-active="${u.id}" ${u.is_active?"checked":""}></td><td>${dateText(u.last_login_at)}</td></tr>`).join("")}</tbody></table></div>`;
 $("#addUser").onclick=()=>{const modal=openModal("Create admin user",`<form id="userForm"><label class="field">Name<input name="name" required></label><label class="field">Email<input name="email" type="email" required></label><label class="field">Temporary password (12+ characters)<input name="password" type="password" minlength="12" required></label><label class="field">Role<select name="role"><option>editor</option><option>support</option><option>super_admin</option></select></label><div class="form-actions"><button class="primary-action">Create user</button></div></form>`);$("#userForm",modal).onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget));try{await api("/users",{method:"POST",body:JSON.stringify(d)});modal.remove();toast("User created");renderUsers();}catch(err){toast(err.message);}};};
 $$("[data-role]").forEach(el=>el.onchange=async()=>{try{await api(`/users/${el.dataset.role}`,{method:"PATCH",body:JSON.stringify({role:el.value})});toast("Role updated");}catch(e){toast(e.message);}});
 $$("[data-active]").forEach(el=>el.onchange=async()=>{try{await api(`/users/${el.dataset.active}`,{method:"PATCH",body:JSON.stringify({is_active:el.checked})});toast("User access updated");}catch(e){toast(e.message);}});
}
checkSession();

async function renderMedia(){
 const data=await api("/media");
 $("#viewRoot").innerHTML=`${pageHead("Media library","Upload and manage image assets used by your website.",'<label class="primary-action" for="mediaUpload" style="cursor:pointer">+ Upload image</label><input id="mediaUpload" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden>')}<div class="media-grid">${(data.files||[]).map(f=>`<div class="media-card"><img src="${escapeHtml(f.url)}" alt=""><div><strong>${escapeHtml(f.name)}</strong><small>${Math.round(f.size/1024)} KB</small><div class="row-actions"><button class="tiny-btn" data-copy="${escapeHtml(f.url)}">Copy URL</button><button class="tiny-btn" data-media-delete="${escapeHtml(f.name)}">Delete</button></div></div></div>`).join("")||'<div class="panel empty-state">No uploaded images yet. Upload an image to start your library.</div>'}</div>`;
 $("#mediaUpload").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;const form=new FormData();form.append("image",file);try{const r=await fetch(`${API}/media`,{method:"POST",credentials:"include",body:form});const d=await r.json();if(!r.ok)throw new Error(d.message||"Upload failed.");toast("Image uploaded");renderMedia();}catch(err){toast(err.message);}});
 $("#viewRoot").addEventListener("click",async e=>{const copy=e.target.closest("[data-copy]"),del=e.target.closest("[data-media-delete]");if(copy){await navigator.clipboard.writeText(location.origin+copy.dataset.copy);toast("Image URL copied");}if(del){if(!confirm("Delete this image?"))return;try{await api(`/media/${encodeURIComponent(del.dataset.mediaDelete)}`,{method:"DELETE"});toast("Image deleted");renderMedia();}catch(err){toast(err.message);}}});
}
