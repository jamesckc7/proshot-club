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
  const ct = post.courtTarget || { zone: "Target Zone", x: 145, y: 88, originX: 300, originY: 215 };
  const isBaseHub = ct.zone === "6-Point Base Hub";

  const vectors = isBaseHub
    ? `
      <line x1="300" y1="210" x2="155" y2="225" stroke="#3e6ae1" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="300" y1="210" x2="445" y2="225" stroke="#3e6ae1" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="300" y1="210" x2="135" y2="85" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5 3"/>
      <line x1="300" y1="210" x2="465" y2="85" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5 3"/>
    `
    : `
      <line x1="${ct.originX}" y1="${ct.originY}" x2="${ct.x}" y2="${ct.y}" stroke="#3e6ae1" stroke-width="2.5" stroke-dasharray="5 3"/>
      <circle cx="${ct.x}" cy="${ct.y}" r="14" fill="rgba(62,106,225,0.28)" stroke="#3e6ae1" stroke-width="2"/>
      <circle cx="${ct.x}" cy="${ct.y}" r="4" fill="#ffffff"/>
      <text x="${ct.x}" y="${ct.y - 20}" fill="#93c5fd" font-size="11" text-anchor="middle" font-family="sans-serif">${ct.zone}</text>
    `;

  return `
    <svg viewBox="0 0 600 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Court footwork and target zone schematic">
      <rect width="600" height="320" fill="#070a0f"/>
      <rect x="60" y="30" width="480" height="260" fill="#0b1119" stroke="#334155" stroke-width="2"/>
      <rect x="92" y="30" width="416" height="260" fill="none" stroke="#475569" stroke-width="1.5"/>
      <line x1="60" y1="160" x2="540" y2="160" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="6 4"/>
      <line x1="60" y1="115" x2="540" y2="115" stroke="#334155" stroke-width="1.2"/>
      <line x1="60" y1="205" x2="540" y2="205" stroke="#334155" stroke-width="1.2"/>
      <line x1="300" y1="30" x2="300" y2="115" stroke="#334155" stroke-width="1.2"/>
      <line x1="300" y1="205" x2="300" y2="290" stroke="#334155" stroke-width="1.2"/>
      <circle cx="${ct.originX}" cy="${ct.originY}" r="8" fill="#ffffff"/>
      <text x="${ct.originX}" y="${ct.originY + 24}" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="sans-serif">BASE / SPLIT STEP</text>
      ${vectors}
      <text x="72" y="50" fill="#64748b" font-size="10" font-family="monospace">COURT SPEC: 13.4M x 6.1M | TARGET: ${ct.zone.toUpperCase()}</text>
    </svg>
  `;
}

function buildSecondaryDiagramSvg(post) {
  const vt = post.visualType || "attack";
  if (vt === "conditioning") {
    return `
      <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Interval court load and recovery profile">
        <rect width="600" height="250" fill="#070a0f"/>
        <line x1="60" y1="205" x2="550" y2="205" stroke="#334155" stroke-width="2"/>
        <rect x="90" y="65" width="48" height="140" fill="#3e6ae1"/>
        <rect x="165" y="135" width="48" height="70" fill="#1e293b"/>
        <rect x="240" y="55" width="48" height="150" fill="#3e6ae1"/>
        <rect x="315" y="135" width="48" height="70" fill="#1e293b"/>
        <rect x="390" y="50" width="48" height="155" fill="#60a5fa"/>
        <rect x="465" y="140" width="48" height="65" fill="#1e293b"/>
        <text x="114" y="55" fill="#93c5fd" font-size="10" text-anchor="middle" font-family="monospace">WORK</text>
        <text x="189" y="125" fill="#94a3b8" font-size="10" text-anchor="middle" font-family="monospace">REST</text>
        <text x="264" y="45" fill="#93c5fd" font-size="10" text-anchor="middle" font-family="monospace">WORK</text>
        <text x="339" y="125" fill="#94a3b8" font-size="10" text-anchor="middle" font-family="monospace">REST</text>
        <text x="414" y="40" fill="#ffffff" font-size="10" text-anchor="middle" font-family="monospace">PEAK</text>
        <text x="305" y="230" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="monospace">ALACTIC WORK-TO-REST INTERVALS | 1:2 TO 1:3 RATIO</text>
      </svg>
    `;
  }

  let pathD = "M 70 105 Q 300 35 520 205";
  let label = "ATTACKING STEEPNESS PROFILE";
  if (vt === "defense") {
    pathD = "M 110 205 Q 310 20 535 72";
    label = "DEFENSIVE LIFT & RESET ARC";
  } else if (vt === "net") {
    pathD = "M 210 175 Q 300 105 385 185";
    label = "TIGHT TUMBLING NET CLEARANCE";
  } else if (vt === "footwork") {
    pathD = "M 95 190 Q 300 115 495 155";
    label = "SPLIT-STEP TO CONTACT WINDOW";
  }

  return `
    <svg viewBox="0 0 600 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Shuttle trajectory and net clearance profile">
      <rect width="600" height="250" fill="#070a0f"/>
      <line x1="40" y1="215" x2="560" y2="215" stroke="#334155" stroke-width="2"/>
      <line x1="300" y1="120" x2="300" y2="215" stroke="#ffffff" stroke-width="3"/>
      <rect x="295" y="120" width="10" height="8" fill="#ffffff"/>
      <path d="${pathD}" fill="none" stroke="#3e6ae1" stroke-width="3"/>
      <circle cx="300" cy="120" r="4" fill="#60a5fa"/>
      <text x="300" y="238" fill="#9ca3af" font-size="11" text-anchor="middle" font-family="monospace">NET HEIGHT: 1.524M CENTER | ${label}</text>
    </svg>
  `;
}

async function init() {
  try {
    const res = await fetch("data/posts.json?v=20261228v9");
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

function postMatches(post, q) {
  if (!q) return true;
  if (
    post.title.toLowerCase().includes(q) ||
    post.excerpt.toLowerCase().includes(q) ||
    post.category.toLowerCase().includes(q) ||
    (post.takeaway || "").toLowerCase().includes(q)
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
    const leadPhoto = lead.photoUrl || CATEGORY_PHOTOS[lead.category] || "assets/hero-court.jpg";
    gridPosts = filtered.slice(1);
    featuredSlot.innerHTML = `
      <a class="featured-card" href="#/post/${lead.slug}">
        <img src="${leadPhoto}" alt="${lead.title}" referrerpolicy="no-referrer" />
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
        const photo = post.photoUrl || CATEGORY_PHOTOS[post.category] || "assets/hero-court.jpg";
        const visual =
          post.cardVisual === "svg"
            ? `<div class="card-thumb" style="background:#070a0f;overflow:hidden;">${buildCourtDiagramSvg(post)}</div>`
            : `<img src="${photo}" alt="${post.title}" class="card-thumb" loading="lazy" referrerpolicy="no-referrer" />`;
        return `
      <a class="card" href="#/post/${post.slug}" style="animation-delay:${idx * 20}ms">
        ${visual}
        <div class="card-body">
          <div class="card-meta">
            <span class="card-cat">${post.category}</span>
            <span>${post.date} &bull; ${post.readTime}</span>
          </div>
          <h2>${post.title}</h2>
          <p>${post.excerpt}</p>
          <span class="card-link">Read drill breakdown &rarr;</span>
        </div>
      </a>
    `;
      })
      .join("");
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
  const photo = post.photoUrl || CATEGORY_PHOTOS[post.category] || "assets/hero-court.jpg";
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

  const photoFigure = `
    <figure class="visual-figure">
      <img src="${photo}" alt="${post.title} — on-court reference" referrerpolicy="no-referrer" />
      <figcaption>Figure 1: ${cap1}${credit}</figcaption>
    </figure>
  `;

  const courtFigure = `
    <figure class="visual-figure">
      ${buildCourtDiagramSvg(post)}
      <figcaption>Figure 2: Court footwork vector and target zone schematic (${(post.courtTarget && post.courtTarget.zone) || "Court Zone"}).</figcaption>
    </figure>
  `;

  const secondCaption =
    post.visualType === "conditioning"
      ? "Figure 3: Alactic work-to-rest interval load profile."
      : "Figure 3: Shuttle trajectory and net clearance profile.";

  const secondaryFigure = `
    <figure class="visual-figure">
      ${buildSecondaryDiagramSvg(post)}
      <figcaption>${secondCaption}</figcaption>
    </figure>
  `;

  const sections = post.sections || [];
  let bodyHtml = photoFigure;
  sections.forEach((sec, idx) => {
    const bullets = (sec.bullets || []).map((b) => `<li>${b}</li>`).join("");
    bodyHtml += `
      <h2>${sec.heading}</h2>
      <p>${sec.body}</p>
      ${bullets ? `<ul>${bullets}</ul>` : ""}
    `;
    if (idx === 0) bodyHtml += courtFigure;
    if (idx === 1) bodyHtml += secondaryFigure;
  });
  if (sections.length < 2) bodyHtml += secondaryFigure;

  const takeaway = post.takeaway ? `<blockquote><strong>Coach's Cue:</strong> ${post.takeaway}</blockquote>` : "";
  document.getElementById("readerBody").innerHTML = bodyHtml + takeaway;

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
