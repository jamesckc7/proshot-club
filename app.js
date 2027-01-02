const PAGE_SIZE = 12;

const CATEGORY_PHOTOS = {
  "Footwork & Movement": "assets/cat-footwork.jpg",
  "Attack & Smash": "assets/cat-smash.jpg",
  "Defense & Counter": "assets/cat-defense.jpg",
  "Net Play & Deception": "assets/cat-netplay.jpg",
  "Conditioning & Tactics": "assets/cat-conditioning.jpg",
};

let allPosts = [];
let activeCategory = "All";
let searchQuery = "";
let currentPage = 1;

const listView = document.getElementById("listView");
const readerView = document.getElementById("readerView");
const categoryTabs = document.getElementById("categoryTabs");
const featuredSlot = document.getElementById("featuredSlot");
const postGrid = document.getElementById("postGrid");
const resultCount = document.getElementById("resultCount");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");

function buildCourtDiagramSvg(post) {
  const ct = post.courtTarget || { zone: "Target Zone", x: 165, y: 135, originX: 300, originY: 225, originLabel: "READY STANCE" };
  const isBaseHub = ct.zone === "6-Point Court Hub";
  const originLabel = ct.originLabel || "PLAYER POSITION";

  const vectors = isBaseHub
    ? `
      <line x1="300" y1="225" x2="155" y2="178" stroke="#3e6ae1" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="300" y1="225" x2="445" y2="178" stroke="#3e6ae1" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="300" y1="225" x2="135" y2="272" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="300" y1="225" x2="465" y2="272" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5 3"/>
    `
    : `
      <line x1="${ct.originX}" y1="${ct.originY}" x2="${ct.x}" y2="${ct.y}" stroke="#3e6ae1" stroke-width="2.5" stroke-dasharray="5 3"/>
      <circle cx="${ct.x}" cy="${ct.y}" r="14" fill="rgba(62,106,225,0.28)" stroke="#3e6ae1" stroke-width="2"/>
      <circle cx="${ct.x}" cy="${ct.y}" r="4" fill="#ffffff"/>
      <text x="${ct.x}" y="${ct.y - 18}" fill="#93c5fd" font-size="11" text-anchor="middle" font-family="sans-serif">${ct.zone}</text>
    `;

  return `
    <svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Court position and target zone schematic">
      <rect width="600" height="320" fill="#070a0f"/>
      <rect x="60" y="30" width="480" height="260" fill="#0b1119" stroke="#334155" stroke-width="2"/>
      <rect x="92" y="30" width="416" height="260" fill="none" stroke="#475569" stroke-width="1.5"/>
      <line x1="60" y1="160" x2="540" y2="160" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="6 4"/>
      <line x1="60" y1="115" x2="540" y2="115" stroke="#334155" stroke-width="1.2"/>
      <line x1="60" y1="205" x2="540" y2="205" stroke="#334155" stroke-width="1.2"/>
      <line x1="300" y1="30" x2="300" y2="115" stroke="#334155" stroke-width="1.2"/>
      <line x1="300" y1="205" x2="300" y2="290" stroke="#334155" stroke-width="1.2"/>
      <circle cx="${ct.originX}" cy="${ct.originY}" r="8" fill="#ffffff"/>
      <text x="${ct.originX}" y="${ct.originY + 22}" fill="#9ca3af" font-size="10" text-anchor="middle" font-family="monospace">${originLabel}</text>
      ${vectors}
      <text x="72" y="50" fill="#64748b" font-size="10" font-family="monospace">RH PLAYER VIEW (L=BH / R=FH) | TARGET: ${ct.zone.toUpperCase()}</text>
    </svg>
  `;
}

function buildSecondaryDiagramSvg(post) {
  const vt = post.visualType || "smash_steep";
  if (vt === "conditioning_intervals") {
    return `
      <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Court interval work-to-rest profile">
        <rect width="600" height="250" fill="#070a0f"/>
        <line x1="60" y1="205" x2="550" y2="205" stroke="#334155" stroke-width="2"/>
        <rect x="90" y="65" width="48" height="140" fill="#3e6ae1"/>
        <rect x="165" y="135" width="48" height="70" fill="#1e293b"/>
        <rect x="240" y="55" width="48" height="150" fill="#3e6ae1"/>
        <rect x="315" y="135" width="48" height="70" fill="#1e293b"/>
        <rect x="390" y="50" width="48" height="155" fill="#60a5fa"/>
        <rect x="465" y="140" width="48" height="65" fill="#1e293b"/>
        <text x="305" y="230" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="monospace">COURT INTERVAL LOAD &amp; RECOVERY PROFILE</text>
      </svg>
    `;
  }
  if (vt === "footwork_mechanics" || vt === "tactical_framework") {
    const secs = (post.sections || []).slice(0, 3);
    const boxes = secs.map((s, idx) => {
      const x = 32 + idx * 184;
      const head = s.heading.slice(0, 22);
      return `
        <rect x="${x}" y="68" width="168" height="115" fill="#0b1119" stroke="${idx === 1 ? "#3e6ae1" : "#334155"}"/>
        <text x="${x + 84}" y="98" fill="#60a5fa" font-size="10" font-weight="700" text-anchor="middle" font-family="monospace">PHASE 0${idx + 1}</text>
        <text x="${x + 84}" y="132" fill="#ffffff" font-size="11" font-weight="600" text-anchor="middle" font-family="sans-serif">${head}</text>
      `;
    }).join("");
    return `
      <svg viewBox="0 0 600 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${post.title} execution phases">
        <rect width="600" height="230" fill="#070a0f"/>
        <text x="32" y="38" fill="#9ca3af" font-size="11" font-family="monospace">${post.category.toUpperCase()} | EXECUTION SEQUENCE</text>
        ${boxes}
      </svg>
    `;
  }

  let pathD = "M 90 55 L 300 112 L 495 205";
  let label = "STEEP DOWNWARD SMASH ANGLE";
  if (vt === "defensive_block") {
    pathD = "M 120 180 Q 250 112 360 175";
    label = "MIDCOURT SOFT BLOCK: TIGHT OVER 1.524M TAPE";
  } else if (vt === "defensive_lift") {
    pathD = "M 110 200 Q 310 20 535 72";
    label = "HIGH DEFENSIVE LIFT & RESET ARC";
  } else if (vt === "net_tumbling") {
    pathD = "M 215 170 Q 300 108 380 180";
    label = "TIGHT TUMBLING NET CLEARANCE";
  } else if (vt === "flat_drive") {
    pathD = "M 120 145 Q 300 112 490 142";
    label = "FLAT COUNTER-DRIVE TRAJECTORY";
  }

  return `
    <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Shuttle trajectory and net clearance profile">
      <rect width="600" height="250" fill="#070a0f"/>
      <line x1="40" y1="215" x2="560" y2="215" stroke="#334155" stroke-width="2"/>
      <line x1="300" y1="120" x2="300" y2="215" stroke="#ffffff" stroke-width="3"/>
      <rect x="295" y="120" width="10" height="8" fill="#ffffff"/>
      <path d="${pathD}" fill="none" stroke="#3e6ae1" stroke-width="3"/>
      <circle cx="300" cy="120" r="4" fill="#60a5fa"/>
      <text x="300" y="238" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="monospace">NET: 1.524M CENTER | ${label}</text>
    </svg>
  `;
}

async function init() {
  try {
    const res = await fetch("data/posts.json?v=20270102v20");
    allPosts = await res.json();
    renderCategories();
    handleRoute();
    window.addEventListener("hashchange", handleRoute);
  } catch (err) {
    postGrid.innerHTML = "<p>Unable to load training articles right now. Please refresh.</p>";
  }
}

function renderCategories() {
  const cats = ["All", ...new Set(allPosts.map((p) => p.category))];
  categoryTabs.innerHTML = cats
    .map(
      (cat) =>
        `<button class="cat-btn ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
    )
    .join("");

  categoryTabs.querySelectorAll(".cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      currentPage = 1;
      renderCategories();
      renderList();
    });
  });
}

const CATEGORY_THEMES = {
  "Attack & Smash": "theme-crimson",
  "Net Play & Deception": "theme-violet",
  "Footwork & Movement": "theme-emerald",
  "Defense & Counter": "theme-sky",
  "Grip & Biomechanics": "theme-amber",
  "Serve & Return": "theme-teal",
  "Conditioning & Tactics": "theme-indigo",
};
function getThemeClass(cat) { return CATEGORY_THEMES[cat] || "theme-indigo"; }

const LAYOUT_LABELS = {
  story_prose: "Court Essay",
  versus_table: "VS Matrix",
  big_stat_brief: "Key Metrics",
  interactive_checklist: "Drill Checklist",
  sharp_qa: "Coach Q&A",
  myth_vs_reality: "Myth Check",
  timeline_roadmap: "Rally Sequence",
  cost_breakdown: "Drill Load",
  decision_tree: "Shot Choice",
  mistake_autopsy: "Error Fix",
  field_dispatch: "Court Dispatch",
  step_blueprint: "4-Step Drill",
  case_study: "Match Case",
  tool_stack: "Cue Stack",
  rule_of_thumb: "Court Rule",
  pro_con_split: "Risk vs Reward",
  seasonal_calendar: "Match Phase",
  quick_audit: "Form Audit",
  deep_dive_chart: "Biomechanics",
  cheat_sheet: "Pocket Cue",
};

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderTagPills(tags) {
  if (!tags || !tags.length) return "";
  return `<div class="tag-row">${tags.map((t) => `<button type="button" class="tag-pill" data-tag="${escHtml(t)}">${escHtml(t)}</button>`).join("")}</div>`;
}

function renderCardVisual(post) {
  if (post.photoUrl) {
    return `<img src="${post.photoUrl}" alt="${escHtml(post.title)}" class="card-thumb" loading="lazy" referrerpolicy="no-referrer" />`;
  }
  const lt = post.layoutType || "field_dispatch";
  const badge = LAYOUT_LABELS[lt] || "Drill Brief";
  const ld = post.layoutData || {};
  const items = ld.items || [];
  if (["big_stat_brief", "cost_breakdown", "rule_of_thumb", "case_study", "quick_audit"].includes(lt) && ld.highlightStat) {
    const r0 = items[0];
    return `
      <div class="card-preview-box">
        <span class="card-preview-badge">${badge}</span>
        <div>
          <div class="card-preview-stat">${escHtml(ld.highlightStat)}</div>
          <div class="card-preview-sub">${escHtml(ld.highlightLabel || post.category)}</div>
        </div>
        ${r0 ? `<div class="card-preview-row"><span>${escHtml(r0.label.slice(0, 34))}</span><span>${escHtml(r0.badge)}</span></div>` : ""}
      </div>
    `;
  }
  if (["versus_table", "myth_vs_reality", "sharp_qa", "interactive_checklist", "pro_con_split", "cheat_sheet", "decision_tree", "mistake_autopsy"].includes(lt) && items.length) {
    const rows = items.slice(0, 3).map((it) => `<div class="card-preview-row"><span>${escHtml(it.label.slice(0, 32))}</span><span>${escHtml(it.badge.slice(0, 14))}</span></div>`).join("");
    return `
      <div class="card-preview-box">
        <span class="card-preview-badge">${badge}</span>
        <div class="card-preview-rows">${rows}</div>
      </div>
    `;
  }
  return `<div class="card-thumb" style="background:#070a0f;overflow:hidden;">${buildCourtDiagramSvg(post)}</div>`;
}

function renderLayoutModule(post) {
  const lt = post.layoutType || "field_dispatch";
  const ld = post.layoutData || {};
  const items = ld.items || [];
  const label = LAYOUT_LABELS[lt] || "Drill Breakdown";
  if (!items.length && !ld.highlightStat) return "";

  if (lt === "big_stat_brief" || lt === "case_study") {
    const tiles = [
      ld.highlightStat ? `<div class="stat-tile"><strong>${escHtml(ld.highlightStat)}</strong><span>${escHtml(ld.highlightLabel || "Primary Metric")}</span></div>` : "",
      ...items.slice(0, 3).map((it) => `<div class="stat-tile"><strong>${escHtml(it.badge)}</strong><span>${escHtml(it.label)}: ${escHtml(it.detail.slice(0, 72))}</span></div>`)
    ].join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="stat-hero-strip">${tiles}</div></section>`;
  }
  if (lt === "versus_table" || lt === "cost_breakdown" || lt === "pro_con_split" || lt === "cheat_sheet" || lt === "quick_audit") {
    const rows = items.map((it) => `<tr><td><strong>${escHtml(it.label)}</strong></td><td>${escHtml(it.detail)}</td><td><span class="vs-badge">${escHtml(it.badge)}</span></td></tr>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label} &bull; ${escHtml(ld.highlightStat || "")}</div><table class="vs-table"><thead><tr><th>Cue / Factor</th><th>Execution</th><th>Benchmark</th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }
  if (lt === "interactive_checklist") {
    const checks = items.map((it) => `<label class="checklist-item"><input type="checkbox" /><div><strong>${escHtml(it.label)}</strong> <span class="vs-badge">${escHtml(it.badge)}</span><div style="font-size:13px;color:#9ca3af;margin-top:3px;">${escHtml(it.detail)}</div></div></label>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">Interactive ${label}</div>${checks}</section>`;
  }
  if (lt === "sharp_qa" || lt === "decision_tree") {
    const cards = items.map((it) => `<div class="qa-item"><div class="qa-q">${escHtml(it.label)} <span class="vs-badge">${escHtml(it.badge)}</span></div><div class="qa-a">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="qa-list">${cards}</div></section>`;
  }
  if (lt === "myth_vs_reality") {
    const cards = items.map((it) => `<div class="myth-card"><strong>Myth: ${escHtml(it.label)}</strong><div class="myth-real"><strong>${escHtml(it.badge)}:</strong> ${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="myth-grid">${cards}</div></section>`;
  }
  if (lt === "timeline_roadmap") {
    const nodes = items.map((it) => `<div class="timeline-node"><span class="vs-badge">${escHtml(it.badge)}</span> <strong style="color:#fff;">${escHtml(it.label)}</strong><p style="margin:4px 0 0;font-size:14px;color:#cbd5e1;">${escHtml(it.detail)}</p></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="timeline-list">${nodes}</div></section>`;
  }
  if (lt === "mistake_autopsy") {
    const traps = items.map((it) => `<div class="trap-card"><span class="vs-badge">${escHtml(it.badge)}</span> <strong style="color:#fff;">${escHtml(it.label)}</strong><div style="font-size:14px;color:#cbd5e1;margin-top:6px;">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="trap-list">${traps}</div></section>`;
  }
  if (lt === "rule_of_thumb") {
    const notes = items.slice(0, 3).map((it) => `<div class="qa-item"><div class="qa-q">${escHtml(it.label)}</div><div class="qa-a">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="formula-box"><div class="formula-val">${escHtml(ld.highlightStat)}</div><div style="font-size:13px;color:#93c5fd;margin-top:6px;">${escHtml(ld.highlightLabel)}</div></div><div class="qa-list" style="margin-top:12px;">${notes}</div></section>`;
  }
  if (lt === "step_blueprint" || lt === "seasonal_calendar" || lt === "tool_stack") {
    const cells = items.slice(0, 4).map((it) => `<div class="qa-item"><span class="vs-badge">${escHtml(it.badge)}</span><div class="qa-q" style="margin-top:6px;">${escHtml(it.label)}</div><div class="qa-a">${escHtml(it.detail)}</div></div>`).join("");
    return `<section class="layout-module"><div class="layout-kicker">${label}</div><div class="step-grid-2x2">${cells}</div></section>`;
  }
  return "";
}

function postMatches(post, q) {
  if (!q) return true;
  if (
    post.title.toLowerCase().includes(q) ||
    post.excerpt.toLowerCase().includes(q) ||
    post.category.toLowerCase().includes(q) ||
    (post.takeaway || "").toLowerCase().includes(q) ||
    (post.tags || []).some((t) => t.toLowerCase().includes(q))
  ) {
    return true;
  }
  return (post.sections || []).some(
    (s) =>
      s.heading.toLowerCase().includes(q) ||
      s.body.toLowerCase().includes(q) ||
      (s.bullets || []).some((b) => b.toLowerCase().includes(q))
  );
}

function getFilteredPosts() {
  const q = searchQuery.trim().toLowerCase();
  return allPosts.filter((p) => {
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    return matchCat && postMatches(p, q);
  });
}

function renderList() {
  const filtered = getFilteredPosts();
  resultCount.textContent = `${filtered.length} drill brief${filtered.length === 1 ? "" : "s"}`;

  let gridPosts = filtered;
  if (currentPage === 1 && !searchQuery.trim() && filtered.length > 0) {
    const lead = filtered[0];
    const leadPhoto = lead.photoUrl || "";
    const leadVisual = leadPhoto
      ? `<img src="${leadPhoto}" alt="${lead.title}" referrerpolicy="no-referrer" />`
      : `<div style="background:#070a0f;min-height:200px;display:grid;place-items:center;">${buildCourtDiagramSvg(lead)}</div>`;
    gridPosts = filtered.slice(1);
    featuredSlot.innerHTML = `
      <a class="featured-card" href="posts/${lead.slug}.html">
        ${leadVisual}
        <div class="featured-content">
          <span class="featured-tag">Featured Brief &bull; ${lead.category} &bull; ${lead.date}</span>
          <h2>${lead.title}</h2>
          <p>${lead.excerpt}</p>
          <span class="card-link">Read drill breakdown (${lead.readTime}) &rarr;</span>
        </div>
      </a>
    `;
  } else {
    featuredSlot.innerHTML = "";
  }

  const totalPages = Math.max(1, Math.ceil(gridPosts.length / PAGE_SIZE));
  if (currentPage > totalPages) currentPage = 1;

  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = gridPosts.slice(start, start + PAGE_SIZE);

  if (!filtered.length) {
    postGrid.innerHTML = "<p>No matching training briefs found.</p>";
  } else {
    postGrid.innerHTML = pageItems
      .map((post, idx) => {
        const visual = renderCardVisual(post);
        const badge = LAYOUT_LABELS[post.layoutType] || "Brief";
        const themeCls = getThemeClass(post.category);
        return `
      <div class="card ${themeCls}" style="animation-delay:${idx * 20}ms">
        <a href="posts/${post.slug}.html" style="text-decoration:none;color:inherit;display:block;">${visual}</a>
        <div class="card-body">
          <div class="card-meta">
            <span class="card-cat">${post.category} &bull; ${badge}</span>
            <span>${post.date} &bull; ${post.readTime}</span>
          </div>
          <a href="posts/${post.slug}.html" style="text-decoration:none;color:inherit;"><h2>${post.title}</h2></a>
          <p>${post.excerpt}</p>
          ${renderTagPills(post.tags)}
          <a class="card-link" href="posts/${post.slug}.html" style="text-decoration:none;">Read drill breakdown &rarr;</a>
        </div>
      </div>
    `;
      })
      .join("");
    postGrid.querySelectorAll(".tag-pill").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        searchQuery = btn.dataset.tag || "";
        searchInput.value = searchQuery;
        currentPage = 1;
        renderList();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }
  let html = `<button class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>&larr; Prev</button>`;
  for (let i = 1; i <= totalPages; i++) {
    html += `<button class="page-btn ${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
  }
  html += `<button class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>Next &rarr;</button>`;
  pagination.innerHTML = html;
  pagination.querySelectorAll(".page-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = Number(btn.dataset.page);
      if (target < 1 || target > totalPages) return;
      currentPage = target;
      renderList();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderReader(slug) {
  const index = allPosts.findIndex((p) => p.slug === slug);
  if (index === -1) {
    window.location.hash = "#/";
    return;
  }
  const post = allPosts[index];
  const photo = post.photoUrl || "";
  const credit = post.photoCredit ? ` (${post.photoCredit})` : "";
  const cap1 = post.figureCaption || `${post.category} — On-court posture and contact reference.`;

  document.getElementById("readerMeta").innerHTML = `
    <span class="card-cat">${post.category}</span>
    <span>&bull;</span>
    <span>${post.date}</span>
    <span>&bull;</span>
    <span>${post.readTime}</span>
  `;
  document.getElementById("readerTitle").textContent = post.title;
  document.getElementById("readerExcerpt").textContent = post.excerpt;

  const photoFigure = photo
    ? `<figure class="visual-figure"><img src="${photo}" alt="${post.title} — on-court reference" referrerpolicy="no-referrer" /><figcaption>Figure 1: ${cap1}${credit}</figcaption></figure>`
    : "";

  const courtFigure = `
    <figure class="visual-figure">
      ${buildCourtDiagramSvg(post)}
      <figcaption>Figure 2: Court footwork vector and target zone schematic (${(post.courtTarget && post.courtTarget.zone) || "Court Zone"}).</figcaption>
    </figure>
  `;

  const secondCaption =
    post.visualType === "conditioning_intervals"
      ? "Figure 3: Court interval work-to-rest load profile."
      : post.visualType === "footwork_mechanics" || post.visualType === "tactical_framework"
      ? `Figure 3: ${post.title} — Execution sequence.`
      : "Figure 3: Shuttle trajectory and net clearance profile.";

  const secondaryFigure = `
    <figure class="visual-figure">
      ${buildSecondaryDiagramSvg(post)}
      <figcaption>${secondCaption}</figcaption>
    </figure>
  `;

  const sections = post.sections || [];
  const lt = post.layoutType || "field_dispatch";
  const layoutMod = renderLayoutModule(post);
  let bodyHtml = photoFigure;
  if (lt === "deep_dive_chart") bodyHtml += secondaryFigure;
  if (["big_stat_brief", "rule_of_thumb", "versus_table", "interactive_checklist", "cheat_sheet"].includes(lt)) {
    bodyHtml += layoutMod;
  }
  const proseClass = lt === "story_prose" ? "dropcap-prose" : "";
  bodyHtml += `<div class="${proseClass}">`;
  sections.forEach((sec, idx) => {
    const bullets = (sec.bullets || []).map((b) => `<li>${b}</li>`).join("");
    bodyHtml += `
      <h2>${sec.heading}</h2>
      <p>${sec.body}</p>
      ${bullets ? `<ul>${bullets}</ul>` : ""}
    `;
    if (idx === 0 && !["story_prose", "sharp_qa", "myth_vs_reality", "interactive_checklist"].includes(lt)) bodyHtml += courtFigure;
    if (idx === 0 && ["sharp_qa", "myth_vs_reality", "timeline_roadmap", "mistake_autopsy", "step_blueprint", "seasonal_calendar", "tool_stack", "cost_breakdown", "decision_tree", "pro_con_split", "quick_audit", "case_study"].includes(lt)) {
      bodyHtml += layoutMod;
    }
    if (idx === 1 && lt !== "deep_dive_chart" && lt !== "story_prose") bodyHtml += secondaryFigure;
  });
  bodyHtml += `</div>`;

  const tagsHtml = renderTagPills(post.tags);
  const takeaway = post.takeaway ? `<blockquote><strong>Coach's Cue:</strong> ${post.takeaway}</blockquote>` : "";
  const readerEl = document.getElementById("readerBody");
  readerEl.className = `reader-body ${getThemeClass(post.category)}`;
  readerEl.innerHTML = bodyHtml + takeaway + tagsHtml;
  document.getElementById("readerBody").querySelectorAll(".tag-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      searchQuery = btn.dataset.tag || "";
      searchInput.value = searchQuery;
      currentPage = 1;
      window.location.hash = "#/";
    });
  });

  const prev = allPosts[index - 1];
  const next = allPosts[index + 1];
  const nav = document.getElementById("readerNav");
  nav.innerHTML = `
    ${prev ? `<a href="#/post/${prev.slug}">&larr; ${prev.title}</a>` : `<span></span>`}
    ${next ? `<a href="#/post/${next.slug}">${next.title} &rarr;</a>` : `<span></span>`}
  `;

  listView.classList.add("hidden");
  readerView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (typeof gtag === "function") {
    gtag("event", "page_view", {
      page_title: post.title,
      page_location: window.location.href,
      page_path: "/post/" + post.slug
    });
  }
}

function handleRoute() {
  const hash = window.location.hash;
  if (hash.startsWith("#/post/")) {
    const slug = hash.replace("#/post/", "");
    renderReader(slug);
  } else if (hash.startsWith("#tag=")) {
    const tag = decodeURIComponent(hash.replace("#tag=", ""));
    searchQuery = tag.startsWith("#") ? tag : "#" + tag;
    searchInput.value = searchQuery;
    currentPage = 1;
    readerView.classList.add("hidden");
    listView.classList.remove("hidden");
    renderList();
  } else {
    readerView.classList.add("hidden");
    listView.classList.remove("hidden");
    renderList();
  }
}

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  currentPage = 1;
  if (window.location.hash.startsWith("#/post/")) {
    window.location.hash = "#/";
  } else {
    renderList();
  }
});

init();
