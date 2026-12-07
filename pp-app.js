{
const D = window.PORTAL_DATA || {experts:[],webinars:[],sessions:[],caseStudies:[]};
const MAIL = "school.intl@mheducation.com";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const arrow = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>';
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const toast = m => { const t = $("[data-toast]"); t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => t.hidden = true, 2600); };
async function copy(text, msg){ try { await navigator.clipboard.writeText(text); toast(msg); } catch(e){ toast("Copy didn’t work here. Select the text and copy it instead."); } }

/* ---------- navigation ---------- */
const secs = $$("[data-sec]");
const navHTML = secs.map(s => `<a href="#${s.id}" data-to="${s.id}">${esc(s.dataset.sec)}</a>`).join("");
$$("[data-nav]").forEach(n => n.innerHTML = navHTML);
const QUICK = [["Add schools to our campaigns","campaigns"],["Find a speaker for your event","experts"],["Share a webinar or event","events"],["Watch a case study","case-studies"],["Get brochures and banners","materials"],["Find an ISBN","isbns"],["Use our logos and brand guide","brand"]];
$("[data-quick]").innerHTML = QUICK.map(([t,id]) => `<li><a href="#${id}">${esc(t)}${arrow}</a></li>`).join("");
const io = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) $$("[data-to]").forEach(a => { const on = a.dataset.to === e.target.id; a.setAttribute("aria-current", on); if (on && a.parentElement.classList.contains("nav-row")) a.parentElement.scrollTo({left: Math.max(0, a.offsetLeft - 24), behavior:"smooth"}); }); });
}, {rootMargin: "-40% 0px -55% 0px"});
secs.forEach(s => io.observe(s));

/* ---------- hero on the cubic grid ---------- */
const hero = $("#hero"), gridSvg = $("[data-grid]");
const P = {copy: $('[data-p="copy"]'), acts: $('[data-p="acts"]'), note: $('[data-p="note"]')};
function layoutHero(){
  const W = document.documentElement.clientWidth;
  const cols = W >= 1180 ? 8 : W >= 700 ? 6 : 4, desk = cols === 8;
  /* face size: as large as fits with a quarter-cube margin, capped at 150px */
  const C = Math.min(150, W / (cols + 0.75)), e = C / 4;
  const cw = cols * C + e, x0 = (W - cw) / 2, m = Math.min(x0, 2 * e), y0 = m + e;
  const root = document.documentElement.style;
  root.setProperty("--cw", cw + "px"); root.setProperty("--x0", x0 + "px");
  const pad = Math.max(20, Math.round(e));
  const L = desk ? {copy:[0,0,4], acts:[5,0,3], note:[0,null,2]} : cols === 6 ? {copy:[0,0,6], acts:[0,null,3], note:[4,null,2]} : {copy:[0,0,4], acts:[0,null,4], note:[0,null,4]};
  const rows = {};
  for (const k of ["copy","acts","note"]) {
    const el = P[k], inn = el.firstElementChild;
    el.style.width = L[k][2] * C + "px"; inn.style.padding = pad + "px";
    rows[k] = Math.max(1, Math.ceil((inn.offsetHeight - 0.5) / C));
  }
  if (desk) L.note[1] = rows.copy + 1;
  else if (cols === 6) { L.acts[1] = L.note[1] = rows.copy + 1; }
  else { L.acts[1] = rows.copy + 1; L.note[1] = L.acts[1] + rows.acts + 1; }
  let bottom = 0;
  for (const k of ["copy","acts","note"]) {
    const [c, r] = L[k], el = P[k];
    el.style.left = x0 + c * C + "px"; el.style.top = y0 + r * C + "px"; el.style.height = rows[k] * C + "px";
    bottom = Math.max(bottom, r + rows[k]);
  }
  const runRow = desk ? L.note[1] + rows.note + 1 : 0;
  const R = Math.max(bottom + 1, runRow), H = Math.round(y0 + R * C + m);
  hero.style.height = H + "px";
  gridSvg.setAttribute("width", W); gridSvg.setAttribute("height", H); gridSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  let d = "";
  const f = v => v.toFixed(2);
  for (let i = 0; i <= cols; i++) { const x = x0 + i * C; d += `M${f(x)} ${f(y0)}V${f(y0 + R * C)}M${f(x + e)} ${f(y0 - e)}V${f(y0 + R * C - e)}`; }
  for (let j = 0; j <= R; j++) { const y = y0 + j * C; d += `M${f(x0)} ${f(y)}H${f(x0 + cols * C)}M${f(x0 + e)} ${f(y - e)}H${f(x0 + cols * C + e)}`;
    for (let i = 0; i <= cols; i++) { const x = x0 + i * C; d += `M${f(x)} ${f(y)}L${f(x + e)} ${f(y - e)}`; } }
  /* the stroke follows the background: white over the tinted top, Light Gray where the gradient has faded to white */
  let svg = `<defs><linearGradient id="gs" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".85" stop-color="#E5E5E5"/></linearGradient></defs><path d="${d}" fill="none" stroke="url(#gs)" stroke-width="1"/>`;
  if (desk) {
    /* one path, a quarter cube wide, in the gutters: in from the left edge one cube row below the note, a right-angle turn up
       the column-3 gutter, a 45° stem across one cube, and the cube-corner head pointing up and right at the action list */
    const Xh = x0 + 3 * C, Yh = y0 + L.note[1] * C, S = Xh + C + Yh, k = e * Math.SQRT2 / 2, dd = e / (2 * Math.SQRT2);
    const Yr = y0 + runRow * C, M = [Xh + C + e / 2, Yh - e / 2];
    const pts = a => a.map(p => f(p[0]) + "," + f(p[1])).join(" ");
    svg += `<polygon fill="#E21A23" points="${pts([[0, Yr], [Xh + e, Yr], [Xh + e, S + k - Xh - e], [M[0] + dd, M[1] + dd], [M[0] - dd, M[1] - dd], [Xh, S - k - Xh], [Xh, Yr - e], [0, Yr - e]])}"/>`;
    svg += `<polygon fill="#E21A23" points="${pts([[Xh + e, Yh - e], [Xh, Yh], [Xh + C, Yh], [Xh + C, Yh + C], [Xh + C + e, Yh + C - e], [Xh + C + e, Yh - e]])}"/>`;
  }
  gridSvg.innerHTML = svg;
}
let rafId = 0; const relayout = () => { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(layoutHero); };
addEventListener("resize", relayout);
const heroRO = new ResizeObserver(relayout);
Object.values(P).forEach(el => heroRO.observe(el.firstElementChild));
if (document.fonts) document.fonts.ready.then(layoutHero);
layoutHero();

/* ---------- what's on: upcoming and on demand, one tile style ---------- */
const today = new Date(); today.setHours(0,0,0,0);
const ymd = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const EVENTS = [
  {date:"2027-01-18", kind:"in", title:"MEA roadshow: Riyadh", where:"Hyatt Regency Riyadh", label:"In person · Riyadh", tags:["Provisional"]},
  {date:"2027-01-19", kind:"in", title:"MEA roadshow: Dammam", where:"Dana Rayhaan by Rotana", label:"In person · Dammam", tags:["Provisional"]},
  {date:"2027-01-20", kind:"in", title:"MEA roadshow: Jeddah", where:"Voco Jeddah Gate", label:"In person · Jeddah", tags:["Provisional"]},
  {date:"2027-01-21", kind:"in", title:"Leadership event for Dubai and Sharjah school leaders", where:"Venue to be confirmed", label:"In person · UAE", tags:["Provisional"]},
  {date:"2027-01-25", kind:"in", title:"MEA roadshow: Egypt and Jordan", where:"Cities and dates to be confirmed", label:"In person · Egypt and Jordan", from:true, tags:["Provisional"]},
  {date:"2027-01-28", kind:"tp", title:"TESOL Cairo", where:"Cairo · 28 to 29 January", label:"Third-party event", tags:["Provisional"]},
  {date:"2027-01-20", kind:"tp", title:"Bett UK 2027", where:"ExCeL London · 20 to 22 January", label:"Third-party event", tags:["Provisional"]},

];
const SES = D.sessions.map(s => ({date:s.date, kind:"web", title:s.title, where:`Live on Zoom${s.trainer ? " with " + s.trainer : ""}`, label:s.programme, tags:["Live training"]}));
/* our own and partner events lead, then live training, each in date order */
const UP = [...EVENTS.filter(e => ymd(e.date) >= today).sort((a,b) => a.date.localeCompare(b.date)), ...SES.filter(e => ymd(e.date) >= today).sort((a,b) => a.date.localeCompare(b.date))];
const OD = [...D.webinars].sort((a,b) => ((b.img ? 1 : 0) - (a.img ? 1 : 0)) || ({watch:0,request:1,soon:2}[a.access] - {watch:0,request:1,soon:2}[b.access]));
const FILTERS = {
  up: [["all","All"],["in","In person"],["web","Live training"],["tp","Partner and third-party"]],
  od: [["all","All"],["Professional development","Professional development"],["Product training","Product training"],["cpd","CPD certified"]]
};
const F = {tab:"up", filter:"all", q:"", all:false};
const DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const play = '<span class="wb-play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg></span>';
function upTile(e){
  const d = ymd(e.date);
  const big = e.tbc ? "TBC" : d.getDate();
  const mo = e.tbc ? e.tbc : `${e.from ? "From " : ""}${DOW[d.getDay()]} · ${MON[d.getMonth()]} ${d.getFullYear()}`;
  const act = e.kind === "web" ? `<button class="btn sec small" type="button" data-open="request" data-what="${esc("Registration link: " + e.title + " (" + e.date + ")")}">Get the registration link</button>`
    : e.kind === "in" ? `<span class="soonnote">Invitations go out in early January</span>` : "";
  return `<article class="wb"><div class="wb-thumb date"><div class="dt ${e.kind}"><div><b>${big}</b><span class="mo">${esc(mo)}</span></div><span class="lb">${esc(e.label)}</span></div></div>
    <div class="wb-body"><div class="meta">${e.tags.map(t => `<span class="tag${t === "Provisional" ? " prov" : ""}">${esc(t)}</span>`).join("")}</div>
    <h3>${esc(e.title)}</h3><p class="desc">${esc(e.where)}</p><div class="acts2">${act}</div></div></article>`;
}
function odTile(w){
  const main = w.access === "watch" ? `<a class="btn small" href="${esc(w.url)}" target="_blank" rel="noopener">Watch the recording</a>`
    : w.access === "request" ? `<button class="btn small" type="button" data-open="request" data-what="${esc("Webinar recording: " + w.title)}">Request the recording</button>`
    : `<span class="soonnote">Recording to come</span>`;
  const send = w.access !== "soon" ? `<button class="btn sec small" type="button" data-open="lead" data-camp="${esc("Webinar: " + w.title)}">Send it to my schools</button>` : "";
  const thumb = w.img ? `<img src="${esc(w.img)}" alt="" loading="lazy">${w.access === "watch" ? play : ""}` : `<div class="ph"><b>Placeholder · Artwork</b>Webinar artwork to come</div>`;
  return `<article class="wb"><div class="wb-thumb">${thumb}</div><div class="wb-body">
    <div class="meta">${w.cpd ? `<span class="tag cpd">CPD certified</span>` : ""}<span class="tag">${esc(w.kind)}</span>${w.attendees ? `<span class="tag">${esc(w.attendees)} attended</span>` : ""}</div>
    <h3>${esc(w.title)}</h3><p class="who">${esc(w.speakers)} · ${esc(w.date)}</p><p class="desc">${esc(w.desc)}</p>
    <div class="acts2">${main}${send}</div></div></article>`;
}
function renderFeed(){
  $("[data-ftabs]").innerHTML = [["up","Coming up",UP.length],["od","Watch any time",OD.length]].map(([k,l,n]) =>
    `<button class="ftab" role="tab" type="button" aria-selected="${F.tab === k}" data-ftab="${k}">${l}<span>${n}</span></button>`).join("");
  $("[data-ffilters]").innerHTML = FILTERS[F.tab].map(([k,l]) => `<button type="button" class="chip" aria-pressed="${k === F.filter}" data-ff="${k}">${l}</button>`).join("");
  $("[data-fsearch]").placeholder = F.tab === "up" ? "Search events and sessions" : "Search by title, speaker or topic";
  const q = F.q.trim().toLowerCase();
  const list = F.tab === "up"
    ? UP.filter(e => (F.filter === "all" || e.kind === F.filter) && (!q || [e.title,e.where,e.label].join(" ").toLowerCase().includes(q)))
    : OD.filter(w => (F.filter === "all" || (F.filter === "cpd" ? w.cpd : w.kind === F.filter)) && (!q || [w.title,w.speakers,w.desc,w.tags.join(" "),w.products].join(" ").toLowerCase().includes(q)));
  const cap = 8, cut = !F.all && list.length > cap;
  $("[data-fcount]").textContent = `${list.length} ${F.tab === "up" ? "coming up" : "recordings"}`;
  $("[data-feed]").innerHTML = (cut ? list.slice(0, cap) : list).map(F.tab === "up" ? upTile : odTile).join("") || `<p class="empty">Nothing matches that search.</p>`;
  const mb = $("[data-fmore]"); mb.hidden = !cut; mb.textContent = `Show all ${list.length}`;
}
$("[data-fsearch]").addEventListener("input", e => { F.q = e.target.value; F.all = false; renderFeed(); });
$("[data-fmore]").addEventListener("click", () => { F.all = true; renderFeed(); });
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-ftab]"); if (t && t.dataset.ftab !== F.tab) { F.tab = t.dataset.ftab; F.filter = "all"; F.all = false; F.q = ""; $("[data-fsearch]").value = ""; renderFeed(); }
  const ff = ev.target.closest("[data-ff]"); if (ff) { F.filter = ff.dataset.ff; F.all = false; renderFeed(); }
  const ph = ev.target.closest("[data-ph]"); if (ph) { ev.preventDefault(); toast(`Placeholder: ${ph.dataset.ph}`); }
});
renderFeed();

/* ---------- campaigns ---------- */
const TYPES = [
  ["American curriculum schools","Introduces our core programmes to schools teaching US standards, then follows the subject the school picks."],
  ["IB schools (PYP and MYP)","Shows how our maths, science and language programmes fit the units IB teachers already plan."],
  ["Cambridge and British schools","Introduces ALEKS and Achieve3000 to Cambridge schools, with a Term 2 pilot offer."],
  ["Bilingual schools and English language programmes","For bilingual schools, national schools teaching English, and language centres."],
  ["Schools catching students up","For schools with students behind in reading, spelling or maths."],
  ["Not sure? Introduce McGraw Hill","A short series that asks what the school teaches and points it to the right programme."]
];
const SUBJ = [
  ["Literacy, primary",["Wonders","Wonders Global Edition","Emerge!","Open Court Reading"]],
  ["Literacy, secondary",["Summit! and Soar!","Achieve3000 Literacy","Actively Learn","Reading Labs"]],
  ["Maths",["Reveal Math","ALEKS","ALEKS Adventure","Number Worlds","Direct Instruction maths"]],
  ["Science",["Inspire Science","English through Science"]],
  ["Reading and spelling intervention",["Corrective Reading","Reading Mastery Transformations","Spelling Mastery"]],
  ["More subjects",["IMPACT Social Studies","Computing (Level Up)","AP and Honors","Career and technical education","McGraw Hill AR"]],
  ["English language",["Primary English courses","Secondary and adult English","Reading for English Learners","All Sorts"]],
  ["Existing customers",["Getting more from Wonders"]]
];
$("[data-types]").innerHTML = TYPES.map(([t,d]) => `<button class="type" type="button" data-open="lead" data-camp="${esc(t)}" aria-label="${esc("Add a contact: " + t)}"><h4>${esc(t)}</h4><p>${esc(d)}</p>${arrow.replace('width="18" height="18"','width="22" height="22"')}</button>`).join("");
$("[data-subjects]").innerHTML = SUBJ.map(([g,items]) => `<div class="subj"><h4>${esc(g)}</h4><div class="pills">${items.map(i => `<button class="pill" type="button" data-open="lead" data-camp="${esc(i)}" aria-label="${esc("Add a contact: " + i)}">${esc(i)}</button>`).join("")}</div></div>`).join("");
const TPL = "School name,Country,First name,Last name,Job title,Email,Campaign,Has agreed to hear from you (Yes/No)";
$("[data-copytpl]").addEventListener("click", () => copy(TPL + "\n", "Template copied. Paste it into a spreadsheet."));

/* ---------- experts ---------- */
const LEADERS = [
  {name:"Dylan Arena", title:"Title to confirm", org:"McGraw Hill", ph:true},
  {name:"Chief Information Officer", title:"Name and title to confirm", org:"McGraw Hill", ph:true},
  {name:"Innovation lead", title:"Name and title to confirm", org:"McGraw Hill", ph:true},
  {name:"Learning science lead", title:"Name and title to confirm", org:"McGraw Hill", ph:true}
];
const XG = [["all","All"],["lead","McGraw Hill leaders"],["mh","McGraw Hill specialists"],["ext","Educators and authors"]];
const REG = ["All regions","Middle East and Africa","UK and Europe","US and Canada","Asia-Pacific","Global"];
let xg = "all", xr = "All regions", xq = "", xAll = false;
$("[data-xregion]").innerHTML = REG.map(r => `<option>${r}</option>`).join("");
const initials = n => n.replace(/^(Dr\.?|Professor|Sir)\s+/,"").split(/\s+/).filter(w => /^[A-Z]/.test(w)).slice(0,2).map(w => w[0]).join("");
function renderExperts(){
  $("[data-xgroup]").innerHTML = XG.map(([k,l]) => `<button type="button" class="chip" aria-pressed="${k === xg}" data-xg="${k}">${l}</button>`).join("");
  const q = xq.trim().toLowerCase();
  const leaders = (xg === "all" || xg === "lead") && xr === "All regions" ? LEADERS.filter(l => !q || (l.name + l.title).toLowerCase().includes(q)) : [];
  const list = xg === "lead" ? [] : D.experts.filter(x => (xg === "all" || (xg === "mh") === x.internal) && (xr === "All regions" || x.group === xr) && (!q || [x.name,x.title,x.org,x.topics,x.tags.join(" "),x.field].join(" ").toLowerCase().includes(q)))
    .sort((a,b) => (b.photo ? 1 : 0) - (a.photo ? 1 : 0));
  const card = x => `<article class="xp${x.ph ? " lead" : ""}"><div class="xp-top"><div class="xp-photo">${x.photo ? `<img src="${esc(x.photo)}" alt="${esc(x.name)}" loading="lazy">` : `<span aria-hidden="true">${esc(initials(x.name) || "MH")}</span><small>Photo to come</small>`}</div><div><h3>${esc(x.name)}</h3><p class="role">${esc(x.title)}${x.org && !x.title.includes(x.org) ? ", " + esc(x.org) : ""}</p></div></div>
    <div class="xp-body">${x.ph ? `<p class="topics">Placeholder card. Profile to come.</p>` : `
      ${x.topics ? `<p class="topics"><b>Speaks on:</b> ${esc(x.topics)}</p>` : ""}
      <div class="meta" style="display:flex;flex-wrap:wrap;gap:6px">${[x.country || x.region, ...x.roles].filter(Boolean).slice(0,4).map(t => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      ${x.past ? `<p class="past"><b>With us:</b> ${esc(x.past)}</p>` : ""}
      ${x.bio ? `<details><summary>Read the bio</summary><p>${esc(x.bio)}</p></details>` : `<p class="past">Bio to come.</p>`}`}
      <button class="btn sec small" type="button" data-open="expert" data-xp="${esc(x.name)}" aria-label="${esc("Check availability: " + x.name)}">Check availability</button></div></article>`;
  const all = [...list.filter(x => x.photo), ...leaders, ...list.filter(x => !x.photo)], cut = !xAll && all.length > 16;
  $("[data-xcount]").textContent = `${all.length} speakers`;
  $("[data-experts]").innerHTML = (cut ? all.slice(0, 16) : all).map(card).join("") || `<p class="empty">No one matches that search. Tell us about your event and we’ll suggest someone.</p>`;
  const mb = $("[data-xmore]"); mb.hidden = !cut; mb.textContent = `Show all ${all.length} speakers`;
}
$("[data-xregion]").addEventListener("change", e => { xr = e.target.value; xAll = false; renderExperts(); });
$("[data-xsearch]").addEventListener("input", e => { xq = e.target.value; xAll = false; renderExperts(); });
$("[data-xmore]").addEventListener("click", () => { xAll = true; renderExperts(); });
document.addEventListener("click", e => { const b = e.target.closest("[data-xg]"); if (b) { xg = b.dataset.xg; xAll = false; renderExperts(); } });
renderExperts();

/* ---------- case studies ---------- */
const CREG = ["All", ...["Middle East","Asia","UK","Australia"].filter(r => D.caseStudies.some(c => c.region === r))];
let cReg = "All";
function renderCases(){
  $("[data-creg]").innerHTML = CREG.map(r => `<button type="button" class="chip" aria-pressed="${r === cReg}" data-cr="${esc(r)}">${esc(r)}</button>`).join("");
  $("[data-cases]").innerHTML = D.caseStudies.filter(c => cReg === "All" || c.region === cReg).map(c => {
    const href = c.url || "#", ext = c.url ? ` target="_blank" rel="noopener"` : ` data-nolink`, cta = c.pdf ? "Read the case study (PDF)" : "Watch the video";
    const icon = c.pdf ? "" : `<span class="play" aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z"/></svg></span>`;
    const media = c.img ? `<a class="cs-media" href="${esc(href)}"${ext} tabindex="-1" aria-hidden="true"><img src="https://mheducation-k12intl.github.io/partner-portal/pp-case-${c.img}.jpg" alt="" loading="lazy">${icon}</a>` : `<div class="cs-media ph"><b>Placeholder · Thumbnail</b>${c.pdf ? "PDF case study" : "Still from the video to come"}</div>`;
    return `<article class="cs">${media}<div class="cs-body">
  <div class="meta" style="display:flex;flex-wrap:wrap;gap:6px">${c.product ? `<span class="tag">${esc(c.product)}</span>` : ""}<span class="tag">${esc(c.country)}</span></div>
  <h3>${esc(c.school)}</h3><p class="what">${esc(c.what)}</p><p class="use"><b>Use it with:</b> ${esc(c.useWith)}</p>
  <a class="btn small" href="${esc(href)}"${ext}>${cta}</a></div></article>`; }).join("");
}
document.addEventListener("click", e => {
  const r = e.target.closest("[data-cr]"); if (r) { cReg = r.dataset.cr; renderCases(); }
  if (e.target.closest("[data-nolink]")) e.preventDefault();
  if (e.target.closest("[data-copy-boiler]")) copy($("[data-boiler]").textContent.trim(), "Boilerplate copied");
});
renderCases();

/* ---------- materials ---------- */
const BRO = [["Wonders",""],["Wonders Global Edition",""],["Emerge!",""],["Open Court Reading",""],["Reveal Math",""],["ALEKS",""],["ALEKS Adventure",""],["Inspire Science","Grades K–5"],["Inspire Science","Grades 6–8"],["Inspire Science","Grades 9–12"],["Achieve3000 Literacy",""],["Actively Learn",""],["Summit! and Soar!",""],["IMPACT Social Studies",""],["Level Up",""],["Direct Instruction programmes",""],["McGraw Hill AR",""]];
/* Brochure links: paste each PDF link between the quotes. An empty link shows the button but does nothing. */
const BRO_URL = {
  "Wonders": "",
  "Wonders Global Edition": "",
  "Emerge!": "",
  "Open Court Reading": "",
  "Reveal Math": "",
  "ALEKS": "",
  "ALEKS Adventure": "",
  "Inspire Science Grades K–5": "",
  "Inspire Science Grades 6–8": "",
  "Inspire Science Grades 9–12": "",
  "Achieve3000 Literacy": "",
  "Actively Learn": "",
  "Summit! and Soar!": "",
  "IMPACT Social Studies": "",
  "Level Up": "",
  "Direct Instruction programmes": "",
  "McGraw Hill AR": ""
};
$("[data-bro]").innerHTML = BRO.map(([p,g]) => { const k = p + (g ? " " + g : ""), u = BRO_URL[k]; return `<li><a class="bro-a" href="${esc(u || "#")}"${u ? ` target="_blank" rel="noopener"` : " data-nolink"}><span><b>${esc(p)}</b>${g ? `<span class="g">${esc(g)}</span>` : ""}</span><span class="v">View brochure${arrow}</span></a></li>`; }).join("");
const BAN = [["Inspire Science","Explore our phenomenal world","rollup-1"],["Wonders","Every student is a success story","rollup-2"],["Reveal Math","Reveal the full potential in every student","rollup-3"],["ALEKS Adventure","Learning maths has never been so much fun","aleks-adventure"],["Spelling Mastery","International Edition, for British English classrooms","spelling-mastery"],["NCC approved","For Saudi Arabia: Wonders, Inspire Science, Reveal Math and Level Up","ksa-ncc"],["Inspire Science for IB","Science that starts with real phenomena, for PYP and MYP","ib-inspire-science"],["Reveal Math for IB","Inquiry-led maths for PYP and MYP","ib-reveal-math"]];
/* Roll-up banner print-ready PDFs: paste each link between the quotes. */
const BAN_PDF = {
  "rollup-1": ""   /* Inspire Science */,
  "rollup-2": ""   /* Wonders */,
  "rollup-3": ""   /* Reveal Math */,
  "aleks-adventure": ""   /* ALEKS Adventure */,
  "spelling-mastery": ""   /* Spelling Mastery */,
  "ksa-ncc": ""   /* NCC approved, Saudi Arabia */,
  "ib-inspire-science": ""   /* Inspire Science for IB */,
  "ib-reveal-math": ""   /* Reveal Math for IB */
};
$("[data-banners]").innerHTML = BAN.map(([p,l,k]) => { const u = BAN_PDF[k]; return `<div class="banner"><img src="https://mheducation-k12intl.github.io/partner-portal/pp-banner-${k}.jpg" alt="${esc(p)} roll-up banner" loading="lazy"><b>${esc(p)}</b><span>${esc(l)}</span><a class="btn small" href="${esc(u || "#")}"${u ? ` target="_blank" rel="noopener" download` : " data-nolink"}>Download print-ready PDF</a></div>`; }).join("");

/* ---------- ISBNs ---------- */
const gv = v => v === "PreK" ? -1 : v === "K" ? 0 : +v;
const ISBN = (window.ISBN_DATA || []).map(r => { const m = r[2].match(/^Grades? (PreK|K|\d+)(?:–(PreK|K|\d+))?$/); return {r, k: r.slice(0, 4).join(" ").toLowerCase(), g: m ? [gv(m[1]), gv(m[2] || m[1])] : null}; });
const ISUBJ = ["All", ...["English","Math","Science","Social studies","Intervention","ICT","AP","Career and technical","Health"].filter(s => ISBN.some(x => x.r[3] === s))];
let iSubj = "All", iLimit = 50;
function renderIsbn(){
  let q = $("[data-isearch]").value.trim().toLowerCase(), gq = null;
  q = q.replace(/\bgrades?\s*(prek|k|\d{1,2})\b/, (m, v) => { gq = gv(v === "prek" ? "PreK" : v === "k" ? "K" : v); return " "; });
  const toks = q.split(/\s+/).filter(Boolean).map(t => /^[0-9-]{4,}$/.test(t) ? t.replace(/-/g, "") : t);
  const hi = s => { s = String(s); if (!toks.length) return esc(s); const rx = new RegExp("(" + toks.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi"); return s.split(rx).map((p, i) => i % 2 ? "<mark>" + esc(p) + "</mark>" : esc(p)).join(""); };
  const rows = ISBN.filter(x => (iSubj === "All" || x.r[3] === iSubj) && (gq === null || (x.g && x.g[0] <= gq && gq <= x.g[1])) && toks.every(t => /^\d{4,}$/.test(t) ? x.r[4].includes(t) || x.k.includes(t) : x.k.includes(t)));
  $("[data-isubj]").innerHTML = ISUBJ.map(s => `<button type="button" class="chip" aria-pressed="${s === iSubj}" data-is="${esc(s)}">${esc(s)}</button>`).join("");
  $("[data-icount]").textContent = `${rows.length.toLocaleString("en-GB")} of ${ISBN.length.toLocaleString("en-GB")} items`;
  $("[data-isbns]").innerHTML = rows.slice(0, iLimit).map(({r}) => `<tr><td data-l="Programme">${hi(r[0])}</td><td data-l="Component">${hi(r[1])}</td><td data-l="Grades">${hi(r[2])}</td><td class="num" data-l="ISBN">${hi(r[4])}</td></tr>`).join("") || `<tr><td colspan="4">Nothing matches that search. Email us and we’ll find it for you.</td></tr>`;
  $("[data-imore]").innerHTML = rows.length > iLimit ? `<button type="button" class="btn sec" data-imore-btn>Show the next ${Math.min(50, rows.length - iLimit)} of ${(rows.length - iLimit).toLocaleString("en-GB")} more</button>` : "";
}
$("[data-isearch]").addEventListener("input", () => { iLimit = 50; renderIsbn(); });
document.addEventListener("click", e => {
  const s = e.target.closest("[data-is]"); if (s) { iSubj = s.dataset.is; iLimit = 50; renderIsbn(); }
  if (e.target.closest("[data-imore-btn]")) { iLimit += 50; renderIsbn(); }
});
renderIsbn();

/* ---------- brand guide ---------- */
const SW = [["Heritage Red","#E21A23","PMS 1797C · C0 M100 Y100 K4 · R226 G26 B35"],["Academic Blue","#06235B","PMS 287C · C100 M87 Y15 K27 · R6 G35 B91"],["Vibrant Violet","#440B7F","Medium Purple C · C88 M100 Y13 K9 · R68 G11 B127"],["Carbon Gray","#333333","Black C 82% · C69 M63 Y62 K58 · R51 G51 B51"],["Light Red","#FFE7E7","PMS 705C · C0 M11 Y7 K1 · R255 G231 B231"],["Light Blue","#D9E5FC","PMS 2706C · C21 M7 Y0 K0 · R217 G229 B252"],["Light Violet","#E3B9FC","PMS 529C · C14 M29 Y0 K0 · R227 G185 B252"],["Light Gray","#E5E5E5","Black C 14% · C8 M6 Y7 K1 · R229 G229 B229"]];
$("[data-swatches]").innerHTML = SW.map(([n,h,v]) => `<div class="sw-c"><i style="background:${h}"></i><div><b>${n}</b>${h}<br>${v}</div></div>`).join("");
const PL = [["Wonders", "wonders", "svg"], ["Wonders Global", "wonders-global", "png"], ["Emerge!", "emerge", "svg"], ["Open Court Reading", "open-court-reading", "svg"], ["Reveal Math", "reveal-math", "svg"], ["ALEKS", "aleks", "svg"], ["ALEKS Adventure", "aleks-adventure", "svg"], ["Inspire Science", "inspire-science", "svg"], ["Achieve3000 Literacy", "achieve3000-literacy", "svg"], ["Actively Learn", "actively-learn", "svg"], ["IMPACT Social Studies", "impact-social-studies", "svg"], ["Summit!", "summit", "svg"], ["Soar!", "soar", "svg"], ["Level Up", "level-up", "svg"], ["Number Worlds", "number-worlds", "svg"], ["Reading Mastery Transformations", "reading-mastery-transformations", "svg"], ["Corrective Reading", "corrective-reading", "svg"], ["Spelling Mastery", "spelling-mastery", "svg"], ["Reading Laboratory", "reading-labs", "svg"]];
$("[data-plogos]").innerHTML = PL.map(([n,k,x]) => `<div class="pl"><div class="box"><img src="https://mheducation-k12intl.github.io/partner-portal/pp-logo-preview-${k}.png" alt="${esc(n)} logo" loading="lazy"></div><div class="cap"><b>${esc(n)}</b><a href="https://mheducation-k12intl.github.io/partner-portal/pp-logo-${k}.${x}" target="_blank" rel="noopener">Open ${x.toUpperCase()}</a></div></div>`).join("");

/* ---------- request forms (prepare an email to the marketing team) ---------- */
const CAMPS = [...TYPES.map(t => t[0]), ...SUBJ.flatMap(s => s[1])];
const you = [["company","Your company",true],["yname","Your name",true],["yemail","Your email",true,"email"]];
const FORMS = {
  lead: {title:"Add a contact to a campaign", intro:"We’ll add this contact to the campaign. Any enquiry from the school goes to your McGraw Hill rep, who works it with you.", fields:[...you,
    ["campaign","Campaign",true,"select",()=>CAMPS],["school","School name",true],["country","Country",true],["cname","Contact’s name",true],["role","Contact’s job title",false],["cemail","Contact’s email",true,"email"],
    ["consent","This contact has agreed to hear from us about McGraw Hill programmes.",true,"check"]]},
  expert: {title:"Request an expert", intro:"Tell us about your event. We’ll check availability and come back with the agreed rate and next steps.", fields:[...you,
    ["expert","Expert",true,"select",()=>["Not sure yet: please suggest someone", ...LEADERS.filter(l => !l.name.includes("lead") && !l.name.includes("Officer")).map(l => l.name), ...D.experts.map(x => x.name)]],
    ["event","Event or session",true],["date","Preferred date",true,"date"],["where","City, or online",true],["audience","Audience (for example, school leaders or Grade 4 teachers)",true],["size","Expected audience size",false,"number"],["topic","Topic or brief",false,"area"]]},
  request: {title:"Request from the marketing team", intro:"Tell us what you need and we’ll send it over.", fields:[...you,["what","What you need",true],["details","Details",false,"area"]]}
};
const ov = $("[data-ov]"), form = $("[data-form]"), done = $("[data-done]");
/* ---------- add a contact: live form, with the email request as fallback ---------- */
const leadBox = $("[data-lead]"), leadDone = $("[data-leaddone]"), leadBtn = $("[data-lsubmit]");
const CONTACT_BLANK = {FirstName:"", LastName:"", Email:"", Company:"", Title:"", Country:""};
let mk = null, lastCamp = "";
const youSaved = () => { try { return JSON.parse(localStorage.getItem("mhpp-you") || "{}"); } catch(e) { return {}; } };
const leadIdle = () => { leadBtn.disabled = false; leadBtn.textContent = "Add this contact"; };
function openLead(preset){
  const saved = youSaved(), camp = preset.campaign ?? lastCamp;
  $("#l-company").value = saved.company || ""; $("#l-yname").value = saved.yname || ""; $("#l-yemail").value = saved.yemail || "";
  $("#l-campaign").innerHTML = `<option value=""></option>` + CAMPS.map(o => `<option${o === camp ? " selected" : ""}>${esc(o)}</option>`).join("") + (camp && !CAMPS.includes(camp) ? `<option selected>${esc(camp)}</option>` : "");
  $("#l-consent").checked = false; $("[data-lerr]").hidden = true; leadIdle();
  ["l-company","l-yname","l-yemail","l-campaign","l-consent"].forEach(id => { const el = $("#" + id); el.style.borderColor = ""; el.style.outline = ""; });
  form.hidden = true; done.hidden = true; leadDone.hidden = true; leadBox.hidden = false; ov.hidden = false; document.body.style.overflow = "hidden";
  const first = ["l-company","l-yname","l-yemail","l-campaign"].map(id => $("#" + id)).find(el => !el.value);
  setTimeout(() => (first || $("[data-close]")).focus(), 30);
}
function wireLead(f){
  mk = f;
  try { f.addHiddenFields({_mkt_trk: ""}); } catch(e) {}
  f.onValidate(ok => {
    const v = {company: $("#l-company").value.trim(), yname: $("#l-yname").value.trim(), yemail: $("#l-yemail").value.trim(), camp: $("#l-campaign").value, consent: $("#l-consent").checked};
    const bad = {"l-company": !v.company, "l-yname": !v.yname, "l-yemail": !/^\S+@\S+\.\S+$/.test(v.yemail), "l-campaign": !v.camp};
    Object.entries(bad).forEach(([id, b]) => { $("#" + id).style.borderColor = b ? "var(--red)" : ""; });
    $("#l-consent").style.outline = v.consent ? "" : "2px solid var(--red)";
    const good = v.consent && !Object.values(bad).some(Boolean);
    $("[data-lerr]").hidden = good;
    if (!good) { f.submittable(false); return; }
    if (!ok) return;
    try { localStorage.setItem("mhpp-you", JSON.stringify({company: v.company, yname: v.yname, yemail: v.yemail})); } catch(e) {}
    lastCamp = v.camp;
    f.vals({MHES_Course_Name__c: v.camp, mHESParticipantComment: `Partner Portal | ${v.company} | ${v.yname} | ${v.yemail}`});
    f.submittable(true);
  });
  f.onSubmit(() => { try { f.vals({_mkt_trk: ""}); } catch(e) {} leadBtn.disabled = true; leadBtn.textContent = "Adding…"; setTimeout(leadIdle, 12000); });
  f.onSuccess(() => {
    leadIdle(); leadBox.hidden = true; leadDone.hidden = false;
    $("[data-ldonetext]").textContent = `Thank you. We’ve added this contact to “${lastCamp}”.`;
    $("[data-leadagain]").focus(); return false;
  });
}
if (window.MktoForms2) MktoForms2.whenReady(f => { if (!mk && leadBox.contains(f.getFormElem()[0])) wireLead(f); });
leadBtn.addEventListener("click", () => { if (mk) mk.submit(); });
$("[data-leadagain]").addEventListener("click", () => { if (mk) mk.vals(CONTACT_BLANK); openLead({campaign: lastCamp}); });
$("[data-close2]").addEventListener("click", () => closeForm());
leadBox.addEventListener("input", e => { if (e.target.id && e.target.id.startsWith("l-")) { e.target.style.borderColor = ""; e.target.style.outline = ""; $("[data-lerr]").hidden = true; } });

let mode = "lead", lastFocus = null, lastText = "";
function openForm(m, preset){
  mode = m; const F = FORMS[m]; lastFocus = document.activeElement;
  $("[data-dtitle]").textContent = F.title; $("[data-dintro]").textContent = F.intro;
  if (m === "lead" && mk) { openLead(preset); return; }
  leadBox.hidden = true; leadDone.hidden = true;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem("mhpp-you") || "{}"); } catch(e) {}
  form.innerHTML = F.fields.map(([id,label,req,type,opts]) => {
    const v = preset[id] ?? saved[id] ?? "";
    if (type === "check") return `<label class="chk"><input type="checkbox" id="f-${id}" ${req ? "required" : ""}><span>${esc(label)}</span></label>`;
    let ctl;
    if (type === "select") ctl = `<select class="input" id="f-${id}" ${req ? "required" : ""}><option value=""></option>${opts().map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("")}${v && !opts().includes(v) ? `<option selected>${esc(v)}</option>` : ""}</select>`;
    else if (type === "area") ctl = `<textarea class="input" id="f-${id}" rows="4">${esc(v)}</textarea>`;
    else ctl = `<input class="input" id="f-${id}" type="${type || "text"}" value="${esc(v)}" ${req ? "required" : ""} ${type === "email" ? 'autocomplete="email"' : ""}>`;
    return `<div class="field"><label for="f-${id}">${esc(label)}${req ? "" : " (optional)"}</label>${ctl}</div>`;
  }).join("") + `<p class="err" data-err hidden>Please fill in the fields marked in red.</p><button class="btn" type="submit">Prepare my request</button>`;
  form.hidden = false; done.hidden = true; ov.hidden = false; document.body.style.overflow = "hidden";
  const first = [...form.querySelectorAll(".input")].find(el => !el.value) || form.querySelector(".input");
  setTimeout(() => (first || $("[data-close]")).focus(), 30);
}
function closeForm(){ ov.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
form.addEventListener("submit", e => {
  e.preventDefault(); const F = FORMS[mode]; let ok = true; const vals = {};
  F.fields.forEach(([id,label,req,type]) => { const el = $("#f-" + id); const v = type === "check" ? el.checked : el.value.trim();
    const bad = req && (type === "check" ? !v : !v || (type === "email" && !/^\S+@\S+\.\S+$/.test(v)));
    el.style.borderColor = bad ? "var(--red)" : ""; el.style.outline = bad && type === "check" ? "2px solid var(--red)" : ""; if (bad) ok = false; vals[id] = v; });
  $("[data-err]").hidden = ok; if (!ok) return;
  try { localStorage.setItem("mhpp-you", JSON.stringify({company: vals.company, yname: vals.yname, yemail: vals.yemail})); } catch(e) {}
  const lines = F.fields.filter(f => f[3] !== "check").map(([id,label]) => `${label.replace(/ \(.*\)$/,"")}: ${vals[id] || "–"}`);
  if (mode === "lead") lines.push("Consent: the partner confirms this contact has agreed to hear from us.");
  lastText = lines.join("\n");
  const subject = {lead:`Partner Portal: add contact to ${vals.campaign}`, expert:`Partner Portal: expert request (${vals.expert})`, request:`Partner Portal: ${vals.what}`}[mode];
  $("[data-mailto]").href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lastText)}`;
  $("[data-readytext]").textContent = `To: ${MAIL}\nSubject: ${subject}\n\n${lastText}`;
  form.hidden = true; done.hidden = false; $("[data-mailto]").focus();
});
$("[data-copyreq]").addEventListener("click", () => copy($("[data-readytext]").textContent, "Request copied"));
$("[data-again]").addEventListener("click", () => openForm(mode, {}));
$("[data-close]").addEventListener("click", closeForm);
ov.addEventListener("click", e => { if (e.target === ov) closeForm(); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !ov.hidden) closeForm(); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-open]"); if (!b) return;
  const pre = {}; if (b.dataset.camp) pre.campaign = b.dataset.camp; if (b.dataset.what) pre.what = b.dataset.what;
  if (b.dataset.xp) pre.expert = b.dataset.xp.includes("lead") || b.dataset.xp.includes("Officer") ? "Not sure yet: please suggest someone" : b.dataset.xp;
  openForm(b.dataset.open, pre);
});
}
