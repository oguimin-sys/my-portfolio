/* ============================================================
   main.js (v2) — 퍼블릭 랜딩페이지 렌더링 + 인터랙션
   ============================================================ */

let SITE = null;

document.addEventListener("DOMContentLoaded", async () => {
  SITE = await loadData();
  applyMeta();
  renderCustomSections();
  reorderSections();
  renderHero();
  renderHeader();
  renderSectionHeading("eventPopup", "ep-head");
  renderSectionHeading("horizontalBanner", "hb-head");
  renderSectionHeading("verticalBanner", "vb-head");
  renderSectionHeading("detailPage", "dp-head");
  renderSectionHeading("landingPage", "lp-head");
  renderSectionHeading("illustrator", "il-head");
  renderSectionHeading("skills", "sk-head");
  applySectionVisibility();
  applyAllBackgrounds();
  renderEventPopup();
  renderHorizontalBanner();
  renderVerticalBanner();
  renderDetailPage();
  renderLandingPage();
  renderIllustrator();
  renderSkills();
  renderFooter();
  bindModal();
  bindScrollHeader();
  runLoading();
});

/* ---------------- 커스텀(추가) 섹션 ---------------- */
function renderCustomSections() {
  const container = document.getElementById("sections-container");
  if (!container) return;
  (SITE.customSections || []).forEach((cs) => {
    let el = document.getElementById(`section-${cs.id}`);
    if (!el) {
      el = document.createElement("section");
      el.id = `section-${cs.id}`;
      container.appendChild(el);
    }
    el.className = "section custom-section";
    el.style.display = cs.enabled === false ? "none" : "";

    if (cs.mode === "thumbnails") {
      el.innerHTML = `
        <div class="container custom-section-inner">
          <h2 class="custom-section-title" style="font-size:${cs.titleFontSize || 32}px;color:${cs.titleColor || "#f3f1ea"}">${escapeHtml(cs.title || "")}</h2>
          ${cs.content ? `<p class="custom-section-content" style="font-size:${cs.contentFontSize || 15}px;color:${cs.contentColor || "#9a9ba3"}">${escapeHtml(cs.content)}</p>` : ""}
          <div class="custom-thumb-grid">
            ${(cs.thumbnails || [])
              .map((t) => {
                const inner = `
                  <div class="custom-thumb-img"><img src="${t.image}" alt="${escapeHtml(t.title || "")}" loading="lazy"></div>
                  <figcaption>
                    <span class="custom-thumb-title">${escapeHtml(t.title || "")}</span>
                    ${t.content ? `<span class="custom-thumb-desc">${escapeHtml(t.content)}</span>` : ""}
                  </figcaption>`;
                if (t.linkType === "url" && t.url) {
                  return `<a class="custom-thumb-item" href="${t.url}" target="_blank" rel="noopener">${inner}</a>`;
                }
                return `<figure class="custom-thumb-item" data-modal-src="${t.image}" data-modal-title="${escapeHtml(t.title || "")}" data-modal-w="1100" data-modal-h="720">${inner}</figure>`;
              })
              .join("")}
          </div>
        </div>`;
      applyBackground(el, cs.background);
      bindModalTriggers(el);
      return;
    }

    // 기본: 하나의 큰 이미지(가로 1400px, 가운데 정렬) + 클릭 시 아래로 펼쳐지는 설명
    el.innerHTML = `
      <div class="container custom-section-inner">
        <h2 class="custom-section-title" style="font-size:${cs.titleFontSize || 32}px;color:${cs.titleColor || "#f3f1ea"}">${escapeHtml(cs.title || "")}</h2>
        ${
          cs.image
            ? `<div class="custom-section-image custom-trigger"><img src="${cs.image}" alt="${escapeHtml(cs.title || "")}" loading="lazy"></div>`
            : ""
        }
        ${cs.content ? `<button type="button" class="custom-more-btn custom-trigger">자세히 보기</button>` : ""}
        <div class="custom-expand" id="custom-expand-${cs.id}">
          <div class="custom-expand-inner">
            <button type="button" class="custom-expand-close" aria-label="닫기">&times;</button>
            <p class="custom-expand-text" style="font-size:${cs.contentFontSize || 15}px;color:${cs.contentColor || "#9a9ba3"}">${escapeHtml(cs.content || "")}</p>
          </div>
        </div>
      </div>`;
    applyBackground(el, cs.background);
    const expandPanel = el.querySelector(".custom-expand");
    el.querySelectorAll(".custom-trigger").forEach((t) => t.addEventListener("click", () => expandPanel.classList.toggle("is-open")));
    const closeBtn = el.querySelector(".custom-expand-close");
    if (closeBtn) closeBtn.addEventListener("click", () => expandPanel.classList.remove("is-open"));
  });
}

/* ---------------- 히어로 ---------------- */
function renderHero() {
  const h = SITE.hero;
  const section = document.getElementById("hero");
  section.style.minHeight = h.height + "vh";

  const kicker = document.getElementById("hero-kicker");
  kicker.textContent = h.kicker.text;
  kicker.style.color = h.kicker.color;
  kicker.style.fontSize = heroFs(h.kicker.fontSize, 10);
  kicker.style.left = heroOff(h.kicker.offsetX);
  kicker.style.top = heroOff(h.kicker.offsetY);

  const titleEl = document.getElementById("hero-title");
  titleEl.innerHTML = escapeHtml(h.title.text).replace(/\n/g, "<br>");
  titleEl.style.color = h.title.color;
  titleEl.style.setProperty("--hero-title-size", h.title.fontSize + "px");
  titleEl.style.fontSize = heroFs(h.title.fontSize, 28);
  titleEl.style.left = heroOff(h.title.offsetX);
  titleEl.style.top = heroOff(h.title.offsetY);
  titleEl.classList.remove("hero-anim-fade", "hero-anim-slide-left", "hero-anim-slide-right");
  void titleEl.offsetWidth; // 리플로우로 애니메이션 재시작
  titleEl.classList.add(`hero-anim-${h.animation || "fade"}`);

  const subEl = document.getElementById("hero-sub");
  subEl.textContent = h.sub.text;
  subEl.style.color = h.sub.color;
  subEl.style.fontSize = heroFs(h.sub.fontSize, 14);
  subEl.style.left = heroOff(h.sub.offsetX);
  subEl.style.top = heroOff(h.sub.offsetY);

  const tg = h.tags;
  const tagsEl = document.getElementById("hero-tags");
  if (tagsEl) {
    tagsEl.innerHTML = (tg && tg.items ? tg.items : [])
      .map(
        (t) => `<span class="hero-tag" style="--tag-hover-bg:${tg.hoverBgColor};--tag-hover-text:${tg.hoverTextColor};border-radius:${tg.cornerRadius}px;font-size:${tg.fontSize}px;color:${tg.textColor};background:${tg.bgColor}">${escapeHtml(t.text)}</span>`
      )
      .join("");
  }

  const ts = h.toolsStyle;
  const shapeRadius = ts.shape === "circle" ? "50%" : ts.shape === "rounded" ? "10px" : "3px";
  // "사각형"과 "원형"은 정사각형/정원이 되도록 텍스트 뱃지도 고정 크기를 사용
  const forceSquare = ts.shape !== "rounded" ? `;width:${ts.imageSize}px;height:${ts.imageSize}px;padding:0` : "";
  const fillRgba = hexToRgba(ts.fillColor, ts.fillAlpha == null ? 1 : ts.fillAlpha);
  const toolsEl = document.getElementById("hero-tools");
  toolsEl.innerHTML = (h.tools || [])
    .map((t) => {
      const commonStyle = `--icon-color:${t.color};border-width:${ts.borderWidth}px;border-style:solid;border-color:${ts.borderColor};background:${fillRgba};border-radius:${shapeRadius}`;
      if (t.type === "image" && t.image) {
        return `<span class="hero-tools-badge hero-tool-img" style="${commonStyle};width:${ts.imageSize}px;height:${ts.imageSize}px">
          <img src="${t.image}" alt="${escapeHtml(t.short || "")}">
        </span>`;
      }
      return `<span class="hero-tools-badge hero-tool-text" style="${commonStyle};font-size:${ts.fontSize}px${forceSquare}">${escapeHtml(t.short)}</span>`;
    })
    .join("");

  renderHeroLayers(h);
}

/* 히어로 글자 크기: 기준 화면폭 1200px 이상에서는 지정한 px 그대로, 좁아지면 비율로 줄어듭니다. */
function heroFs(size, floor) {
  size = Number(size) || 16;
  return `clamp(${Math.min(size, floor)}px, ${(size / 12).toFixed(2)}vw, ${size}px)`;
}
/* 히어로 글자 상하좌우 이동량(px) → 화면이 좁으면 비율로 줄어듭니다. */
function heroOff(v) {
  v = Number(v) || 0;
  if (v === 0) return "0px";
  return v > 0 ? `min(${v}px, ${(v / 12).toFixed(2)}vw)` : `max(${v}px, ${(v / 12).toFixed(2)}vw)`;
}
/* 히어로 추가 레이어 (자유 텍스트 / PNG 이미지) */
function renderHeroLayers(h) {
  const section = document.getElementById("hero");
  let box = document.getElementById("hero-layers");
  if (!box) {
    box = document.createElement("div");
    box.id = "hero-layers";
    box.className = "hero-layers";
    section.insertBefore(box, section.firstChild);
  }
  box.innerHTML = (h.layers || [])
    .filter((l) => l && l.visible !== false)
    .map((l) => {
      const base = `left:${Number(l.x ?? 50)}%;top:${Number(l.y ?? 50)}%;transform:translate(-50%,-50%) rotate(${Number(l.rotate) || 0}deg);opacity:${(l.opacity ?? 100) / 100};z-index:${l.front === false ? 0 : 3}`;
      if (l.type === "image") {
        if (!l.image) return "";
        const w = Number(l.width) || 300;
        return `<div class="hero-layer" style="${base}"><img src="${l.image}" alt="" style="width:min(${w}px, ${(w / 12).toFixed(2)}vw)"></div>`;
      }
      const fs = Number(l.fontSize) || 48;
      const style = `${base};color:${l.color || "#ffffff"};font-size:${heroFs(fs, 12)};font-weight:${l.weight || 700};letter-spacing:${(Number(l.letterSpacing) || 0) / 100}em;line-height:1.1;white-space:pre;text-align:center;font-family:var(--font-display)`;
      return `<div class="hero-layer" style="${style}">${escapeHtml(l.text || "")}</div>`;
    })
    .join("");
}
function hexToRgba(hex, alpha) {
  if (!hex) return "transparent";
  const h = hex.replace("#", "");
  if (h.length !== 6) return hex;
  const r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ---------------- 섹션/히어로/푸터 배경 (단일/다중 이미지 + 슬라이딩) ---------------- */
function applyAllBackgrounds() {
  applyBackground(document.getElementById("hero"), SITE.hero.background);
  Object.entries(SECTION_ID_MAP).forEach(([key, elId]) => {
    applyBackground(document.getElementById(elId), SITE[key].background);
  });
  applyBackground(document.getElementById("site-footer"), SITE.footer.background);
}
const bgSlideTimers = new WeakMap();
function applyBackground(el, bg) {
  if (!el || !bg) return;
  let layer = el.querySelector(":scope > .section-bg-layer");
  // 이전에 실행 중이던 슬라이드쇼 타이머가 있으면 정지
  if (bgSlideTimers.has(el)) {
    clearInterval(bgSlideTimers.get(el));
    bgSlideTimers.delete(el);
  }
  if (bg.type === "color" && bg.color) {
    if (layer) layer.remove();
    el.style.backgroundColor = bg.color;
    return;
  }
  el.style.backgroundColor = "";
  const images = bg.images && bg.images.length ? bg.images : bg.image ? [bg.image] : [];
  if (bg.type === "image" && images.length) {
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "section-bg-layer";
      el.insertBefore(layer, el.firstChild);
    }
    layer.style.backgroundImage = "";
    if (bg.slide && images.length > 1) {
      // 여러 장일 때: 일정 시간 유지 후 빠르게 페이드 전환되는 슬라이드쇼
      layer.innerHTML = images
        .map((src, i) => `<div class="section-bg-slide" style="background-image:url(${src});opacity:${i === 0 ? 1 : 0}"></div>`)
        .join("");
      const slides = layer.querySelectorAll(".section-bg-slide");
      const holdMs = Math.max(1500, (bg.slideSpeed || 4) * 1000);
      let idx = 0;
      const timer = setInterval(() => {
        slides[idx].style.opacity = 0;
        idx = (idx + 1) % slides.length;
        slides[idx].style.opacity = 1;
      }, holdMs);
      bgSlideTimers.set(el, timer);
    } else {
      layer.innerHTML = `<div class="section-bg-slide" style="background-image:url(${images[0]});opacity:1"></div>`;
    }
  } else if (layer) {
    layer.remove();
  }
}

/* ---------------- 섹션 순서 ---------------- */
const SECTION_ID_MAP = {
  eventPopup: "event-popup",
  horizontalBanner: "horizontal-banner",
  verticalBanner: "vertical-banner",
  detailPage: "detail-page",
  landingPage: "landing-page",
  illustrator: "illustrator",
  skills: "skills",
};
function reorderSections() {
  const container = document.getElementById("sections-container");
  if (!container) return;
  const order = SITE.sectionOrder && SITE.sectionOrder.length ? SITE.sectionOrder : Object.keys(SECTION_ID_MAP);
  order.forEach((key) => {
    const domId = SECTION_ID_MAP[key] || `section-${key}`;
    const el = document.getElementById(domId);
    if (el) container.appendChild(el);
  });
}

/* ---------------- 섹션 표시/숨김 ---------------- */
function applySectionVisibility() {
  Object.entries(SECTION_ID_MAP).forEach(([key, elId]) => {
    const el = document.getElementById(elId);
    if (!el) return;
    el.style.display = SITE[key].enabled ? "" : "none";
  });
  document.getElementById("site-footer").style.display = SITE.footer.enabled ? "" : "none";
}

/* ---------------- meta / favicon / loading ---------------- */
function applyMeta() {
  document.title = SITE.meta.title || "GRAPHIC DESIGN PORTFOLIO";
  if (SITE.meta.favicon) {
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = SITE.meta.favicon;
  }
  // 외부 애널리틱스(구글 애널리틱스) 연동 - 관리자 대시보드에서 측정 ID 등록 시 삽입
  if (SITE.meta.analyticsId) {
    const gaId = SITE.meta.analyticsId.trim();
    const s1 = document.createElement("script");
    s1.async = true;
    s1.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(s1);
    const s2 = document.createElement("script");
    s2.textContent = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`;
    document.head.appendChild(s2);
  }
  // 이 브라우저에 남는 로컬 방문 기록 (자세한 내용은 관리자 대시보드 참고)
  recordVisit();
}

function runLoading() {
  const el = document.getElementById("loading-screen");
  if (!el) return;
  if (!SITE.meta.loading.enabled) { el.remove(); return; }

  el.classList.toggle("loading-bg-white", SITE.meta.loading.bgColor === "white");
  el.classList.toggle("loading-bg-black", SITE.meta.loading.bgColor !== "white");

  if (SITE.meta.loading.mode === "image" && SITE.meta.loading.image) {
    el.innerHTML = `<img class="loading-image" src="${SITE.meta.loading.image}" alt="loading">`;
  } else {
    el.innerHTML = `<div class="loading-mark"></div><p class="loading-text">${escapeHtml(SITE.meta.loading.text || "LOADING")}</p>`;
  }
  const duration = Math.max(300, SITE.meta.loading.duration || 1200);
  window.addEventListener("load", () => {
    setTimeout(() => {
      el.classList.add("is-hidden");
      setTimeout(() => el.remove(), 600);
    }, duration);
  });
}

/* ---------------- 헤더 ---------------- */
function renderHeader() {
  const logo = SITE.header.logo;
  const logoEl = document.getElementById("site-logo");
  if (logo.type === "image" && logo.image) {
    logoEl.innerHTML = `<img src="${logo.image}" alt="logo" style="height:${logo.imageHeight}px;width:auto;display:block">`;
  } else {
    logoEl.innerHTML = `
      <span id="logo-text" style="font-size:${logo.fontSize}px;color:${logo.color}">${escapeHtml(logo.text)}</span>
      <span id="logo-sub">${escapeHtml(logo.sub)}</span>`;
  }

  const nav = document.getElementById("main-nav");
  const ms = SITE.header.menuStyle;
  nav.innerHTML = SITE.header.menu
    .map((m) => `<a href="#${m.target}" class="nav-link" style="font-size:${ms.fontSize}px;color:${ms.color}">${escapeHtml(m.label)}</a>`)
    .join("");
  const styleTag = document.getElementById("dynamic-style") || (() => {
    const s = document.createElement("style"); s.id = "dynamic-style"; document.head.appendChild(s); return s;
  })();
  styleTag.textContent = `.nav-link:hover{color:${ms.hoverColor} !important;}`;
}

function bindScrollHeader() {
  const header = document.getElementById("site-header");
  window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 40));
  document.querySelectorAll(".nav-link").forEach((l) =>
    l.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(l.getAttribute("href"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      document.body.classList.remove("nav-open");
      header.classList.remove("force-solid");
    })
  );
  const burger = document.getElementById("nav-burger");
  if (burger) burger.addEventListener("click", () => {
    document.body.classList.toggle("nav-open");
    header.classList.toggle("force-solid", document.body.classList.contains("nav-open"));
  });
}

/* ---------------- 공용: 섹션 제목(텍스트/이미지) ---------------- */
function renderSectionHeading(sectionKey, wrapId) {
  const h = SITE[sectionKey].heading;
  const wrap = document.getElementById(wrapId);
  if (!wrap) return;
  if (h.type === "image" && h.image) {
    wrap.innerHTML = `<img class="section-heading-img" src="${h.image}" alt="${escapeHtml(h.text || "")}">
      ${h.desc ? `<p class="section-desc">${escapeHtml(h.desc)}</p>` : ""}`;
  } else {
    wrap.innerHTML = `
      <p class="section-num">${escapeHtml(h.number || "")}</p>
      <h2 class="section-title">${escapeHtml(h.text || "")}</h2>
      ${h.desc ? `<p class="section-desc">${escapeHtml(h.desc)}</p>` : ""}`;
  }
}

/* ---------------- EVENT / POPUP ---------------- */
function renderEventPopup() {
  const cfg = SITE.eventPopup;
  const tabWrap = document.getElementById("ep-tabs");
  const grid = document.getElementById("ep-grid");
  grid.style.setProperty("--thumb-size", cfg.layout.thumbSize + "px");
  grid.style.setProperty("--thumb-gap", cfg.layout.thumbGap + "px");
  grid.style.setProperty("--title-size", cfg.layout.titleFontSize + "px");
  grid.style.setProperty("--desc-size", cfg.layout.descFontSize + "px");
  grid.style.setProperty("--title-color", cfg.layout.titleColor || "#f3f1ea");
  grid.style.setProperty("--desc-color", cfg.layout.descColor || "#9a9ba3");
  if (cfg.layout.columns && cfg.layout.columns > 0) {
    grid.style.gridTemplateColumns = `repeat(${cfg.layout.columns}, 1fr)`;
  } else {
    grid.style.gridTemplateColumns = `repeat(auto-fill, minmax(${cfg.layout.thumbSize}px, 1fr))`;
  }

  const ts = cfg.tabStyle;
  tabWrap.innerHTML = cfg.categories
    .map((c, i) => `<button class="tab-btn ${i === 0 ? "is-active" : ""}" data-cat="${c}"
        style="font-size:${ts.fontSize}px;padding:${ts.paddingY}px 18px;border-radius:${ts.radius}px;color:${ts.color}">${c}</button>`)
    .join("");
  applyTabActiveStyle(tabWrap, ts);

  function draw(filter) {
    const items = filter === "ALL" ? cfg.items : cfg.items.filter((i) => i.category === filter);
    grid.innerHTML = items
      .map(
        (it) => `
      <figure class="ep-item" data-modal-src="${it.modalImage || it.image}" data-modal-title="${escapeHtml(it.title)}"
              data-modal-w="${cfg.modal.width}" data-modal-h="${cfg.modal.height}">
        <div class="ep-thumb"><img src="${it.image}" alt="${escapeHtml(it.title)}" loading="lazy"></div>
        <figcaption>
          <span class="ep-title">${escapeHtml(it.title)}</span>
          ${it.description ? `<span class="ep-desc">${escapeHtml(it.description)}</span>` : ""}
        </figcaption>
      </figure>`
      )
      .join("");
    bindModalTriggers(grid);
  }
  draw("ALL");

  tabWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-btn");
    if (!btn) return;
    tabWrap.querySelectorAll(".tab-btn").forEach((b) => { b.classList.remove("is-active"); b.style.background = "transparent"; b.style.color = ts.color; b.style.borderColor = "var(--c-line)"; });
    btn.classList.add("is-active");
    applyTabActiveStyle(tabWrap, ts);
    draw(btn.dataset.cat);
  });
}
function applyTabActiveStyle(tabWrap, ts) {
  const active = tabWrap.querySelector(".tab-btn.is-active");
  if (active) { active.style.background = ts.activeColor; active.style.borderColor = ts.activeColor; active.style.color = "#fff"; }
}

/* ---------------- HORIZONTAL BANNER ---------------- */
function renderHorizontalBanner() {
  const cfg = SITE.horizontalBanner;
  const top = document.getElementById("hb-top");
  const bottom = document.getElementById("hb-bottom");
  const row3 = document.getElementById("hb-row3");
  const thumbH = Math.round((cfg.layout.thumbWidth * 600) / 1920);
  [top, bottom, row3].forEach((el) => {
    if (!el) return;
    el.style.setProperty("--thumb-w", cfg.layout.thumbWidth + "px");
    el.style.setProperty("--thumb-h", thumbH + "px");
    el.style.setProperty("--thumb-gap", cfg.layout.gap + "px");
    el.style.setProperty("--marquee-duration", cfg.layout.speed + "s");
  });

  const build = (list) =>
    [...list, ...list]
      .map(
        (it) => `
      <div class="hb-item" data-modal-src="${it.modalImage || it.image}" data-modal-title="${escapeHtml(it.title)}"
           data-modal-w="${cfg.modal.width}" data-modal-h="${cfg.modal.height}">
        <img src="${it.image}" alt="${escapeHtml(it.title)}" loading="lazy">
      </div>`
      )
      .join("");

  top.querySelector(".marquee-track").innerHTML = build(cfg.topRow);
  bindModalTriggers(top);
  top.style.display = "";

  bottom.style.display = cfg.bottomRowEnabled ? "" : "none";
  if (cfg.bottomRowEnabled) {
    bottom.querySelector(".marquee-track").innerHTML = build(cfg.bottomRow);
    bindModalTriggers(bottom);
  }

  if (row3) {
    row3.style.display = cfg.row3Enabled ? "" : "none";
    if (cfg.row3Enabled) {
      row3.querySelector(".marquee-track").innerHTML = build(cfg.row3);
      bindModalTriggers(row3);
    }
  }
}

/* ---------------- VERTICAL MOBILE BANNER ---------------- */
function renderVerticalBanner() {
  const cfg = SITE.verticalBanner;
  const grid = document.getElementById("vb-grid");
  grid.style.setProperty("--thumb-size", cfg.layout.thumbSize + "px");
  grid.style.setProperty("--thumb-gap", cfg.layout.gap + "px");
  grid.style.gridTemplateColumns = `repeat(${cfg.layout.columns}, 1fr)`;
  grid.innerHTML = cfg.items
    .map(
      (it) => `
    <div class="vb-item" data-modal-src="${it.modalImage || it.image}" data-modal-title="${escapeHtml(it.title)}"
         data-modal-w="${cfg.modal.width}" data-modal-h="${cfg.modal.height}">
      <img src="${it.image}" alt="${escapeHtml(it.title)}" loading="lazy">
    </div>`
    )
    .join("");
  bindModalTriggers(grid);
}

/* ---------------- DETAIL PAGE (auto carousel) ---------------- */
function renderDetailPage() {
  const cfg = SITE.detailPage;
  const st = cfg.style || {};
  const track = document.getElementById("dp-track");
  track.style.setProperty("--thumb-size", cfg.layout.thumbSize + "px");
  track.style.setProperty("--thumb-gap", cfg.layout.gap + "px");
  const list = [...cfg.items, ...cfg.items, ...cfg.items];
  track.innerHTML = list
    .map(
      (it, idx) => `
    <div class="dp-item" data-id="${it.id}" data-idx="${idx}">
      <div class="dp-thumb"><img src="${it.image}" alt="${escapeHtml(it.title)}" loading="lazy"></div>
      <div class="dp-caption">
        <div class="dp-caption-title-row">
          <h4 class="dp-caption-title" style="font-size:${st.titleFontSize || 15}px;color:${st.titleColor || "#f3f1ea"}">${escapeHtml(it.title)}</h4>
          <div class="dp-caption-programs">${(it.programs || []).map((p) => programIconHtml(p)).join("")}</div>
        </div>
        <p class="dp-caption-desc" style="font-size:${st.descFontSize || 12.5}px;color:${st.descColor || "#9a9ba3"}">${escapeHtml(it.description || "")}</p>
      </div>
    </div>`
    )
    .join("");

  const detailPanel = document.getElementById("dp-detail");
  const closeBtn = detailPanel.querySelector(".dp-close");

  track.addEventListener("click", (e) => {
    const item = e.target.closest(".dp-item");
    if (!item) return;
    const data = cfg.items.find((i) => i.id === item.dataset.id);
    if (!data) return;
    stopDetailAuto();
    detailPanel.querySelector(".dp-detail-img").src = data.detailImage || data.image;
    detailPanel.querySelector(".dp-detail-img").style.width = cfg.detail.imageWidth + "px";
    detailPanel.querySelector(".dp-detail-title").textContent = data.title;
    detailPanel.querySelector(".dp-detail-desc").textContent = data.description;
    detailPanel.querySelector(".dp-detail-icons").innerHTML = (data.programs || [])
      .map((p) => programIconHtml(p))
      .join("");
    detailPanel.classList.add("is-open");
  });

  closeBtn.addEventListener("click", () => {
    detailPanel.classList.remove("is-open");
    startDetailAuto();
  });

  initDetailCarousel(track, cfg.layout.speed);
}

let dpAnimId = null, dpPos = 0, dpPaused = false;
function initDetailCarousel(track, speed = 0.6) {
  const wrap = track.parentElement;
  const step = () => {
    if (!dpPaused) {
      dpPos -= speed;
      const resetPoint = -(track.scrollWidth / 3);
      if (dpPos < resetPoint) dpPos = 0;
      track.style.transform = `translateX(${dpPos}px)`;
      scaleCenterItem(track, wrap);
    }
    dpAnimId = requestAnimationFrame(step);
  };
  dpAnimId = requestAnimationFrame(step);
  wrap.addEventListener("mouseenter", () => (dpPaused = true));
  wrap.addEventListener("mouseleave", () => (dpPaused = false));
}
function stopDetailAuto() { dpPaused = true; }
function startDetailAuto() { dpPaused = false; }
function scaleCenterItem(track, wrap) {
  const wrapRect = wrap.getBoundingClientRect();
  const center = wrapRect.left + wrapRect.width / 2;
  track.querySelectorAll(".dp-item").forEach((el) => {
    const r = el.getBoundingClientRect();
    const itemCenter = r.left + r.width / 2;
    const dist = Math.abs(center - itemCenter);
    const scale = Math.max(0.78, 1.18 - dist / 900);
    el.style.transform = `scale(${scale.toFixed(3)})`;
    el.style.zIndex = Math.round(scale * 100);
    el.style.opacity = Math.max(0.55, 1.05 - dist / 1400).toFixed(2);
  });
}

/* ---------------- LANDING PAGE (1줄 = 1작업, 좌:이미지 / 우:텍스트) ---------------- */
function renderLandingPage() {
  const cfg = SITE.landingPage;
  const st = cfg.style;
  const grid = document.getElementById("lp-grid");
  grid.style.setProperty("--row-gap", cfg.layout.rowGap + "px");
  grid.style.setProperty("--item-gap", cfg.layout.itemGap + "px");
  grid.style.setProperty("--image-ratio", cfg.layout.imageRatio + "%");
  grid.innerHTML = cfg.items
    .map(
      (it, idx) => `
    <div class="lp-row" data-idx="${idx}">
      <div class="lp-thumb"><img src="${it.image}" alt="${escapeHtml(it.title)}" loading="lazy"></div>
      <div class="lp-info">
        <span class="lp-index">LANDING ${idx + 1}</span>
        <h3 style="font-size:${st.titleFontSize}px;color:${st.titleColor}">${escapeHtml(it.title)}</h3>
        <p style="font-size:${st.descFontSize}px;color:${st.descColor}">${escapeHtml(it.description || "")}</p>
        <div class="lp-programs">${(it.programs || []).map((p) => programIconHtml(p)).join("")}</div>
        <div class="lp-actions">
          ${renderLinkButton(it.button1, st, idx, 0)}
          ${renderLinkButton(it.button2, st, idx, 1)}
        </div>
      </div>
      <div class="lp-expand" id="lp-expand-${idx}">
        <div class="lp-expand-inner">
          <button type="button" class="lp-expand-close" aria-label="닫기">&times;</button>
          <div class="lp-expand-body"></div>
        </div>
      </div>
    </div>`
    )
    .join("");

  grid.querySelectorAll("[data-expand-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [idx, bi] = btn.dataset.expandTrigger.split("-").map(Number);
      const item = cfg.items[idx];
      const linkBtn = bi === 0 ? item.button1 : item.button2;
      openLandingExpand(idx, linkBtn);
    });
  });
  grid.querySelectorAll(".lp-expand-close").forEach((b) =>
    b.addEventListener("click", (e) => e.target.closest(".lp-expand").classList.remove("is-open"))
  );
}
function openLandingExpand(idx, btn) {
  const panel = document.getElementById(`lp-expand-${idx}`);
  if (!panel) return;
  const body = panel.querySelector(".lp-expand-body");
  if (btn && btn.expandMediaType === "pdf" && btn.value) {
    body.innerHTML = `<iframe class="lp-expand-pdf" src="${btn.value}" title="PDF 미리보기"></iframe>`;
  } else if (btn && btn.value) {
    body.innerHTML = `<img class="lp-expand-img" src="${btn.value}" alt="">`;
  } else {
    body.innerHTML = `<p style="color:var(--c-ink-dim);margin:0">표시할 내용이 없습니다.</p>`;
  }
  panel.classList.add("is-open");
}
function renderLinkButton(btn, st, idx, bi) {
  if (!btn || !btn.label) return "";
  const style = `font-size:${st.btnFontSize}px;background:${st.btnColor};color:${st.btnTextColor}`;
  if (btn.type === "expand") {
    return `<button type="button" class="lp-btn" data-expand-trigger="${idx}-${bi}" style="${style}">${escapeHtml(btn.label)}</button>`;
  }
  if (btn.type === "anchor") {
    const href = btn.value.startsWith("#") ? btn.value : `#${btn.value}`;
    return `<a href="${href}" class="lp-btn" style="${style}">${escapeHtml(btn.label)}</a>`;
  }
  // url, pdf 모두 새 탭에서 열기
  return `<a href="${btn.value || "#"}" target="_blank" rel="noopener" class="lp-btn" style="${style}">${escapeHtml(btn.label)}</a>`;
}

/* ---------------- ILLUSTRATOR (1줄 = 1작업, 클릭 시 해당 줄 아래로 확장) ---------------- */
function renderIllustrator() {
  const cfg = SITE.illustrator;
  const st = cfg.style;
  const grid = document.getElementById("il-grid");
  grid.style.setProperty("--row-gap", cfg.layout.rowGap + "px");
  grid.style.setProperty("--item-gap", cfg.layout.itemGap + "px");
  grid.style.setProperty("--image-ratio", cfg.layout.imageRatio + "%");
  // 다단 설정: 1 = 기존 좌(이미지)/우(글) 배치, 2~6 = 카드형 다단 배치
  const L = cfg.layout;
  const cols = Math.max(1, Math.min(6, Number(L.columns) || 1));
  grid.classList.toggle("is-multi", cols > 1);
  grid.style.setProperty("--il-cols", cols);
  grid.style.setProperty("--il-cols-md", Math.min(cols, 2));
  grid.style.setProperty("--col-gap", (L.colGap ?? 24) + "px");
  grid.style.setProperty("--thumb-w", (L.thumbWidth ?? 100) + "%");
  grid.style.setProperty("--thumb-aspect", `100 / ${Math.max(10, Number(L.thumbRatio) || 100)}`);
  grid.innerHTML = cfg.items
    .map((it, idx) => {
      const ex = it.expand || { type: "text", text: it.description || "", image: "" };
      const expandInner = ex.type === "image" && ex.image
        ? `<img class="il-expand-img" src="${ex.image}" alt="${escapeHtml(it.title)}">`
        : `<p class="il-expand-text">${escapeHtml(ex.text || "")}</p>`;
      return `
    <div class="il-row" data-idx="${idx}">
      <div class="il-thumb il-trigger"><img src="${it.image}" alt="${escapeHtml(it.title)}" loading="lazy"></div>
      <div class="il-info">
        <span class="il-index">ILLUSTRATOR ${idx + 1}</span>
        <h3 style="font-size:${st.titleFontSize}px;color:${st.titleColor}">${escapeHtml(it.title)}</h3>
        <p style="font-size:${st.descFontSize}px;color:${st.descColor}">${escapeHtml(it.description || "")}</p>
        <div class="il-programs">${(it.programs || []).map((p) => programIconHtml(p)).join("")}</div>
        ${
          (it.subImages && it.subImages.filter(Boolean).length)
            ? `<div class="il-subimages">${it.subImages.filter(Boolean).map((src) => `<div class="il-subimage"><img src="${src}" alt="${escapeHtml(it.title)}" loading="lazy"></div>`).join("")}</div>`
            : ""
        }
        <button type="button" class="il-trigger il-more-btn">자세히 보기</button>
      </div>
      <div class="il-expand">
        <div class="il-expand-inner">
          <button type="button" class="il-expand-close" aria-label="닫기">&times;</button>
          ${expandInner}
        </div>
      </div>
    </div>`;
    })
    .join("");

  grid.querySelectorAll(".il-row").forEach((row) => {
    const expandEl = row.querySelector(".il-expand");
    row.querySelectorAll(".il-trigger").forEach((t) =>
      t.addEventListener("click", () => expandEl.classList.toggle("is-open"))
    );
    row.querySelector(".il-expand-close").addEventListener("click", () => expandEl.classList.remove("is-open"));
  });
}

/* ---------------- SKILLS ---------------- */
function renderSkills() {
  const cfg = SITE.skills;
  const ts = cfg.tabStyle;
  const ds = cfg.descStyle;
  const tabWrap = document.getElementById("sk-tabs");
  const stage = document.getElementById("sk-stage");

  tabWrap.innerHTML = cfg.tabs
    .map(
      (t, i) => `
    <button class="sk-tab ${i === 0 ? "is-active" : ""}" data-id="${t.id}"
      style="--brand:${t.color};font-size:${ts.fontSize}px;color:${ts.color}">
      <span class="sk-tab-icon" style="width:${ts.iconBoxSize}px;height:${ts.iconBoxSize}px">${escapeHtml(t.short)}</span>
      <span class="sk-tab-name">${escapeHtml(t.name)}</span>
    </button>`
    )
    .join("");

  function draw(id) {
    const t = cfg.tabs.find((x) => x.id === id) || cfg.tabs[0];
    stage.innerHTML = `
      <div class="sk-image" style="height:${cfg.stageImageHeight || 340}px"><img src="${t.image}" alt="${escapeHtml(t.name)}"></div>
      <div class="sk-info">
        <h3 style="color:${t.color}">${escapeHtml(t.name)}</h3>
        <p style="font-size:${ds.fontSize}px;color:${ds.color}">${escapeHtml(t.description)}</p>
        <div class="sk-bar"><div class="sk-bar-fill" id="sk-bar-fill" style="width:0%;background:${t.color}"></div></div>
        <span class="sk-percent">${t.percent}%</span>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const fill = document.getElementById("sk-bar-fill");
      if (fill) fill.style.width = t.percent + "%";
    }));
  }
  draw(cfg.tabs[0]?.id);

  tabWrap.addEventListener("click", (e) => {
    const btn = e.target.closest(".sk-tab");
    if (!btn) return;
    tabWrap.querySelectorAll(".sk-tab").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    draw(btn.dataset.id);
  });
}

/* ---------------- FOOTER ---------------- */
function renderFooter() {
  const f = SITE.footer;
  const logoHtml = f.logo.type === "image" && f.logo.image
    ? `<img class="footer-logo-img" src="${f.logo.image}" alt="logo" style="height:${f.logo.imageHeight}px">`
    : `<p class="footer-name">${escapeHtml(f.logo.text)}</p>`;
  document.getElementById("footer-content").innerHTML = `
    ${logoHtml}
    <p class="footer-contact">Tel. ${escapeHtml(f.tel)} &nbsp;|&nbsp; E-mail. ${escapeHtml(f.email)}</p>
    <p class="footer-note">${escapeHtml(f.note)}</p>`;
}

/* ---------------- 공용 모달 ---------------- */
function bindModalTriggers(scope) {
  scope.querySelectorAll("[data-modal-src]").forEach((el) => {
    el.addEventListener("click", () => openModal(el.dataset));
  });
}
function bindModal() {
  const modal = document.getElementById("img-modal");
  modal.querySelector(".modal-backdrop").addEventListener("click", closeModal);
  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
}
function openModal(ds) {
  const modal = document.getElementById("img-modal");
  modal.querySelector(".modal-img").src = ds.modalSrc;
  modal.querySelector(".modal-title").textContent = ds.modalTitle || "";
  modal.querySelector(".modal-box").style.setProperty("--modal-w", (ds.modalW || 1100) + "px");
  modal.querySelector(".modal-box").style.setProperty("--modal-h", (ds.modalH || 520) + "px");
  modal.classList.add("is-open");
  document.body.classList.add("modal-open");
}
function closeModal() {
  document.getElementById("img-modal").classList.remove("is-open");
  document.body.classList.remove("modal-open");
}

/* ---------------- utils ---------------- */
function escapeHtml(str = "") {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function programIconHtml(p) {
  const c = programColor(p);
  return `<span class="prog-icon" style="color:${c};border-color:${c}">${escapeHtml(p)}</span>`;
}
