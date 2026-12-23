/* ============================================================
   admin.js (v2) — 관리자 페이지 로직
   ============================================================ */

let DATA = null;

/* ---------------- 로그인 ----------------
   DATA(관리자 계정 목록 포함)를 로그인 전에 미리 불러와, 여러 관리자
   계정 중 어떤 비밀번호로도 로그인할 수 있도록 확인합니다. */
document.addEventListener("DOMContentLoaded", async () => {
  const gate = document.getElementById("login-gate");
  const app = document.getElementById("admin-app");
  const form = document.getElementById("login-form");

  DATA = await loadData();

  if (sessionStorage.getItem("gdp_admin_auth") === "1") enter();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = document.getElementById("login-pw").value;
    const accounts = DATA.adminAccounts && DATA.adminAccounts.length ? DATA.adminAccounts : [{ password: "admin1234" }];
    const matched = accounts.find((a) => a.password === val);
    if (matched) {
      sessionStorage.setItem("gdp_admin_auth", "1");
      sessionStorage.setItem("gdp_admin_label", matched.label || "관리자");
      enter();
    } else {
      document.getElementById("login-error").textContent = "비밀번호가 올바르지 않습니다.";
    }
  });

  function enter() {
    gate.style.display = "none";
    app.classList.add("is-ready");
    initAdmin();
  }
});

/* ---------------- 초기화 ---------------- */
const TOGGLABLE_SECTIONS = ["eventPopup", "horizontalBanner", "verticalBanner", "detailPage", "landingPage", "illustrator", "skills", "footer"];

function initAdmin() {
  bindSidebar();
  bindTopActions();
  renderSiteSettings();
  renderHeaderPanel();
  renderOrderPanel();
  renderHeroPanel();
  renderCustomSectionsPanel();
  renderEventPopupPanel();
  renderHorizontalBannerPanel();
  renderVerticalBannerPanel();
  renderDetailPagePanel();
  renderLandingPagePanel();
  renderIllustratorPanel();
  renderSkillsPanel();
  renderFooterPanel();
  renderDashboardPanel();
  renderAccountsPanel();
  updateSidebarDots();
}

function bindSidebar() {
  const links = document.querySelectorAll(".side-link");
  links.forEach((l) =>
    l.addEventListener("click", () => {
      links.forEach((x) => x.classList.remove("is-active"));
      l.classList.add("is-active");
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("is-active"));
      document.getElementById(`panel-${l.dataset.panel}`).classList.add("is-active");
      document.getElementById("topbar-title").textContent = l.querySelector(".side-link-label")?.textContent.trim() || l.textContent.trim();
    })
  );
}
function updateSidebarDots() {
  document.querySelectorAll(".side-link[data-section]").forEach((l) => {
    const key = l.dataset.section;
    const dot = l.querySelector(".off-dot");
    if (dot) dot.classList.toggle("on", !!DATA[key].enabled);
  });
}

function bindTopActions() {
  document.getElementById("btn-preview").addEventListener("click", () => window.open("index.html", "_blank"));
  document.getElementById("btn-export").addEventListener("click", exportJson);
  document.getElementById("btn-import").addEventListener("click", () => document.getElementById("import-file").click());
  document.getElementById("import-file").addEventListener("change", importJson);
  document.getElementById("btn-reset").addEventListener("click", async () => {
    if (confirm("모든 데이터를 기본값으로 초기화할까요? 이 작업은 되돌릴 수 없습니다.")) {
      DATA = await resetData();
      initAdmin();
      flashSaved(true);
    }
  });
  document.getElementById("btn-logout").addEventListener("click", () => {
    sessionStorage.removeItem("gdp_admin_auth");
    location.reload();
  });
}

async function persist() {
  const res = await saveData(DATA);
  flashSaved(res.ok, res.error);
  updateSidebarDots();
  return res.ok;
}
function flashSaved(ok, error) {
  const el = document.getElementById("save-status");
  clearTimeout(flashSaved._t);
  if (ok) {
    el.textContent = "저장됨 · " + new Date().toLocaleTimeString("ko-KR");
    el.classList.remove("is-error");
    el.classList.add("is-saved");
    flashSaved._t = setTimeout(() => el.classList.remove("is-saved"), 1500);
  } else {
    el.textContent = "⚠ 저장 실패: 브라우저 저장 공간을 확인해 주세요.";
    el.classList.add("is-error");
    alert("저장에 실패했습니다.\n브라우저의 개인정보 보호 모드이거나 저장 공간 설정이 제한되어 있을 수 있습니다.\n일반 모드에서 다시 시도하거나, 이미지 용량(2MB 미만)을 확인한 뒤 다시 저장해 주세요.");
  }
}

function exportJson() {
  const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "portfolio-data-backup.json"; a.click();
  URL.revokeObjectURL(url);
}
function importJson(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      DATA = deepMerge(structuredClone(DEFAULT_DATA), parsed);
      persist();
      initAdmin();
      alert("불러오기가 완료되었습니다.");
    } catch (err) {
      alert("JSON 파일을 읽는 중 오류가 발생했습니다.");
    }
  };
  reader.readAsText(file);
  e.target.value = "";
}

/* ==================================================================
   공용 UI 빌더
   ================================================================== */
function toggleSwitchHtml(id, checked) {
  return `<label class="toggle-switch"><input type="checkbox" id="${id}" ${checked ? "checked" : ""}><span class="slider"></span></label>`;
}
function sectionEnableCardHtml(sectionKey, label) {
  return `
    <div class="card">
      <h3>섹션 표시 여부
        <span class="toggle-inline">${toggleSwitchHtml(`enable-${sectionKey}`, DATA[sectionKey].enabled)}<span>${DATA[sectionKey].enabled ? "표시중" : "숨김"}</span></span>
      </h3>
      <p class="panel-subnote" style="margin:0">끄면 랜딩페이지에서 "${label}" 섹션 전체가 보이지 않습니다.</p>
    </div>`;
}
function bindSectionEnable(sectionKey) {
  const cb = document.getElementById(`enable-${sectionKey}`);
  cb.addEventListener("change", () => {
    DATA[sectionKey].enabled = cb.checked;
    cb.closest(".toggle-inline").querySelector("span:last-child").textContent = cb.checked ? "표시중" : "숨김";
    persist();
  });
}

function colorRowHtml(id, label, value) {
  return `
    <div class="field">
      <label>${label}</label>
      <div class="color-row">
        <input type="color" id="${id}-c" value="${toHex(value)}">
        <input type="text" id="${id}-t" value="${escAttr(value)}">
      </div>
    </div>`;
}
function bindColorRow(id, onChange) {
  const c = document.getElementById(`${id}-c`);
  const t = document.getElementById(`${id}-t`);
  c.addEventListener("input", () => { t.value = c.value; onChange(c.value); });
  t.addEventListener("input", () => { onChange(t.value); if (/^#[0-9a-fA-F]{6}$/.test(t.value)) c.value = t.value; });
}
function toHex(v) {
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
  return "#3d5bff";
}

function rangeRowHtml2(id, label, value, min, max, step = 1) {
  return `
    <div class="field">
      <label>${label}</label>
      <div class="range-row">
        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}">
        <span class="range-val" id="${id}-val">${value}</span>
      </div>
    </div>`;
}
function bindRangeRow2(id, onChange) {
  const input = document.getElementById(id);
  const out = document.getElementById(`${id}-val`);
  input.addEventListener("input", () => { out.textContent = input.value; onChange(Number(input.value)); });
}

/* 이미지 필드: 업로드(2MB 미만, 자동 압축) + 넓은 외부 URL 입력 + 권장 사이즈 힌트
   모든 이미지 선택 필드는 아래 "넓은" 스타일을 공통으로 사용합니다. */
function imageFieldHtml(id, currentSrc, hint, size = 96) {
  return imageFieldWideHtml(id, currentSrc, hint, 2);
}
function bindImageField(id, onChange) {
  return bindImageFieldWide(id, onChange, 2);
}

/* 용량이 큰 이미지(예: 상세 확대 이미지)를 위한 넓은 이미지 필드
   - 업로드는 지정 용량(기본 2MB) 미만일 때만 허용
   - 오른쪽에 넓은 "외부 이미지 링크" 입력란 제공 */
function imageFieldWideHtml(id, currentSrc, hint, maxMB = 2) {
  return `
    <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;border:1px solid var(--a-line);border-radius:8px;padding:14px">
      <div class="item-thumb-wrap" style="width:120px">
        <img class="item-thumb" id="${id}-preview" src="${currentSrc || PH(120,120,'IMG')}" style="width:120px;height:120px">
        <label class="file-btn" style="width:120px"><span id="${id}-btnlabel">이미지 선택</span><input type="file" accept="image/*" id="${id}"></label>
        ${hint ? `<p class="img-size-hint">권장 ${hint}</p>` : ""}
        <p class="field-hint">파일 용량 ${maxMB}MB 미만만 삽입됩니다.</p>
      </div>
      <div style="flex:1;min-width:260px">
        <label style="display:block;font-size:12px;color:var(--a-dim);margin-bottom:6px">또는 외부 이미지 링크 주소 (이미지 삽입이 어려울 때 사용)</label>
        <input type="text" id="${id}-url" placeholder="https://example.com/image.jpg" style="width:100%;padding:11px 13px;border:1px solid var(--a-line);border-radius:7px;font-size:13px" value="${currentSrc && currentSrc.startsWith("http") ? escAttr(currentSrc) : ""}">
        <p class="field-hint" style="margin-top:6px">링크를 입력하면 업로드한 이미지보다 우선 적용됩니다.</p>
      </div>
    </div>`;
}
function bindImageFieldWide(id, onChange, maxMB = 2) {
  const input = document.getElementById(id);
  const urlInput = document.getElementById(`${id}-url`);
  const btnLabel = document.getElementById(`${id}-btnlabel`);
  if (input) {
    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;
      const maxBytes = maxMB * 1024 * 1024;
      if (file.size > maxBytes) {
        alert(`이미지 용량이 ${maxMB}MB를 초과합니다 (현재 ${(file.size / 1024 / 1024).toFixed(1)}MB).\n용량을 줄이거나, 오른쪽의 "외부 이미지 링크 주소" 입력란에 이미지 URL을 입력해 주세요.`);
        input.value = "";
        return;
      }
      btnLabel.textContent = "처리중…";
      try {
        const dataUrl = await readImageCompressed(file, 1800, 0.85);
        document.getElementById(`${id}-preview`).src = dataUrl;
        if (urlInput) urlInput.value = "";
        onChange(dataUrl);
      } catch (e) {
        alert("이미지를 처리하는 중 오류가 발생했습니다.");
      } finally {
        btnLabel.textContent = "이미지 선택";
      }
    });
  }
  if (urlInput) {
    urlInput.addEventListener("change", () => {
      if (!urlInput.value) return;
      document.getElementById(`${id}-preview`).src = urlInput.value;
      onChange(urlInput.value);
    });
  }
}

/* 섹션 배경(없음/색상/이미지 여러 장+슬라이딩) 편집 카드 - hero~footer 공용 */
function backgroundCardHtml(sectionKey) {
  const bg = DATA[sectionKey].background || defaultBackground();
  if ((!bg.images || !bg.images.length) && bg.image) bg.images = [bg.image];
  if (!bg.images) bg.images = [];
  return `
    <div class="card">
      <h3>배경 설정</h3>
      <div class="radio-group">
        <label><input type="radio" name="${sectionKey}-bgtype" value="none" ${bg.type === "none" ? "checked" : ""}> 기본(테마 색상)</label>
        <label><input type="radio" name="${sectionKey}-bgtype" value="color" ${bg.type === "color" ? "checked" : ""}> 배경색 지정</label>
        <label><input type="radio" name="${sectionKey}-bgtype" value="image" ${bg.type === "image" ? "checked" : ""}> 배경 이미지 삽입</label>
      </div>
      <div id="${sectionKey}-bgcolor-fields" style="${bg.type === "color" ? "" : "display:none"}">
        ${colorRowHtml(`${sectionKey}-bgcolor`, "배경색", bg.color || "#16171c")}
      </div>
      <div id="${sectionKey}-bgimage-fields" style="${bg.type === "image" ? "" : "display:none"}">
        <p class="field-hint" style="margin-bottom:10px">이미지를 여러 장 추가하면 순서대로 이어진 배경으로 사용됩니다.</p>
        <div id="${sectionKey}-bgimg-list"></div>
        <button class="btn add-row" id="${sectionKey}-bgimg-add">+ 배경 이미지 추가</button>
        <div class="field toggle-inline" style="margin-top:16px">${toggleSwitchHtml(`${sectionKey}-bgslide`, !!bg.slide)}<span>이미지가 2장 이상일 때 자동으로 페이드 전환(슬라이드쇼)</span></div>
        <div id="${sectionKey}-bgspeed-field" style="${bg.slide ? "" : "display:none"}">
          ${rangeRowHtml2(`${sectionKey}-bgspeed`, "이미지 유지 시간 (초) - 이 시간만큼 보여진 뒤 빠르게 페이드되며 다음 이미지로 전환됩니다", bg.slideSpeed || 4, 2, 15)}
        </div>
      </div>
    </div>`;
}
function bindBackgroundCard(sectionKey) {
  const bg = DATA[sectionKey].background;
  document.querySelectorAll(`input[name="${sectionKey}-bgtype"]`).forEach((r) =>
    r.addEventListener("change", () => {
      bg.type = r.value;
      document.getElementById(`${sectionKey}-bgcolor-fields`).style.display = r.value === "color" ? "" : "none";
      document.getElementById(`${sectionKey}-bgimage-fields`).style.display = r.value === "image" ? "" : "none";
    })
  );
  bindColorRow(`${sectionKey}-bgcolor`, (v) => (bg.color = v));

  const listEl = document.getElementById(`${sectionKey}-bgimg-list`);
  const draw = () => {
    listEl.innerHTML = bg.images
      .map(
        (src, i) => `
      <div class="item-card" style="align-items:flex-start">
        <div class="item-fields" style="grid-template-columns:1fr">
          <div class="field full"><label>배경 이미지 ${i + 1}</label>${imageFieldHtml(`${sectionKey}-bgimg-${i}`, src, "가로 1920px 이상", 96)}</div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`
      )
      .join("");
    bg.images.forEach((src, i) => bindImageField(`${sectionKey}-bgimg-${i}`, (v) => (bg.images[i] = v)));
    listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { bg.images.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById(`${sectionKey}-bgimg-add`).addEventListener("click", () => { bg.images.push(""); draw(); });

  const slideCb = document.getElementById(`${sectionKey}-bgslide`);
  slideCb.addEventListener("change", () => {
    bg.slide = slideCb.checked;
    document.getElementById(`${sectionKey}-bgspeed-field`).style.display = slideCb.checked ? "" : "none";
  });
  bindRangeRow2(`${sectionKey}-bgspeed`, (v) => (bg.slideSpeed = v));
}

/* 섹션 제목(텍스트/이미지) 편집 카드 */
function headingCardHtml(sectionKey) {
  const h = DATA[sectionKey].heading;
  return `
    <div class="card">
      <h3>섹션 제목</h3>
      <div class="radio-group">
        <label><input type="radio" name="${sectionKey}-htype" value="text" ${h.type === "text" ? "checked" : ""}> 텍스트로 표시</label>
        <label><input type="radio" name="${sectionKey}-htype" value="image" ${h.type === "image" ? "checked" : ""}> 이미지로 표시</label>
      </div>
      <div id="${sectionKey}-htext-fields" style="${h.type === "image" ? "display:none" : ""}">
        <div class="field-row">
          <div class="field"><label>번호</label><input type="text" id="${sectionKey}-hnum" value="${escAttr(h.number)}"></div>
          <div class="field" style="flex:3"><label>제목 텍스트</label><input type="text" id="${sectionKey}-htext" value="${escAttr(h.text)}"></div>
        </div>
      </div>
      <div id="${sectionKey}-himg-fields" style="${h.type === "text" ? "display:none" : ""}">
        ${imageFieldHtml(`${sectionKey}-himg`, h.image, "가로 400px 내외, 투명 배경 권장", 96)}
      </div>
      <div class="field" style="margin-top:14px"><label>설명 문구</label><textarea id="${sectionKey}-hdesc">${escHtml(h.desc)}</textarea></div>
    </div>`;
}
function bindHeadingCard(sectionKey) {
  const h = DATA[sectionKey].heading;
  document.querySelectorAll(`input[name="${sectionKey}-htype"]`).forEach((r) =>
    r.addEventListener("change", () => {
      h.type = r.value;
      document.getElementById(`${sectionKey}-htext-fields`).style.display = r.value === "text" ? "" : "none";
      document.getElementById(`${sectionKey}-himg-fields`).style.display = r.value === "image" ? "" : "none";
    })
  );
  document.getElementById(`${sectionKey}-hnum`).addEventListener("input", (e) => (h.number = e.target.value));
  document.getElementById(`${sectionKey}-htext`).addEventListener("input", (e) => (h.text = e.target.value));
  document.getElementById(`${sectionKey}-hdesc`).addEventListener("input", (e) => (h.desc = e.target.value));
  bindImageField(`${sectionKey}-himg`, (val) => (h.image = val));
}

function saveButtonHtml() { return `<button class="btn btn-primary save-btn">저장</button>`; }

/* ==================================================================
   사이트 설정
   ================================================================== */
function renderSiteSettings() {
  const el = document.getElementById("panel-site");
  el.innerHTML = `
    <div class="card">
      <h3>파비콘</h3>
      <p class="field-hint" style="margin-bottom:10px">사용 가능한 확장자: .ico, .png, .svg, .gif (권장: 정사각형 32×32px 또는 64×64px)</p>
      ${imageFieldHtml("favicon-input", DATA.meta.favicon, "32×32px", 64)}
    </div>
    <div class="card">
      <h3>시작 로딩 화면</h3>
      <div class="toggle-inline" style="margin-bottom:14px">${toggleSwitchHtml("loading-enabled", DATA.meta.loading.enabled)}<span>로딩 화면 사용</span></div>
      <div class="radio-group">
        <label><input type="radio" name="loading-mode" value="spinner" ${DATA.meta.loading.mode !== "image" ? "checked" : ""}> 기본 스피너 + 텍스트</label>
        <label><input type="radio" name="loading-mode" value="image" ${DATA.meta.loading.mode === "image" ? "checked" : ""}> 이미지(GIF 등)로 표시</label>
      </div>
      <div class="field">
        <label>배경색</label>
        <div class="radio-group">
          <label><input type="radio" name="loading-bgcolor" value="black" ${DATA.meta.loading.bgColor !== "white" ? "checked" : ""}> 검정색</label>
          <label><input type="radio" name="loading-bgcolor" value="white" ${DATA.meta.loading.bgColor === "white" ? "checked" : ""}> 흰색</label>
        </div>
      </div>
      <div id="loading-spinner-fields" style="${DATA.meta.loading.mode === "image" ? "display:none" : ""}">
        <div class="field"><label>로딩 텍스트</label><input type="text" id="loading-text" value="${escAttr(DATA.meta.loading.text)}"></div>
      </div>
      <div id="loading-image-fields" style="${DATA.meta.loading.mode !== "image" ? "display:none" : ""}">
        <p class="field-hint" style="margin-bottom:10px">GIF, PNG, WebP 등 애니메이션 이미지를 사용할 수 있습니다.</p>
        ${imageFieldHtml("loading-image-input", DATA.meta.loading.image, "정사각형 240×240px 내외", 96)}
      </div>
      <div class="field" style="margin-top:14px"><label>로딩 표시 시간 (ms)</label><input type="number" id="loading-duration" value="${DATA.meta.loading.duration}" min="300" step="100"></div>
    </div>
    <div class="card"><h3>사이트 타이틀</h3><div class="field"><input type="text" id="site-title" value="${escAttr(DATA.meta.title)}"></div></div>
    ${saveButtonHtml()}
  `;
  bindImageField("favicon-input", (val) => (DATA.meta.favicon = val));
  bindImageField("loading-image-input", (val) => (DATA.meta.loading.image = val));
  document.querySelectorAll('input[name="loading-mode"]').forEach((r) =>
    r.addEventListener("change", () => {
      DATA.meta.loading.mode = r.value;
      document.getElementById("loading-spinner-fields").style.display = r.value === "image" ? "none" : "";
      document.getElementById("loading-image-fields").style.display = r.value === "image" ? "" : "none";
    })
  );
  document.querySelectorAll('input[name="loading-bgcolor"]').forEach((r) =>
    r.addEventListener("change", () => (DATA.meta.loading.bgColor = r.value))
  );
  el.querySelector(".save-btn").addEventListener("click", () => {
    DATA.meta.loading.enabled = document.getElementById("loading-enabled").checked;
    DATA.meta.loading.duration = Number(document.getElementById("loading-duration").value);
    DATA.meta.loading.text = document.getElementById("loading-text").value;
    DATA.meta.title = document.getElementById("site-title").value;
    persist();
  });
}

/* ==================================================================
   헤더 / 메뉴
   ================================================================== */
function renderHeaderPanel() {
  const el = document.getElementById("panel-header");
  const logo = DATA.header.logo;
  const ms = DATA.header.menuStyle;
  el.innerHTML = `
    <div class="card">
      <h3>로고</h3>
      <div class="radio-group">
        <label><input type="radio" name="logo-type" value="text" ${logo.type === "text" ? "checked" : ""}> 텍스트 로고</label>
        <label><input type="radio" name="logo-type" value="image" ${logo.type === "image" ? "checked" : ""}> 이미지 로고</label>
      </div>
      <div id="logo-text-fields" style="${logo.type === "image" ? "display:none" : ""}">
        <div class="field-row">
          <div class="field"><label>로고 텍스트</label><input type="text" id="h-logo" value="${escAttr(logo.text)}"></div>
          <div class="field"><label>서브 텍스트</label><input type="text" id="h-sub" value="${escAttr(logo.sub)}"></div>
        </div>
        <div class="field-row">
          ${rangeRowHtml2("logo-fontsize", "텍스트 크기 (px)", logo.fontSize, 10, 32)}
          ${colorRowHtml("logo-color", "글자색", logo.color)}
        </div>
      </div>
      <div id="logo-image-fields" style="${logo.type === "text" ? "display:none" : ""}">
        ${imageFieldHtml("logo-img", logo.image, "가로 로고, 높이 34px 내외", 96)}
        ${rangeRowHtml2("logo-imgheight", "로고 이미지 높이 (px)", logo.imageHeight, 16, 80)}
      </div>
    </div>
    <div class="card">
      <h3>메뉴 스타일</h3>
      <div class="field-row">
        ${rangeRowHtml2("menu-fontsize", "메뉴 글자 크기 (px)", ms.fontSize, 10, 20)}
        ${colorRowHtml("menu-color", "메뉴 기본 색상", ms.color)}
        ${colorRowHtml("menu-hover", "마우스 오버(Hover) 색상", ms.hoverColor)}
      </div>
    </div>
    <div class="card">
      <h3>메뉴 목록</h3>
      <div id="menu-list"></div>
      <button class="btn add-row" id="menu-add">+ 메뉴 추가</button>
    </div>
    ${saveButtonHtml()}
  `;

  document.querySelectorAll('input[name="logo-type"]').forEach((r) =>
    r.addEventListener("change", () => {
      logo.type = r.value;
      document.getElementById("logo-text-fields").style.display = r.value === "text" ? "" : "none";
      document.getElementById("logo-image-fields").style.display = r.value === "image" ? "" : "none";
    })
  );
  bindImageField("logo-img", (val) => (logo.image = val));
  bindRangeRow2("logo-imgheight", (v) => (logo.imageHeight = v));
  bindRangeRow2("logo-fontsize", (v) => (logo.fontSize = v));
  bindColorRow("logo-color", (v) => (logo.color = v));
  bindRangeRow2("menu-fontsize", (v) => (ms.fontSize = v));
  bindColorRow("menu-color", (v) => (ms.color = v));
  bindColorRow("menu-hover", (v) => (ms.hoverColor = v));

  const list = document.getElementById("menu-list");
  const draw = () => {
    list.innerHTML = DATA.header.menu
      .map(
        (m, i) => `
      <div class="item-card">
        <div class="item-fields">
          <div class="field"><label>메뉴명</label><input type="text" data-i="${i}" data-k="label" class="menu-in" value="${escAttr(m.label)}"></div>
          <div class="field"><label>연결 섹션 ID</label><input type="text" data-i="${i}" data-k="target" class="menu-in" value="${escAttr(m.target)}"></div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`
      )
      .join("");
    list.querySelectorAll(".menu-in").forEach((inp) => inp.addEventListener("input", () => (DATA.header.menu[inp.dataset.i][inp.dataset.k] = inp.value)));
    list.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { DATA.header.menu.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById("menu-add").addEventListener("click", () => { DATA.header.menu.push({ label: "새 메뉴", target: "event-popup" }); draw(); });

  el.querySelector(".save-btn").addEventListener("click", () => {
    logo.text = document.getElementById("h-logo").value;
    logo.sub = document.getElementById("h-sub").value;
    persist();
  });
}

/* ==================================================================
   섹션 순서
   ================================================================== */
const SECTION_LABELS = {
  eventPopup: "EVENT / POPUP",
  horizontalBanner: "HORIZONTAL BANNER",
  verticalBanner: "VERTICAL BANNER",
  detailPage: "DETAIL PAGE",
  landingPage: "LANDING PAGE",
  illustrator: "ILLUSTRATOR",
  skills: "SKILLS",
};
function orderItemLabel(key) {
  if (SECTION_LABELS[key]) return SECTION_LABELS[key];
  const cs = (DATA.customSections || []).find((c) => c.id === key);
  if (cs) return `[추가 섹션] ${cs.title || "제목 없음"}`;
  return key;
}
function renderOrderPanel() {
  const el = document.getElementById("panel-order");
  if (!DATA.sectionOrder || !DATA.sectionOrder.length) DATA.sectionOrder = Object.keys(SECTION_LABELS);
  el.innerHTML = `
    <div class="card">
      <h3>섹션 표시 순서</h3>
      <p class="field-hint" style="margin-bottom:14px">위/아래 버튼으로 순서를 바꾸면 실제 사이트에 표시되는 순서가 즉시 바뀝니다. (HEADER/HERO는 항상 맨 위, FOOTER는 항상 맨 아래에 고정됩니다. "섹션 추가"에서 만든 섹션도 이 목록에 포함됩니다.)</p>
      <div id="order-list"></div>
    </div>
    ${saveButtonHtml()}
  `;
  const listEl = document.getElementById("order-list");
  const draw = () => {
    listEl.innerHTML = DATA.sectionOrder
      .map(
        (key, i) => `
      <div class="item-card" style="align-items:center">
        <div style="flex:1;font-family:var(--font-display,inherit);font-weight:600;font-size:13px">${i + 1}. ${escHtml(orderItemLabel(key))}</div>
        <div class="item-actions" style="flex-direction:row">
          <button class="btn btn-sm" data-up="${i}" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="btn btn-sm" data-down="${i}" ${i === DATA.sectionOrder.length - 1 ? "disabled" : ""}>↓</button>
        </div>
      </div>`
      )
      .join("");
    listEl.querySelectorAll("[data-up]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.up);
        if (i === 0) return;
        [DATA.sectionOrder[i - 1], DATA.sectionOrder[i]] = [DATA.sectionOrder[i], DATA.sectionOrder[i - 1]];
        draw();
      })
    );
    listEl.querySelectorAll("[data-down]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.down);
        if (i === DATA.sectionOrder.length - 1) return;
        [DATA.sectionOrder[i + 1], DATA.sectionOrder[i]] = [DATA.sectionOrder[i], DATA.sectionOrder[i + 1]];
        draw();
      })
    );
  };
  draw();
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   히어로
   ================================================================== */
function renderHeroPanel() {
  const h = DATA.hero;
  const el = document.getElementById("panel-hero");
  el.innerHTML = `
    <div class="card hero-pv-card" id="hero-pv-card">
      <h3>실시간 미리보기 <label class="toggle-inline" style="font-weight:400"><span>스크롤해도 고정</span>${toggleSwitchHtml("hero-pv-pin", true)}</label></h3>
      <div id="hero-pv-stage"><div id="hero-pv-inner"></div></div>
      <p class="field-hint" style="margin-top:8px">16:9 화면 기준의 대략적인 미리보기입니다 (텍스트 뱃지·아이콘은 표시되지 않습니다). 정확한 모습은 "사이트 미리보기"에서 확인하세요.</p>
    </div>
    ${backgroundCardHtml("hero")}
    <div class="card">
      <h3>텍스트</h3>
      <div class="field-row">
        <div class="field" style="flex:2"><label>작은 타이틀(킥커) 문구</label><input type="text" id="hero-kicker-text" value="${escAttr(h.kicker.text)}"></div>
        ${rangeRowHtml2("hero-kicker-size", "글자 크기 (px, 최대 120)", h.kicker.fontSize, 10, 120)}
      </div>
      <div class="field">${colorRowHtml("hero-kicker-color", "킥커 색상", h.kicker.color)}</div>
      ${positionControlHtml("hero-kicker-pos", "킥커 위치 이동", h.kicker.offsetX || 0, h.kicker.offsetY || 0, HERO_OFFSET_OPT)}
      <div class="field"><label>메인 헤드라인 (줄바꿈 가능)</label><textarea id="hero-title-text" style="min-height:90px">${escHtml(h.title.text)}</textarea></div>
      <div class="field-row">
        ${rangeRowHtml2("hero-title-size", "헤드라인 글자 크기 (px, 최대 120)", h.title.fontSize, 12, 120)}
        ${colorRowHtml("hero-title-color", "헤드라인 색상", h.title.color)}
      </div>
      ${positionControlHtml("hero-title-pos", "메인 헤드라인 위치 이동", h.title.offsetX || 0, h.title.offsetY || 0, HERO_OFFSET_OPT)}
      <div class="field" style="margin-top:16px">
        <label>헤드라인 등장 애니메이션</label>
        <select id="hero-anim">
          <option value="fade" ${h.animation === "fade" ? "selected" : ""}>알파값(서서히 진해짐)</option>
          <option value="slide-left" ${h.animation === "slide-left" ? "selected" : ""}>좌 → 우로 슬라이딩</option>
          <option value="slide-right" ${h.animation === "slide-right" ? "selected" : ""}>우 → 좌로 슬라이딩</option>
        </select>
      </div>
      <div class="field-row" style="margin-top:14px">
        <div class="field" style="flex:2"><label>서브 문구</label><input type="text" id="hero-sub-text" value="${escAttr(h.sub.text)}"></div>
        ${rangeRowHtml2("hero-sub-size", "글자 크기 (px, 최대 120)", h.sub.fontSize, 10, 120)}
      </div>
      <div class="field">${colorRowHtml("hero-sub-color", "서브 문구 색상", h.sub.color)}</div>
      ${positionControlHtml("hero-sub-pos", "서브 문구 위치 이동", h.sub.offsetX || 0, h.sub.offsetY || 0, HERO_OFFSET_OPT)}
    </div>
    <div class="card">
      <h3>추가 글자 · PNG 이미지 (자유 배치 레이어)</h3>
      <p class="field-hint" style="margin-bottom:12px">히어로 화면 위에 원하는 글자나 PNG 이미지를 얼마든지 올릴 수 있습니다. 위치는 화면 가로·세로 % (50 / 50 = 정중앙)로 지정하며, 메인 글자의 앞 또는 뒤에 겹치게 둘 수 있습니다.</p>
      <div id="hero-layers-list"></div>
      <div class="top-actions"><button class="btn add-row" id="hero-layer-add-text">+ 글자 추가</button><button class="btn add-row" id="hero-layer-add-image">+ PNG 이미지 추가</button></div>
    </div>
    <div class="card">
      <h3>텍스트 뱃지 (헤드라인과 아이콘 사이에 표시되는 태그형 배지)</h3>
      <p class="field-hint" style="margin-bottom:12px">여러 개를 한 줄에 넣거나, 줄바꿈되어 두 줄로도 자동으로 표시됩니다.</p>
      ${rangeRowHtml2("hero-tags-radius", "모서리 둥글기 (px, 999=알약형)", h.tags.cornerRadius, 0, 999)}
      ${rangeRowHtml2("hero-tags-fontsize", "글자 크기 (px)", h.tags.fontSize, 10, 22)}
      <div class="field-row">
        ${colorRowHtml("hero-tags-textcolor", "글자 색상", h.tags.textColor)}
        ${colorRowHtml("hero-tags-bgcolor", "배경 색상", h.tags.bgColor)}
      </div>
      <div class="field-row">
        ${colorRowHtml("hero-tags-hovertext", "Hover 시 글자 색상", h.tags.hoverTextColor)}
        ${colorRowHtml("hero-tags-hoverbg", "Hover 시 배경 색상", h.tags.hoverBgColor)}
      </div>
      <div id="hero-tags-list"></div>
      <button class="btn add-row" id="hero-tags-add">+ 뱃지 추가</button>
    </div>
    <div class="card">
      <h3>섹션 높이</h3>
      ${rangeRowHtml2("hero-height", "히어로 섹션 높이 (vh, 100 = 화면 전체 높이)", h.height, 50, 160)}
    </div>
    <div class="card">
      <h3>아이콘 뱃지 (Ps Ai Pr Ae Xd Vs) 공통 모양</h3>
      <div class="field">
        <label>테두리 모양</label>
        <select id="hero-tools-shape">
          <option value="square" ${h.toolsStyle.shape === "square" ? "selected" : ""}>사각형(정사각형)</option>
          <option value="rounded" ${h.toolsStyle.shape === "rounded" ? "selected" : ""}>모서리가 둥근 직사각형</option>
          <option value="circle" ${h.toolsStyle.shape === "circle" ? "selected" : ""}>원형(정원)</option>
        </select>
      </div>
      ${rangeRowHtml2("hero-tools-borderwidth", "테두리 두께 (px)", h.toolsStyle.borderWidth, 0, 8)}
      <div class="field">${colorRowHtml("hero-tools-bordercolor", "테두리 색상", h.toolsStyle.borderColor)}</div>
      <div class="field">${colorRowHtml("hero-tools-fillcolor", "면(배경) 색상", h.toolsStyle.fillColor)}</div>
      ${rangeRowHtml2("hero-tools-fillalpha", "면 색상 알파값(투명도, %)", Math.round((h.toolsStyle.fillAlpha ?? 1) * 100), 0, 100)}
      <div class="field-row" style="margin-top:14px">
        ${rangeRowHtml2("hero-tools-fontsize", "텍스트 사용 시 글자 크기 (px)", h.toolsStyle.fontSize, 10, 28)}
        ${rangeRowHtml2("hero-tools-imagesize", "뱃지 크기 (px, 이미지 및 정사각형/원형 텍스트에 적용)", h.toolsStyle.imageSize, 24, 100)}
      </div>
      <p class="field-hint">평소에는 위 색상으로 표시되고, 마우스를 올리면(Hover) 각 아이콘마다 지정한 고유 색상으로 살짝 커지며 바뀝니다.</p>
    </div>
    <div class="card">
      <h3>아이콘 목록 (텍스트 또는 이미지) 및 Hover 색상</h3>
      <div id="hero-tools-list"></div>
      <button class="btn add-row" id="hero-tools-add">+ 아이콘 추가</button>
    </div>
    ${saveButtonHtml()}
  `;
  bindBackgroundCard("hero");
  document.getElementById("hero-kicker-text").addEventListener("input", (e) => (h.kicker.text = e.target.value));
  bindRangeRow2("hero-kicker-size", (v) => (h.kicker.fontSize = v));
  bindColorRow("hero-kicker-color", (v) => (h.kicker.color = v));
  document.getElementById("hero-title-text").addEventListener("input", (e) => (h.title.text = e.target.value));
  bindRangeRow2("hero-title-size", (v) => (h.title.fontSize = v));
  bindColorRow("hero-title-color", (v) => (h.title.color = v));
  document.getElementById("hero-anim").addEventListener("change", (e) => (h.animation = e.target.value));
  document.getElementById("hero-sub-text").addEventListener("input", (e) => (h.sub.text = e.target.value));
  bindRangeRow2("hero-sub-size", (v) => (h.sub.fontSize = v));
  bindColorRow("hero-sub-color", (v) => (h.sub.color = v));
  bindRangeRow2("hero-height", (v) => (h.height = v));
  bindRangeRow2("hero-tags-radius", (v) => (h.tags.cornerRadius = v));
  bindRangeRow2("hero-tags-fontsize", (v) => (h.tags.fontSize = v));
  bindColorRow("hero-tags-textcolor", (v) => (h.tags.textColor = v));
  bindColorRow("hero-tags-bgcolor", (v) => (h.tags.bgColor = v));
  bindColorRow("hero-tags-hovertext", (v) => (h.tags.hoverTextColor = v));
  bindColorRow("hero-tags-hoverbg", (v) => (h.tags.hoverBgColor = v));
  {
    const listEl = document.getElementById("hero-tags-list");
    const drawTags = () => {
      listEl.innerHTML = h.tags.items
        .map(
          (t, i) => `
        <div class="item-card" style="align-items:center">
          <div class="item-fields" style="grid-template-columns:1fr">
            <div class="field full"><label>뱃지 텍스트</label><input type="text" class="fld-in" data-i="${i}" data-k="text" value="${escAttr(t.text)}"></div>
          </div>
          <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
        </div>`
        )
        .join("");
      listEl.querySelectorAll(".fld-in").forEach((inp) => inp.addEventListener("input", () => (h.tags.items[Number(inp.dataset.i)][inp.dataset.k] = inp.value)));
      listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { h.tags.items.splice(Number(b.dataset.del), 1); drawTags(); }));
    };
    drawTags();
    document.getElementById("hero-tags-add").addEventListener("click", () => { h.tags.items.push({ text: "새 뱃지" }); drawTags(); });
  }
  document.getElementById("hero-tools-shape").addEventListener("change", (e) => (h.toolsStyle.shape = e.target.value));
  bindRangeRow2("hero-tools-borderwidth", (v) => (h.toolsStyle.borderWidth = v));
  bindColorRow("hero-tools-bordercolor", (v) => (h.toolsStyle.borderColor = v));
  bindColorRow("hero-tools-fillcolor", (v) => (h.toolsStyle.fillColor = v));
  bindRangeRow2("hero-tools-fillalpha", (v) => (h.toolsStyle.fillAlpha = v / 100));
  bindRangeRow2("hero-tools-fontsize", (v) => (h.toolsStyle.fontSize = v));
  bindRangeRow2("hero-tools-imagesize", (v) => (h.toolsStyle.imageSize = v));

  const list = document.getElementById("hero-tools-list");
  const draw = () => {
    list.innerHTML = h.tools
      .map(
        (t, i) => `
      <div class="item-card" style="align-items:flex-start">
        <div class="item-fields">
          <div class="field full">
            <div class="radio-group">
              <label><input type="radio" name="hero-tool-type-${i}" class="hero-tool-type" data-i="${i}" value="text" ${t.type !== "image" ? "checked" : ""}> 텍스트로 표시</label>
              <label><input type="radio" name="hero-tool-type-${i}" class="hero-tool-type" data-i="${i}" value="image" ${t.type === "image" ? "checked" : ""}> 이미지로 표시</label>
            </div>
          </div>
          <div class="field full hero-tool-text-wrap" data-i="${i}" style="${t.type === "image" ? "display:none" : ""}">
            <label>표시 텍스트 (예: Ps)</label><input type="text" class="fld-in" data-i="${i}" data-k="short" value="${escAttr(t.short)}">
          </div>
          <div class="field full hero-tool-image-wrap" data-i="${i}" style="${t.type === "image" ? "" : "display:none"}">
            <label>아이콘 이미지</label>${imageFieldHtml(`hero-tool-img-${i}`, t.image, "정사각형 100×100px 내외", 96)}
          </div>
          <div class="field full">${colorRowHtml(`hero-tool-color-${i}`, "Hover 시 표시할 고유 색상(브랜드 컬러)", t.color)}</div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`
      )
      .join("");
    h.tools.forEach((t, i) => {
      bindColorRow(`hero-tool-color-${i}`, (v) => (h.tools[i].color = v));
      bindImageField(`hero-tool-img-${i}`, (v) => (h.tools[i].image = v));
    });
    list.querySelectorAll(".hero-tool-type").forEach((r) =>
      r.addEventListener("change", () => {
        const i = Number(r.dataset.i);
        h.tools[i].type = r.value;
        list.querySelectorAll(`.hero-tool-text-wrap[data-i="${i}"]`).forEach((e) => (e.style.display = r.value === "image" ? "none" : ""));
        list.querySelectorAll(`.hero-tool-image-wrap[data-i="${i}"]`).forEach((e) => (e.style.display = r.value === "image" ? "" : "none"));
      })
    );
    list.querySelectorAll(".fld-in").forEach((inp) => inp.addEventListener("input", () => (h.tools[Number(inp.dataset.i)][inp.dataset.k] = inp.value)));
    list.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { h.tools.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById("hero-tools-add").addEventListener("click", () => { h.tools.push({ type: "text", short: "Nw", image: "", color: "#3d5bff" }); draw(); });

  bindHeroExtras(el, h);
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   HERO 확장: 위치 이동 컨트롤 / 추가 레이어(글자·PNG) / 실시간 미리보기
   ================================================================== */
const HERO_OFFSET_OPT = { unit: "px", xmin: -600, xmax: 600, ymin: -400, ymax: 400, step: 1, pad: 10, cx: 0, cy: 0 };
const HERO_LAYER_POS_OPT = { unit: "%", xmin: 0, xmax: 100, ymin: 0, ymax: 100, step: 0.5, pad: 1, cx: 50, cy: 50 };

/* 상하좌우 슬라이더 + 방향 버튼(▲◀●▶▼) 공용 컨트롤 */
function positionControlHtml(prefix, title, x, y, o) {
  return `
    <div class="pos-ctrl">
      <div class="sub-card-title">${title}</div>
      <div class="pos-ctrl-body">
        <div class="pos-ctrl-sliders">
          ${rangeRowHtml2(`${prefix}-x`, `좌 ◀ ▶ 우 (${o.unit})`, x, o.xmin, o.xmax, o.step)}
          ${rangeRowHtml2(`${prefix}-y`, `상 ▲ ▼ 하 (${o.unit})`, y, o.ymin, o.ymax, o.step)}
        </div>
        <div class="pos-pad" data-prefix="${prefix}">
          <span></span><button type="button" class="btn btn-sm" data-dir="up" title="위로">▲</button><span></span>
          <button type="button" class="btn btn-sm" data-dir="left" title="왼쪽으로">◀</button>
          <button type="button" class="btn btn-sm" data-dir="reset" title="처음 위치로">●</button>
          <button type="button" class="btn btn-sm" data-dir="right" title="오른쪽으로">▶</button>
          <span></span><button type="button" class="btn btn-sm" data-dir="down" title="아래로">▼</button><span></span>
        </div>
      </div>
    </div>`;
}
function bindPositionControl(prefix, o, onChange) {
  const xi = document.getElementById(`${prefix}-x`);
  const yi = document.getElementById(`${prefix}-y`);
  if (!xi || !yi) return;
  const apply = () => onChange(Number(xi.value), Number(yi.value));
  bindRangeRow2(`${prefix}-x`, apply);
  bindRangeRow2(`${prefix}-y`, apply);
  const set = (inp, v) => { inp.value = v; inp.dispatchEvent(new Event("input", { bubbles: true })); };
  const pad = xi.closest(".pos-ctrl").querySelector(".pos-pad");
  pad.querySelectorAll("[data-dir]").forEach((b) =>
    b.addEventListener("click", () => {
      const d = b.dataset.dir;
      if (d === "left") set(xi, Number(xi.value) - o.pad);
      else if (d === "right") set(xi, Number(xi.value) + o.pad);
      else if (d === "up") set(yi, Number(yi.value) - o.pad);
      else if (d === "down") set(yi, Number(yi.value) + o.pad);
      else { set(xi, o.cx); set(yi, o.cy); }
    })
  );
}

function heroLayerDefault(type) {
  return type === "image"
    ? { id: uid("hl"), type: "image", image: "", width: 300, x: 50, y: 50, rotate: 0, opacity: 100, front: true, visible: true }
    : { id: uid("hl"), type: "text", text: "새 텍스트", fontSize: 48, color: "#ffffff", weight: 700, letterSpacing: 0, x: 50, y: 50, rotate: 0, opacity: 100, front: true, visible: true };
}
function heroLayerCardHtml(l, i, n) {
  const isImg = l.type === "image";
  const body = isImg
    ? `${imageFieldHtml(`hl-${i}-img`, l.image, "투명 배경 PNG 권장 (2MB 미만)", 96)}
       ${rangeRowHtml2(`hl-${i}-w`, "이미지 가로 크기 (px)", l.width ?? 300, 20, 1600)}`
    : `<div class="field"><label>텍스트 (줄바꿈 가능)</label><textarea id="hl-${i}-text" style="min-height:60px">${escHtml(l.text || "")}</textarea></div>
       <div class="field-row">
         ${rangeRowHtml2(`hl-${i}-fs`, "글자 크기 (px, 최대 120)", l.fontSize ?? 48, 10, 120)}
         ${colorRowHtml(`hl-${i}-color`, "글자 색상", l.color || "#ffffff")}
       </div>
       <div class="field-row">
         <div class="field"><label>글자 굵기</label>
           <select id="hl-${i}-weight">
             ${[[300, "가늘게"], [400, "보통"], [500, "중간"], [700, "굵게"]].map(([v, t]) => `<option value="${v}" ${Number(l.weight || 700) === v ? "selected" : ""}>${t}</option>`).join("")}
           </select>
         </div>
         ${rangeRowHtml2(`hl-${i}-ls`, "자간 (-10 ~ 50)", l.letterSpacing ?? 0, -10, 50)}
       </div>`;
  return `
    <div class="item-card hero-layer-card" style="flex-direction:column;gap:12px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <strong style="font-size:13px">레이어 ${i + 1} · ${isImg ? "PNG 이미지" : "글자"}</strong>
        <div class="top-actions" style="align-items:center">
          <label class="toggle-inline"><span>표시</span>${toggleSwitchHtml(`hl-${i}-vis`, l.visible !== false)}</label>
          <button class="btn btn-sm" data-act="up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="btn btn-sm" data-act="down" ${i === n - 1 ? "disabled" : ""}>↓</button>
          <button class="btn btn-sm btn-danger" data-act="del">삭제</button>
        </div>
      </div>
      ${body}
      ${positionControlHtml(`hl-${i}-pos`, "위치 이동 (히어로 화면 기준 % · 50 / 50 = 정중앙)", l.x ?? 50, l.y ?? 50, HERO_LAYER_POS_OPT)}
      <div class="field-row">
        ${rangeRowHtml2(`hl-${i}-rot`, "회전 (°)", l.rotate ?? 0, -180, 180)}
        ${rangeRowHtml2(`hl-${i}-op`, "투명도 (%)", l.opacity ?? 100, 0, 100)}
        <div class="field"><label>겹침 순서</label>
          <select id="hl-${i}-z">
            <option value="front" ${l.front !== false ? "selected" : ""}>메인 글자보다 위</option>
            <option value="back" ${l.front === false ? "selected" : ""}>메인 글자보다 아래</option>
          </select>
        </div>
      </div>
    </div>`;
}

function bindHeroExtras(el, h) {
  if (!Array.isArray(h.layers)) h.layers = [];
  const preview = () => renderHeroPreview(h);

  // 메인 글자(킥커/헤드라인/서브) 위치 이동
  [["hero-kicker-pos", h.kicker], ["hero-title-pos", h.title], ["hero-sub-pos", h.sub]].forEach(([id, t]) =>
    bindPositionControl(id, HERO_OFFSET_OPT, (x, y) => { t.offsetX = x; t.offsetY = y; })
  );

  // 추가 레이어
  const listEl = document.getElementById("hero-layers-list");
  const drawLayers = () => {
    listEl.innerHTML = h.layers.length
      ? h.layers.map((l, i) => heroLayerCardHtml(l, i, h.layers.length)).join("")
      : `<p class="field-hint" style="margin-bottom:12px">아직 추가한 글자/이미지가 없습니다. 아래 버튼으로 추가해 보세요.</p>`;
    h.layers.forEach((l, i) => {
      const cb = document.getElementById(`hl-${i}-vis`);
      cb.addEventListener("change", () => { l.visible = cb.checked; preview(); });
      bindPositionControl(`hl-${i}-pos`, HERO_LAYER_POS_OPT, (x, y) => { l.x = x; l.y = y; preview(); });
      bindRangeRow2(`hl-${i}-rot`, (v) => { l.rotate = v; preview(); });
      bindRangeRow2(`hl-${i}-op`, (v) => { l.opacity = v; preview(); });
      document.getElementById(`hl-${i}-z`).addEventListener("change", (e) => { l.front = e.target.value === "front"; preview(); });
      if (l.type === "image") {
        bindImageField(`hl-${i}-img`, (v) => { l.image = v; preview(); });
        bindRangeRow2(`hl-${i}-w`, (v) => { l.width = v; preview(); });
      } else {
        document.getElementById(`hl-${i}-text`).addEventListener("input", (e) => { l.text = e.target.value; preview(); });
        bindRangeRow2(`hl-${i}-fs`, (v) => { l.fontSize = v; preview(); });
        bindColorRow(`hl-${i}-color`, (v) => { l.color = v; preview(); });
        document.getElementById(`hl-${i}-weight`).addEventListener("change", (e) => { l.weight = Number(e.target.value); preview(); });
        bindRangeRow2(`hl-${i}-ls`, (v) => { l.letterSpacing = v; preview(); });
      }
    });
    listEl.querySelectorAll(".hero-layer-card").forEach((card, i) =>
      card.querySelectorAll("[data-act]").forEach((b) =>
        b.addEventListener("click", () => {
          const a = b.dataset.act;
          if (a === "del") { if (!confirm("이 레이어를 삭제할까요?")) return; h.layers.splice(i, 1); }
          else if (a === "up" && i > 0) [h.layers[i - 1], h.layers[i]] = [h.layers[i], h.layers[i - 1]];
          else if (a === "down" && i < h.layers.length - 1) [h.layers[i + 1], h.layers[i]] = [h.layers[i], h.layers[i + 1]];
          drawLayers();
          preview();
        })
      )
    );
  };
  drawLayers();
  document.getElementById("hero-layer-add-text").addEventListener("click", () => { h.layers.push(heroLayerDefault("text")); drawLayers(); preview(); });
  document.getElementById("hero-layer-add-image").addEventListener("click", () => { h.layers.push(heroLayerDefault("image")); drawLayers(); preview(); });

  // 미리보기: 패널 안의 모든 입력(배경/글자/색상 등)에 반응
  let raf = 0;
  const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(preview); };
  const onClick = (e) => { if (e.target.closest("[data-dir], .btn")) schedule(); };
  if (el._heroPvOff) el._heroPvOff(); // 다시 그릴 때 이전 리스너 제거
  el.addEventListener("input", schedule);
  el.addEventListener("change", schedule);
  el.addEventListener("click", onClick);
  el._heroPvOff = () => {
    el.removeEventListener("input", schedule);
    el.removeEventListener("change", schedule);
    el.removeEventListener("click", onClick);
    window.removeEventListener("resize", schedule);
  };
  document.getElementById("hero-pv-pin").addEventListener("change", (e) => {
    document.getElementById("hero-pv-card").style.position = e.target.checked ? "sticky" : "static";
  });
  window.addEventListener("resize", schedule);
  // 패널이 처음 보일 때(폭이 0일 수 있음)도 맞추기 위해 사이드바 클릭 시 재계산
  document.querySelectorAll('.side-link[data-panel="hero"]').forEach((b) => b.addEventListener("click", () => setTimeout(preview, 30)));
  preview();
}

function renderHeroPreview(h) {
  const stage = document.getElementById("hero-pv-stage");
  const inner = document.getElementById("hero-pv-inner");
  if (!stage || !inner) return;
  const k = (stage.clientWidth || 420) / 1200;
  inner.style.transform = `scale(${k})`;
  const bg = h.background || {};
  const bgImg = bg.type === "image" ? (bg.images && bg.images[0]) || bg.image : "";
  inner.style.background = bg.type === "color" && bg.color ? bg.color : "#0e0f12";
  inner.style.backgroundImage = bgImg ? `url("${bgImg}")` : "none";
  inner.style.backgroundSize = "cover";
  inner.style.backgroundPosition = "center";

  const font = "'Space Grotesk','Noto Sans KR',sans-serif";
  const pos = (o) => `left:${Number(o.offsetX) || 0}px;top:${Number(o.offsetY) || 0}px`;
  const layers = (h.layers || [])
    .filter((l) => l && l.visible !== false)
    .map((l) => {
      const base = `position:absolute;left:${Number(l.x ?? 50)}%;top:${Number(l.y ?? 50)}%;transform:translate(-50%,-50%) rotate(${Number(l.rotate) || 0}deg);opacity:${(l.opacity ?? 100) / 100};z-index:${l.front === false ? 0 : 3}`;
      if (l.type === "image") {
        if (!l.image) return `<div style="${base};width:${Number(l.width) || 300}px;height:${(Number(l.width) || 300) * 0.6}px;border:2px dashed #666;color:#888;display:flex;align-items:center;justify-content:center;font:20px ${font}">PNG 이미지</div>`;
        return `<img src="${escAttr(l.image)}" alt="" style="${base};width:${Number(l.width) || 300}px;max-width:none;height:auto">`;
      }
      return `<div style="${base};color:${l.color || "#fff"};font-family:${font};font-size:${Number(l.fontSize) || 48}px;font-weight:${l.weight || 700};letter-spacing:${(Number(l.letterSpacing) || 0) / 100}em;line-height:1.1;white-space:pre;text-align:center">${escHtml(l.text || "")}</div>`;
    })
    .join("");
  inner.innerHTML = `
    <div style="position:absolute;inset:0;display:flex;align-items:center;padding:76px 20px 0">
      <div style="position:relative;z-index:1;font-family:${font}">
        <p style="margin:0 0 18px;position:relative;letter-spacing:.3em;font-size:${h.kicker.fontSize}px;color:${h.kicker.color};${pos(h.kicker)}">${escHtml(h.kicker.text)}</p>
        <h1 style="margin:0;position:relative;font-weight:700;line-height:1.02;font-size:${h.title.fontSize}px;color:${h.title.color};${pos(h.title)}">${escHtml(h.title.text).replace(/\n/g, "<br>")}</h1>
        <p style="margin:24px 0 0;position:relative;max-width:46ch;font-size:${h.sub.fontSize}px;color:${h.sub.color};${pos(h.sub)}">${escHtml(h.sub.text)}</p>
      </div>
    </div>${layers}`;
}

/* ==================================================================
   섹션 추가 (제목 + 내용 + 이미지, 모두 가운데 정렬되는 커스텀 섹션)
   ================================================================== */
function renderCustomSectionsPanel() {
  const el = document.getElementById("panel-custom");
  el.innerHTML = `
    <div class="card">
      <h3>새 섹션 추가</h3>
      <p class="field-hint" style="margin-bottom:14px">섹션을 "하나의 큰 이미지(가로 1400px, 가운데 정렬)" 방식과 "여러 개의 썸네일" 방식 중에서 선택해 만들 수 있습니다. 이미지 방식은 클릭하면 아래로 설명이 펼쳐지고(길면 스크롤), 썸네일 방식은 각 항목마다 제목·내용과 함께 모달 확대 또는 URL 링크 중 하나로 연결할 수 있습니다.</p>
      <div class="top-actions">
        <button class="btn btn-primary" id="custom-add-blank">+ 빈 섹션 추가</button>
      </div>
    </div>
    <div id="custom-list"></div>
    ${saveButtonHtml()}
  `;

  const listEl = document.getElementById("custom-list");
  const draw = () => {
    const items = DATA.customSections || [];
    listEl.innerHTML = items
      .map(
        (cs, i) => `
      <div class="card">
        <h3>${i + 1}. ${escHtml(cs.title || "(제목 없음)")}
          <span class="toggle-inline">${toggleSwitchHtml(`custom-enable-${i}`, cs.enabled !== false)}<span>${cs.enabled !== false ? "표시중" : "숨김"}</span></span>
        </h3>
        <div class="radio-group">
          <label><input type="radio" name="custom-mode-${i}" class="custom-mode-in" data-i="${i}" value="image" ${cs.mode !== "thumbnails" ? "checked" : ""}> 하나의 큰 이미지(가로 1400px)</label>
          <label><input type="radio" name="custom-mode-${i}" class="custom-mode-in" data-i="${i}" value="thumbnails" ${cs.mode === "thumbnails" ? "checked" : ""}> 여러 개의 썸네일</label>
        </div>
        <div class="field-row">
          <div class="field" style="flex:2"><label>섹션 제목</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(cs.title)}"></div>
          ${rangeRowHtml2(`custom-titlesize-${i}`, "제목 글자 크기 (px)", cs.titleFontSize || 32, 16, 60)}
        </div>
        <div class="field">${colorRowHtml(`custom-titlecolor-${i}`, "제목 색상", cs.titleColor || "#f3f1ea")}</div>

        <div class="custom-mode-image-fields" data-i="${i}" style="${cs.mode === "thumbnails" ? "display:none" : ""}">
          <div class="field full">
            <label>큰 이미지 (가로 1400px에 맞춰 가운데 정렬로 표시됩니다)</label>
            ${imageFieldHtml(`custom-img-${i}`, cs.image, "가로 1400px 내외", 96)}
          </div>
          <div class="field"><label>클릭 시 아래로 펼쳐지는 설명</label><textarea class="fld-in" data-i="${i}" data-k="content" style="min-height:90px">${escHtml(cs.content)}</textarea></div>
          <div class="field-row">
            ${rangeRowHtml2(`custom-contentsize-${i}`, "설명 글자 크기 (px)", cs.contentFontSize || 15, 10, 26)}
            ${colorRowHtml(`custom-contentcolor-${i}`, "설명 색상", cs.contentColor || "#9a9ba3")}
          </div>
          <p class="field-hint">설명 내용이 길면 자동으로 스크롤이 생겨 끝까지 볼 수 있습니다.</p>
        </div>

        <div class="custom-mode-thumb-fields" data-i="${i}" style="${cs.mode === "thumbnails" ? "" : "display:none"}">
          <div class="field"><label>섹션 소개 문구(선택, 썸네일 목록 위에 표시)</label><textarea class="fld-in" data-i="${i}" data-k="content" style="min-height:60px">${escHtml(cs.content)}</textarea></div>
          <div class="field-row">
            ${rangeRowHtml2(`custom-contentsize-${i}`, "소개 문구 글자 크기 (px)", cs.contentFontSize || 15, 10, 26)}
            ${colorRowHtml(`custom-contentcolor-${i}`, "소개 문구 색상", cs.contentColor || "#9a9ba3")}
          </div>
          <div class="sub-card">
            <div class="sub-card-title">썸네일 목록</div>
            <div class="custom-thumb-list" data-i="${i}"></div>
            <button class="btn btn-sm add-row" data-thumbadd="${i}">+ 썸네일 추가</button>
          </div>
        </div>

        <div class="top-actions" style="margin-top:14px">
          <button class="btn btn-sm" data-dup="${i}">이 섹션 복제해서 추가</button>
          <button class="btn btn-sm btn-danger" data-delcustom="${i}">이 섹션 삭제</button>
        </div>
      </div>`
      )
      .join("");

    items.forEach((cs, i) => {
      document.getElementById(`custom-enable-${i}`).addEventListener("change", (e) => {
        cs.enabled = e.target.checked;
        e.target.closest(".toggle-inline").querySelector("span:last-child").textContent = e.target.checked ? "표시중" : "숨김";
      });
      bindColorRow(`custom-titlecolor-${i}`, (v) => (cs.titleColor = v));
      bindColorRow(`custom-contentcolor-${i}`, (v) => (cs.contentColor = v));
      bindRangeRow2(`custom-titlesize-${i}`, (v) => (cs.titleFontSize = v));
      bindRangeRow2(`custom-contentsize-${i}`, (v) => (cs.contentFontSize = v));
      bindImageField(`custom-img-${i}`, (v) => (cs.image = v));
      drawThumbList(i);
    });

    function drawThumbList(i) {
      const cs = items[i];
      if (!cs.thumbnails) cs.thumbnails = [];
      const thumbListEl = listEl.querySelector(`.custom-thumb-list[data-i="${i}"]`);
      if (!thumbListEl) return;
      const drawThumbs = () => {
        thumbListEl.innerHTML = cs.thumbnails
          .map(
            (t, ti) => `
          <div class="item-card">
            ${imageFieldHtml(`custom-thumb-img-${i}-${ti}`, t.image, "정사각형 500×500 권장", 96)}
            <div class="item-fields">
              <div class="field"><label>제목</label><input type="text" class="thumb-in" data-i="${i}" data-ti="${ti}" data-k="title" value="${escAttr(t.title)}"></div>
              <div class="field"><label>링크 방식</label>
                <select class="thumb-in thumb-linktype" data-i="${i}" data-ti="${ti}" data-k="linkType">
                  <option value="modal" ${t.linkType !== "url" ? "selected" : ""}>모달(이미지 확대)</option>
                  <option value="url" ${t.linkType === "url" ? "selected" : ""}>URL 링크로 이동</option>
                </select>
              </div>
              <div class="field full"><label>내용</label><textarea class="thumb-in" data-i="${i}" data-ti="${ti}" data-k="content">${escHtml(t.content)}</textarea></div>
              <div class="field full thumb-url-field" data-i="${i}" data-ti="${ti}" style="${t.linkType === "url" ? "" : "display:none"}">
                <label>URL 주소</label><input type="text" class="thumb-in" data-i="${i}" data-ti="${ti}" data-k="url" placeholder="https://" value="${escAttr(t.url || "")}">
              </div>
            </div>
            <div class="item-actions"><button class="btn btn-sm btn-danger" data-thumbdel="${i}:${ti}">삭제</button></div>
          </div>`
          )
          .join("");
        cs.thumbnails.forEach((t, ti) => bindImageField(`custom-thumb-img-${i}-${ti}`, (v) => (cs.thumbnails[ti].image = v)));
        thumbListEl.querySelectorAll(".thumb-in").forEach((inp) =>
          inp.addEventListener("input", () => {
            const ti = Number(inp.dataset.ti);
            cs.thumbnails[ti][inp.dataset.k] = inp.value;
            if (inp.dataset.k === "linkType") {
              thumbListEl.querySelectorAll(`.thumb-url-field[data-i="${i}"][data-ti="${ti}"]`).forEach((e) => (e.style.display = inp.value === "url" ? "" : "none"));
            }
          })
        );
        thumbListEl.querySelectorAll("[data-thumbdel]").forEach((b) =>
          b.addEventListener("click", () => {
            const [, ti] = b.dataset.thumbdel.split(":").map(Number);
            cs.thumbnails.splice(ti, 1);
            drawThumbs();
          })
        );
      };
      drawThumbs();
      const addBtn = listEl.querySelector(`[data-thumbadd="${i}"]`);
      if (addBtn) addBtn.addEventListener("click", () => { cs.thumbnails.push({ image: "", title: "새 썸네일", content: "", linkType: "modal", url: "" }); drawThumbs(); });
    }

    listEl.querySelectorAll(".custom-mode-in").forEach((r) =>
      r.addEventListener("change", () => {
        const i = Number(r.dataset.i);
        items[i].mode = r.value;
        draw();
      })
    );
    listEl.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => (items[Number(inp.dataset.i)][inp.dataset.k] = inp.value))
    );
    listEl.querySelectorAll("[data-dup]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.dup);
        const clone = structuredClone(items[i]);
        clone.id = uid("custom");
        clone.title = (clone.title || "새 섹션") + " 사본";
        items.splice(i + 1, 0, clone);
        const orderIdx = DATA.sectionOrder.indexOf(items[i].id);
        DATA.sectionOrder.splice(orderIdx >= 0 ? orderIdx + 1 : DATA.sectionOrder.length, 0, clone.id);
        draw();
        renderOrderPanel();
      })
    );
    listEl.querySelectorAll("[data-delcustom]").forEach((b) =>
      b.addEventListener("click", () => {
        const i = Number(b.dataset.delcustom);
        if (!confirm("이 섹션을 삭제할까요?")) return;
        const removedId = items[i].id;
        items.splice(i, 1);
        DATA.sectionOrder = DATA.sectionOrder.filter((k) => k !== removedId);
        draw();
        renderOrderPanel();
      })
    );
  };
  draw();

  document.getElementById("custom-add-blank").addEventListener("click", () => {
    if (!DATA.customSections) DATA.customSections = [];
    const cs = {
      id: uid("custom"),
      enabled: true,
      mode: "image",
      title: "새 섹션",
      content: "내용을 입력하세요.",
      titleFontSize: 32,
      titleColor: "#f3f1ea",
      contentFontSize: 15,
      contentColor: "#9a9ba3",
      image: "",
      thumbnails: [],
    };
    DATA.customSections.push(cs);
    if (!DATA.sectionOrder) DATA.sectionOrder = [];
    DATA.sectionOrder.push(cs.id);
    draw();
    renderOrderPanel();
  });

  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   공용: 프로그램 아이콘 CSV 필드
   ================================================================== */
function programsFieldHtml(i, programs) {
  return `<div class="field"><label>사용 프로그램(쉼표로 구분: Ps, Ai)</label><input type="text" class="fld-in" data-i="${i}" data-k="programs" data-array="1" value="${escAttr((programs||[]).join(', '))}"></div>`;
}

/* ==================================================================
   EVENT / POPUP
   ================================================================== */
function renderEventPopupPanel() {
  const key = "eventPopup";
  const cfg = DATA[key];
  const el = document.getElementById("panel-event");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "EVENT / POPUP")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>표시 설정</h3>
      ${rangeRowHtml2("ep-thumbsize", "썸네일 크기 (px)", cfg.layout.thumbSize, 100, 700)}
      ${rangeRowHtml2("ep-gap", "썸네일 간격 (px)", cfg.layout.thumbGap, 0, 60)}
      ${rangeRowHtml2("ep-columns", "가로 개수 (0 = 자동)", cfg.layout.columns, 0, 8)}
      ${rangeRowHtml2("ep-titlesize", "제목 글자 크기 (px)", cfg.layout.titleFontSize, 10, 30)}
      ${colorRowHtml("ep-titlecolor", "제목 색상", cfg.layout.titleColor)}
      ${rangeRowHtml2("ep-descsize", "내용(설명) 글자 크기 (px)", cfg.layout.descFontSize, 10, 26)}
      ${colorRowHtml("ep-desccolor", "내용 색상", cfg.layout.descColor)}
    </div>
    <div class="card">
      <h3>탭 버튼 스타일</h3>
      ${rangeRowHtml2("ep-tabsize", "탭 글자 크기 (px)", cfg.tabStyle.fontSize, 10, 20)}
      ${rangeRowHtml2("ep-tabpad", "탭 버튼 크기(상하 여백, px)", cfg.tabStyle.paddingY, 4, 20)}
      ${rangeRowHtml2("ep-tabradius", "탭 버튼 사각형 둥글기 (px, 999=알약형)", cfg.tabStyle.radius, 0, 999)}
      <div class="field-row">
        ${colorRowHtml("ep-tabcolor", "탭 기본 색상", cfg.tabStyle.color)}
        ${colorRowHtml("ep-tabactive", "탭 선택(active) 색상", cfg.tabStyle.activeColor)}
      </div>
    </div>
    <div class="card">
      <h3>카드 목록</h3>
      <div id="list-${key}"></div>
      <button class="btn add-row" id="add-${key}">+ 항목 추가</button>
    </div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  bindRangeRow2("ep-thumbsize", (v) => (cfg.layout.thumbSize = v));
  bindRangeRow2("ep-gap", (v) => (cfg.layout.thumbGap = v));
  bindRangeRow2("ep-columns", (v) => (cfg.layout.columns = v));
  bindRangeRow2("ep-titlesize", (v) => (cfg.layout.titleFontSize = v));
  bindColorRow("ep-titlecolor", (v) => (cfg.layout.titleColor = v));
  bindRangeRow2("ep-descsize", (v) => (cfg.layout.descFontSize = v));
  bindColorRow("ep-desccolor", (v) => (cfg.layout.descColor = v));
  bindRangeRow2("ep-tabsize", (v) => (cfg.tabStyle.fontSize = v));
  bindRangeRow2("ep-tabpad", (v) => (cfg.tabStyle.paddingY = v));
  bindRangeRow2("ep-tabradius", (v) => (cfg.tabStyle.radius = v));
  bindColorRow("ep-tabcolor", (v) => (cfg.tabStyle.color = v));
  bindColorRow("ep-tabactive", (v) => (cfg.tabStyle.activeColor = v));

  const listEl = document.getElementById(`list-${key}`);
  const draw = () => {
    listEl.innerHTML = cfg.items.map((it, i) => `
      <div class="item-card">
        ${imageFieldHtml(`${key}-img-${i}`, it.image, "썸네일 500×500", 96)}
        <div class="item-fields">
          <div class="field"><label>제목</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(it.title)}"></div>
          <div class="field"><label>카테고리</label>
            <select class="fld-in" data-i="${i}" data-k="category">
              ${cfg.categories.filter((c) => c !== "ALL").map((c) => `<option value="${c}" ${c === it.category ? "selected" : ""}>${c}</option>`).join("")}
            </select>
          </div>
          <div class="field full"><label>내용(설명)</label><textarea class="fld-in" data-i="${i}" data-k="description">${escHtml(it.description)}</textarea></div>
          <div class="field full">
            <label>확대 모달용 이미지 (썸네일과 다른 이미지 지정 가능)</label>
            ${imageFieldHtml(`${key}-modal-${i}`, it.modalImage, "1100×520", 96)}
          </div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`).join("");
    cfg.items.forEach((it, i) => {
      bindImageField(`${key}-img-${i}`, (val) => (cfg.items[i].image = val));
      bindImageField(`${key}-modal-${i}`, (val) => (cfg.items[i].modalImage = val));
    });
    listEl.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => (cfg.items[Number(inp.dataset.i)][inp.dataset.k] = inp.value))
    );
    listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { cfg.items.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById(`add-${key}`).addEventListener("click", () => {
    cfg.items.push({ id: uid(key), category: cfg.categories[1] || "TYPOGRAPHY", image: "", modalImage: "", title: "새 항목", description: "" });
    draw();
  });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   HORIZONTAL BANNER
   ================================================================== */
function renderHorizontalBannerPanel() {
  const key = "horizontalBanner";
  const cfg = DATA[key];
  const el = document.getElementById("panel-hbanner");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "HORIZONTAL BANNER")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>표시 설정</h3>
      <p class="field-hint" style="margin-bottom:10px">원본 이미지는 1920×600 비율로 제작하며, 아래 너비에 맞춰 비율이 유지된 채로 표시됩니다.</p>
      ${rangeRowHtml2("hb-width", "썸네일 너비 (px)", cfg.layout.thumbWidth, 200, 900)}
      ${rangeRowHtml2("hb-gap", "썸네일 간격 (px)", cfg.layout.gap, 0, 60)}
      ${rangeRowHtml2("hb-speed", "흐르는 속도 (초, 클수록 느림)", cfg.layout.speed, 10, 90)}
    </div>
    <div class="card"><h3>위쪽 행 (우 → 좌)</h3><div id="hb-top-list"></div><button class="btn add-row" id="hb-top-add">+ 항목 추가</button></div>
    <div class="card">
      <h3>아래쪽 행 (좌 → 우)
        <span class="toggle-inline">${toggleSwitchHtml("hb-bottom-enable", cfg.bottomRowEnabled)}<span>${cfg.bottomRowEnabled ? "사용" : "미사용"}</span></span>
      </h3>
      <div id="hb-bottom-list"></div><button class="btn add-row" id="hb-bottom-add">+ 항목 추가</button>
    </div>
    <div class="card">
      <h3>세 번째 행 (우 → 좌)
        <span class="toggle-inline">${toggleSwitchHtml("hb-row3-enable", cfg.row3Enabled)}<span>${cfg.row3Enabled ? "사용" : "미사용"}</span></span>
      </h3>
      <p class="field-hint" style="margin-bottom:10px">위쪽 행과 같은 방향(우 → 좌)으로 흐르는 배너 행을 한 줄 더 추가합니다.</p>
      <div id="hb-row3-list"></div><button class="btn add-row" id="hb-row3-add">+ 항목 추가</button>
    </div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  bindRangeRow2("hb-width", (v) => (cfg.layout.thumbWidth = v));
  bindRangeRow2("hb-gap", (v) => (cfg.layout.gap = v));
  bindRangeRow2("hb-speed", (v) => (cfg.layout.speed = v));
  const bottomEnableCb = document.getElementById("hb-bottom-enable");
  bottomEnableCb.addEventListener("change", () => {
    cfg.bottomRowEnabled = bottomEnableCb.checked;
    bottomEnableCb.closest(".toggle-inline").querySelector("span:last-child").textContent = bottomEnableCb.checked ? "사용" : "미사용";
  });
  const row3EnableCb = document.getElementById("hb-row3-enable");
  row3EnableCb.addEventListener("change", () => {
    cfg.row3Enabled = row3EnableCb.checked;
    row3EnableCb.closest(".toggle-inline").querySelector("span:last-child").textContent = row3EnableCb.checked ? "사용" : "미사용";
  });

  const drawRow = (rowKey, listElId) => {
    const listEl = document.getElementById(listElId);
    const draw = () => {
      const items = cfg[rowKey];
      listEl.innerHTML = items.map((it, i) => `
        <div class="item-card">
          ${imageFieldHtml(`hb-${rowKey}-img-${i}`, it.image, "1920×600", 96)}
          <div class="item-fields">
            <div class="field full"><label>제목</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(it.title)}"></div>
            <div class="field full">
              <label>확대 모달용 이미지</label>
              ${imageFieldHtml(`hb-${rowKey}-modal-${i}`, it.modalImage, "1700×800", 96)}
            </div>
          </div>
          <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
        </div>`).join("");
      items.forEach((it, i) => {
        bindImageField(`hb-${rowKey}-img-${i}`, (val) => (items[i].image = val));
        bindImageField(`hb-${rowKey}-modal-${i}`, (val) => (items[i].modalImage = val));
      });
      listEl.querySelectorAll(".fld-in").forEach((inp) => inp.addEventListener("input", () => (items[Number(inp.dataset.i)][inp.dataset.k] = inp.value)));
      listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { items.splice(Number(b.dataset.del), 1); draw(); }));
    };
    draw();
    return draw;
  };
  const redrawTop = drawRow("topRow", "hb-top-list");
  const redrawBottom = drawRow("bottomRow", "hb-bottom-list");
  const redrawRow3 = drawRow("row3", "hb-row3-list");
  document.getElementById("hb-top-add").addEventListener("click", () => { cfg.topRow.push({ id: uid("hb"), image: "", modalImage: "", title: "새 배너" }); redrawTop(); });
  document.getElementById("hb-bottom-add").addEventListener("click", () => { cfg.bottomRow.push({ id: uid("hb"), image: "", modalImage: "", title: "새 배너" }); redrawBottom(); });
  document.getElementById("hb-row3-add").addEventListener("click", () => { cfg.row3.push({ id: uid("hb"), image: "", modalImage: "", title: "새 배너" }); redrawRow3(); });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   VERTICAL BANNER
   ================================================================== */
function renderVerticalBannerPanel() {
  const key = "verticalBanner";
  const cfg = DATA[key];
  const el = document.getElementById("panel-vbanner");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "VERTICAL BANNER")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>표시 설정</h3>
      ${rangeRowHtml2("vb-columns", "가로 썸네일 개수", cfg.layout.columns, 2, 10)}
      ${rangeRowHtml2("vb-thumbsize", "썸네일 크기 (px)", cfg.layout.thumbSize, 100, 400)}
      ${rangeRowHtml2("vb-gap", "썸네일 간격 (px)", cfg.layout.gap, 0, 60)}
    </div>
    <div class="card"><h3>배너 목록</h3><div id="list-${key}"></div><button class="btn add-row" id="add-${key}">+ 항목 추가</button></div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  bindRangeRow2("vb-columns", (v) => (cfg.layout.columns = v));
  bindRangeRow2("vb-thumbsize", (v) => (cfg.layout.thumbSize = v));
  bindRangeRow2("vb-gap", (v) => (cfg.layout.gap = v));

  const listEl = document.getElementById(`list-${key}`);
  const draw = () => {
    listEl.innerHTML = cfg.items.map((it, i) => `
      <div class="item-card">
        ${imageFieldHtml(`${key}-img-${i}`, it.image, "500×500", 96)}
        <div class="item-fields">
          <div class="field full"><label>제목</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(it.title)}"></div>
          <div class="field full"><label>확대 모달용 이미지</label>${imageFieldHtml(`${key}-modal-${i}`, it.modalImage, "1100×520", 96)}</div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`).join("");
    cfg.items.forEach((it, i) => {
      bindImageField(`${key}-img-${i}`, (val) => (cfg.items[i].image = val));
      bindImageField(`${key}-modal-${i}`, (val) => (cfg.items[i].modalImage = val));
    });
    listEl.querySelectorAll(".fld-in").forEach((inp) => inp.addEventListener("input", () => (cfg.items[Number(inp.dataset.i)][inp.dataset.k] = inp.value)));
    listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { cfg.items.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById(`add-${key}`).addEventListener("click", () => { cfg.items.push({ id: uid(key), image: "", modalImage: "", title: "새 배너" }); draw(); });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   DETAIL PAGE
   ================================================================== */
function renderDetailPagePanel() {
  const key = "detailPage";
  const cfg = DATA[key];
  const el = document.getElementById("panel-detail");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "DETAIL PAGE")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>표시 설정</h3>
      ${rangeRowHtml2("dp-thumbsize", "썸네일 크기 (px)", cfg.layout.thumbSize, 120, 700)}
      ${rangeRowHtml2("dp-gap", "썸네일 간격 (px)", cfg.layout.gap, 0, 60)}
      ${rangeRowHtml2("dp-speed", "자동 슬라이드 속도 (클수록 빠름)", cfg.layout.speed, 0.1, 3, 0.1)}
      ${rangeRowHtml2("dp-detailwidth", "클릭 시 상세 이미지 가로 크기 (px)", cfg.detail.imageWidth, 400, 1200)}
    </div>
    <div class="card">
      <h3>제목 · 내용 텍스트 스타일</h3>
      <div class="field-row">
        ${rangeRowHtml2("dp-titlesize", "제목 글자 크기 (px)", cfg.style.titleFontSize, 10, 30)}
        ${colorRowHtml("dp-titlecolor", "제목 색상", cfg.style.titleColor)}
      </div>
      <div class="field-row">
        ${rangeRowHtml2("dp-descsize", "내용 글자 크기 (px)", cfg.style.descFontSize, 10, 26)}
        ${colorRowHtml("dp-desccolor", "내용 색상", cfg.style.descColor)}
      </div>
      <p class="field-hint">사용 프로그램 아이콘(Ps, Ai 등)은 제목 오른쪽에 자동 배치되며, 각 프로그램 고유 브랜드 색상으로 표시됩니다.</p>
    </div>
    <div class="card"><h3>상세페이지 목록</h3><div id="list-${key}"></div><button class="btn add-row" id="add-${key}">+ 항목 추가</button></div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  bindRangeRow2("dp-thumbsize", (v) => (cfg.layout.thumbSize = v));
  bindRangeRow2("dp-gap", (v) => (cfg.layout.gap = v));
  bindRangeRow2("dp-speed", (v) => (cfg.layout.speed = v));
  bindRangeRow2("dp-detailwidth", (v) => (cfg.detail.imageWidth = v));
  bindRangeRow2("dp-titlesize", (v) => (cfg.style.titleFontSize = v));
  bindColorRow("dp-titlecolor", (v) => (cfg.style.titleColor = v));
  bindRangeRow2("dp-descsize", (v) => (cfg.style.descFontSize = v));
  bindColorRow("dp-desccolor", (v) => (cfg.style.descColor = v));

  const listEl = document.getElementById(`list-${key}`);
  const draw = () => {
    listEl.innerHTML = cfg.items.map((it, i) => `
      <div class="item-card">
        ${imageFieldHtml(`${key}-img-${i}`, it.image, "썸네일 500×500", 96)}
        <div class="item-fields">
          <div class="field"><label>제목</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(it.title)}"></div>
          ${programsFieldHtml(i, it.programs)}
          <div class="field full"><label>설명</label><textarea class="fld-in" data-i="${i}" data-k="description">${escHtml(it.description)}</textarea></div>
          <div class="field full"><label>확대 상세 이미지 (클릭 시 표시, 가로 ${cfg.detail.imageWidth}px)</label>${imageFieldWideHtml(`${key}-detail-${i}`, it.detailImage, `가로 ${cfg.detail.imageWidth}px`, 2)}</div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`).join("");
    cfg.items.forEach((it, i) => {
      bindImageField(`${key}-img-${i}`, (val) => (cfg.items[i].image = val));
      bindImageFieldWide(`${key}-detail-${i}`, (val) => (cfg.items[i].detailImage = val), 2);
    });
    listEl.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.i);
        if (inp.dataset.array === "1") cfg.items[i][inp.dataset.k] = inp.value.split(",").map((s) => s.trim()).filter(Boolean);
        else cfg.items[i][inp.dataset.k] = inp.value;
      })
    );
    listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { cfg.items.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById(`add-${key}`).addEventListener("click", () => { cfg.items.push({ id: uid(key), image: "", title: "새 상세페이지", description: "", programs: [], detailImage: "" }); draw(); });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   LANDING PAGE (1줄 = 1작업)
   ================================================================== */
function linkFieldsHtml(prefix, btn) {
  btn = btn || { label: "", type: "url", value: "" };
  const mediaType = btn.expandMediaType || "image";
  return `
    <div class="sub-card">
      <div class="sub-card-title">${prefix.includes("b1") ? "버튼 1" : "버튼 2"}</div>
      <div class="field-row">
        <div class="field"><label>버튼 이름</label><input type="text" class="lnk-in" data-p="${prefix}" data-k="label" value="${escAttr(btn.label)}"></div>
        <div class="field"><label>링크 방식</label>
          <select class="lnk-in lnk-type" data-p="${prefix}" data-k="type">
            <option value="url" ${btn.type === "url" ? "selected" : ""}>절대주소(URL)</option>
            <option value="pdf" ${btn.type === "pdf" ? "selected" : ""}>PDF 파일 업로드 (새 탭에서 열기)</option>
            <option value="anchor" ${btn.type === "anchor" ? "selected" : ""}>페이지 내 책갈피(섹션 이동)</option>
            <option value="expand" ${btn.type === "expand" ? "selected" : ""}>DETAIL PAGE처럼 아래쪽에 펼쳐서 표시</option>
          </select>
        </div>
      </div>
      <div class="lnk-value-url" data-p="${prefix}" style="${btn.type === "url" ? "" : "display:none"}">
        <div class="field"><label>URL 주소</label><input type="text" class="lnk-in" data-p="${prefix}" data-k="value" placeholder="https://" value="${btn.type === "url" ? escAttr(btn.value) : ""}"></div>
      </div>
      <div class="lnk-value-anchor" data-p="${prefix}" style="${btn.type === "anchor" ? "" : "display:none"}">
        <div class="field"><label>이동할 섹션 ID (예: skills, event-popup)</label><input type="text" class="lnk-in" data-p="${prefix}" data-k="value" value="${btn.type === "anchor" ? escAttr(btn.value) : ""}"></div>
      </div>
      <div class="lnk-value-pdf" data-p="${prefix}" style="${btn.type === "pdf" ? "" : "display:none"}">
        <label class="file-btn" style="width:140px"><span class="pdf-btnlabel" data-p="${prefix}">PDF 선택</span><input type="file" accept="application/pdf" class="lnk-pdf-input" data-p="${prefix}"></label>
        <p class="field-hint">${btn.type === "pdf" && btn.value ? "PDF 파일이 등록되어 있습니다." : "선택한 PDF는 새 탭에서 열립니다."}</p>
      </div>
      <div class="lnk-value-expand" data-p="${prefix}" style="${btn.type === "expand" ? "" : "display:none"}">
        <p class="field-hint" style="margin-bottom:10px">버튼을 클릭하면 이 작업 줄 아래로 내용이 펼쳐집니다. 내용이 길면 자동으로 스크롤이 생깁니다.</p>
        <div class="radio-group">
          <label><input type="radio" name="expand-media-${prefix}" class="lnk-expand-media" data-p="${prefix}" value="image" ${mediaType === "image" ? "checked" : ""}> 이미지로 표시</label>
          <label><input type="radio" name="expand-media-${prefix}" class="lnk-expand-media" data-p="${prefix}" value="pdf" ${mediaType === "pdf" ? "checked" : ""}> PDF로 표시(내장)</label>
        </div>
        <div class="lnk-expand-image-wrap" data-p="${prefix}" style="${mediaType === "image" ? "" : "display:none"}">
          ${imageFieldHtml(`lnk-expand-img-${prefix}`, mediaType === "image" ? btn.value : "", "세로로 길어도 스크롤로 전체 확인 가능", 96)}
        </div>
        <div class="lnk-expand-pdf-wrap" data-p="${prefix}" style="${mediaType === "pdf" ? "" : "display:none"}">
          <label class="file-btn" style="width:140px"><span class="expandpdf-btnlabel" data-p="${prefix}">PDF 선택</span><input type="file" accept="application/pdf" class="lnk-expandpdf-input" data-p="${prefix}"></label>
          <p class="field-hint">${mediaType === "pdf" && btn.value ? "PDF 파일이 등록되어 있습니다." : "2MB 미만 PDF만 업로드됩니다."}</p>
        </div>
      </div>
    </div>`;
}
function parseLinkPrefix(prefix) {
  // prefix 형식: "b1-<index>" 또는 "b2-<index>"
  const m = prefix.match(/^(b1|b2)-(\d+)$/);
  return { btnKey: m[1] === "b1" ? "button1" : "button2", index: Number(m[2]) };
}
function bindLinkFields(root, items) {
  root.querySelectorAll(".lnk-in").forEach((inp) => {
    inp.addEventListener("input", () => {
      const { btnKey, index } = parseLinkPrefix(inp.dataset.p);
      items[index][btnKey][inp.dataset.k] = inp.value;
      if (inp.dataset.k === "type") {
        root.querySelectorAll(`.lnk-value-url[data-p="${inp.dataset.p}"]`).forEach((e) => (e.style.display = inp.value === "url" ? "" : "none"));
        root.querySelectorAll(`.lnk-value-anchor[data-p="${inp.dataset.p}"]`).forEach((e) => (e.style.display = inp.value === "anchor" ? "" : "none"));
        root.querySelectorAll(`.lnk-value-pdf[data-p="${inp.dataset.p}"]`).forEach((e) => (e.style.display = inp.value === "pdf" ? "" : "none"));
        root.querySelectorAll(`.lnk-value-expand[data-p="${inp.dataset.p}"]`).forEach((e) => (e.style.display = inp.value === "expand" ? "" : "none"));
      }
    });
  });
  root.querySelectorAll(".lnk-pdf-input").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const file = inp.files[0];
      if (!file) return;
      const label = root.querySelector(`.pdf-btnlabel[data-p="${inp.dataset.p}"]`);
      label.textContent = "업로드중…";
      const dataUrl = await readFileAsDataUrl(file);
      const { btnKey, index } = parseLinkPrefix(inp.dataset.p);
      items[index][btnKey].value = dataUrl;
      items[index][btnKey].type = "pdf";
      label.textContent = "PDF 선택됨 ✓";
    });
  });
  root.querySelectorAll(".lnk-expand-media").forEach((r) =>
    r.addEventListener("change", () => {
      const { btnKey, index } = parseLinkPrefix(r.dataset.p);
      items[index][btnKey].expandMediaType = r.value;
      root.querySelectorAll(`.lnk-expand-image-wrap[data-p="${r.dataset.p}"]`).forEach((e) => (e.style.display = r.value === "image" ? "" : "none"));
      root.querySelectorAll(`.lnk-expand-pdf-wrap[data-p="${r.dataset.p}"]`).forEach((e) => (e.style.display = r.value === "pdf" ? "" : "none"));
    })
  );
  root.querySelectorAll(".lnk-expandpdf-input").forEach((inp) => {
    inp.addEventListener("change", async () => {
      const file = inp.files[0];
      if (!file) return;
      const maxBytes = 2 * 1024 * 1024;
      if (file.size > maxBytes) {
        alert(`PDF 용량이 2MB를 초과합니다 (현재 ${(file.size / 1024 / 1024).toFixed(1)}MB). 더 작은 파일을 사용해 주세요.`);
        inp.value = "";
        return;
      }
      const label = root.querySelector(`.expandpdf-btnlabel[data-p="${inp.dataset.p}"]`);
      label.textContent = "업로드중…";
      const dataUrl = await readFileAsDataUrl(file);
      const { btnKey, index } = parseLinkPrefix(inp.dataset.p);
      items[index][btnKey].value = dataUrl;
      items[index][btnKey].expandMediaType = "pdf";
      label.textContent = "PDF 선택됨 ✓";
    });
  });
  // "펼쳐서 표시"용 이미지 필드 바인딩 (imageFieldHtml의 표준 id 규칙: lnk-expand-img-<prefix>)
  items.forEach((it, index) => {
    ["button1", "button2"].forEach((btnKey, bi) => {
      const prefix = `${bi === 0 ? "b1" : "b2"}-${index}`;
      bindImageField(`lnk-expand-img-${prefix}`, (v) => {
        if (!it[btnKey]) return;
        it[btnKey].value = v;
        it[btnKey].expandMediaType = "image";
      });
    });
  });
}

function renderLandingPagePanel() {
  const key = "landingPage";
  const cfg = DATA[key];
  const st = cfg.style;
  const el = document.getElementById("panel-landing");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "LANDING PAGE")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>이미지 · 간격 설정</h3>
      ${rangeRowHtml2("lp-imgratio", "이미지 영역 비율 (%)", cfg.layout.imageRatio, 25, 70)}
      ${rangeRowHtml2("lp-rowgap", "작업과 작업 사이 간격 (px)", cfg.layout.rowGap, 0, 120)}
      ${rangeRowHtml2("lp-itemgap", "이미지-텍스트 사이 간격 (px)", cfg.layout.itemGap, 10, 100)}
    </div>
    <div class="card">
      <h3>텍스트/버튼 스타일</h3>
      <div class="field-row">
        ${rangeRowHtml2("lp-titlesize", "제목 글자 크기 (px)", st.titleFontSize, 12, 36)}
        ${colorRowHtml("lp-titlecolor", "제목 색상", st.titleColor)}
      </div>
      <div class="field-row">
        ${rangeRowHtml2("lp-descsize", "내용 글자 크기 (px)", st.descFontSize, 10, 26)}
        ${colorRowHtml("lp-desccolor", "내용 색상", st.descColor)}
      </div>
      <div class="field-row">
        ${rangeRowHtml2("lp-btnsize", "버튼 글자 크기 (px)", st.btnFontSize, 10, 22)}
        ${colorRowHtml("lp-btncolor", "버튼 배경색", st.btnColor)}
        ${colorRowHtml("lp-btntextcolor", "버튼 글자색", st.btnTextColor)}
      </div>
    </div>
    <div class="card"><h3>작업 목록 (한 줄 = 한 작업, 위에서부터 랜딩1 → 랜딩2 순서로 표시)</h3><div id="list-${key}"></div><button class="btn add-row" id="add-${key}">+ 작업 추가</button></div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  bindRangeRow2("lp-imgratio", (v) => (cfg.layout.imageRatio = v));
  bindRangeRow2("lp-rowgap", (v) => (cfg.layout.rowGap = v));
  bindRangeRow2("lp-itemgap", (v) => (cfg.layout.itemGap = v));
  bindRangeRow2("lp-titlesize", (v) => (st.titleFontSize = v));
  bindColorRow("lp-titlecolor", (v) => (st.titleColor = v));
  bindRangeRow2("lp-descsize", (v) => (st.descFontSize = v));
  bindColorRow("lp-desccolor", (v) => (st.descColor = v));
  bindRangeRow2("lp-btnsize", (v) => (st.btnFontSize = v));
  bindColorRow("lp-btncolor", (v) => (st.btnColor = v));
  bindColorRow("lp-btntextcolor", (v) => (st.btnTextColor = v));

  const listEl = document.getElementById(`list-${key}`);
  const draw = () => {
    listEl.innerHTML = cfg.items.map((it, i) => `
      <div class="item-card">
        ${imageFieldHtml(`${key}-img-${i}`, it.image, "700×500", 96)}
        <div class="item-fields">
          <div class="field full"><label>제목 (랜딩 ${i + 1})</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(it.title)}"></div>
          ${programsFieldHtml(i, it.programs)}
          <div class="field full"><label>내용</label><textarea class="fld-in" data-i="${i}" data-k="description">${escHtml(it.description)}</textarea></div>
          <div class="field full">${linkFieldsHtml(`b1-${i}`, it.button1)}</div>
          <div class="field full">${linkFieldsHtml(`b2-${i}`, it.button2)}</div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`).join("");
    cfg.items.forEach((it, i) => bindImageField(`${key}-img-${i}`, (val) => (cfg.items[i].image = val)));
    listEl.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.i);
        if (inp.dataset.array === "1") cfg.items[i][inp.dataset.k] = inp.value.split(",").map((s) => s.trim()).filter(Boolean);
        else cfg.items[i][inp.dataset.k] = inp.value;
      })
    );
    bindLinkFields(listEl, cfg.items);
    listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { cfg.items.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById(`add-${key}`).addEventListener("click", () => {
    cfg.items.push({ id: uid(key), image: "", title: "새 랜딩페이지", description: "", programs: [],
      button1: { label: "html/css", type: "url", value: "#" }, button2: { label: "project", type: "url", value: "#" } });
    draw();
  });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   ILLUSTRATOR (1줄 = 1작업)
   ================================================================== */
function renderIllustratorPanel() {
  const key = "illustrator";
  const cfg = DATA[key];
  const st = cfg.style;
  const el = document.getElementById("panel-illustrator");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "ILLUSTRATOR")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>다단 설정 · 이미지 사각형 크기</h3>
      ${rangeRowHtml2("il-columns", "한 줄에 표시할 작업 개수 (다단: 1 ~ 6단)", cfg.layout.columns || 1, 1, 6)}
      <p class="field-hint" style="margin:-8px 0 14px">1단 = 기존처럼 왼쪽 이미지 / 오른쪽 글 배치, 2단 이상 = 카드형(이미지 위, 글 아래)으로 여러 개가 가로로 나란히 표시됩니다. 모바일에서는 자동으로 2단 → 1단으로 줄어듭니다.</p>
      <div id="il-single-wrap">${rangeRowHtml2("il-imgratio", "[1단] 이미지 영역 비율 (줄 전체 폭 대비 %)", cfg.layout.imageRatio, 25, 70)}</div>
      <div id="il-multi-wrap" class="field-row">
        ${rangeRowHtml2("il-thumbwidth", "[다단] 이미지 사각형 가로 크기 (카드 폭 대비 %)", cfg.layout.thumbWidth ?? 100, 30, 100)}
        ${rangeRowHtml2("il-colgap", "[다단] 카드 사이 가로 간격 (px)", cfg.layout.colGap ?? 24, 0, 120)}
      </div>
      ${rangeRowHtml2("il-thumbratio", "이미지 사각형 세로 비율 (가로 대비 %, 100 = 정사각형, 60 = 납작한 가로형, 140 = 세로형)", cfg.layout.thumbRatio ?? 100, 40, 160)}
    </div>
    <div class="card">
      <h3>레이아웃 미리보기</h3>
      <div id="il-pv"></div>
      <p class="field-hint" style="margin-top:8px">현재 등록된 작업 이미지로 보여주는 대략적인 배치입니다.</p>
    </div>
    <div class="card">
      <h3>간격 설정</h3>
      ${rangeRowHtml2("il-rowgap", "작업과 작업 사이 세로 간격 (px)", cfg.layout.rowGap, 0, 120)}
      ${rangeRowHtml2("il-itemgap", "이미지-텍스트 사이 간격 (px)", cfg.layout.itemGap, 10, 100)}
    </div>
    <div class="card">
      <h3>텍스트 스타일</h3>
      <div class="field-row">
        ${rangeRowHtml2("il-titlesize", "제목 글자 크기 (px)", st.titleFontSize, 12, 36)}
        ${colorRowHtml("il-titlecolor", "제목 색상", st.titleColor)}
      </div>
      <div class="field-row">
        ${rangeRowHtml2("il-descsize", "내용 글자 크기 (px)", st.descFontSize, 10, 26)}
        ${colorRowHtml("il-desccolor", "내용 색상", st.descColor)}
      </div>
    </div>
    <div class="card"><h3>작업 목록 (한 줄 = 한 작업, 위에서부터 일러스트1 → 일러스트2 순서로 표시)</h3><div id="list-${key}"></div><button class="btn add-row" id="add-${key}">+ 작업 추가</button></div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  const ilToggle = () => {
    const multi = (cfg.layout.columns || 1) > 1;
    document.getElementById("il-single-wrap").style.display = multi ? "none" : "";
    document.getElementById("il-multi-wrap").style.display = multi ? "" : "none";
  };
  bindRangeRow2("il-columns", (v) => { cfg.layout.columns = v; ilToggle(); });
  bindRangeRow2("il-thumbwidth", (v) => (cfg.layout.thumbWidth = v));
  bindRangeRow2("il-colgap", (v) => (cfg.layout.colGap = v));
  bindRangeRow2("il-thumbratio", (v) => (cfg.layout.thumbRatio = v));
  ilToggle();
  bindRangeRow2("il-imgratio", (v) => (cfg.layout.imageRatio = v));
  bindRangeRow2("il-rowgap", (v) => (cfg.layout.rowGap = v));
  bindRangeRow2("il-itemgap", (v) => (cfg.layout.itemGap = v));
  bindRangeRow2("il-titlesize", (v) => (st.titleFontSize = v));
  bindColorRow("il-titlecolor", (v) => (st.titleColor = v));
  bindRangeRow2("il-descsize", (v) => (st.descFontSize = v));
  bindColorRow("il-desccolor", (v) => (st.descColor = v));

  const listEl = document.getElementById(`list-${key}`);
  const draw = () => {
    listEl.innerHTML = cfg.items.map((it, i) => `
      <div class="item-card">
        ${imageFieldHtml(`${key}-img-${i}`, it.image, "700×500 (또는 정사각형)", 96)}
        <div class="item-fields">
          <div class="field full"><label>제목 (일러스트 ${i + 1})</label><input type="text" class="fld-in" data-i="${i}" data-k="title" value="${escAttr(it.title)}"></div>
          ${programsFieldHtml(i, it.programs)}
          <div class="field full"><label>내용(짧은 소개 문구, 목록에 항상 표시)</label><textarea class="fld-in" data-i="${i}" data-k="description">${escHtml(it.description)}</textarea></div>
          <div class="field full">${illustratorSubImagesHtml(i, it.subImages)}</div>
          <div class="field full">${illustratorExpandFieldsHtml(i, it.expand)}</div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`).join("");
    cfg.items.forEach((it, i) => bindImageField(`${key}-img-${i}`, (val) => (cfg.items[i].image = val)));
    listEl.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => {
        const i = Number(inp.dataset.i);
        if (inp.dataset.array === "1") cfg.items[i][inp.dataset.k] = inp.value.split(",").map((s) => s.trim()).filter(Boolean);
        else cfg.items[i][inp.dataset.k] = inp.value;
      })
    );
    listEl.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { cfg.items.splice(Number(b.dataset.del), 1); draw(); }));
    bindIllustratorExpand(listEl, cfg.items);
    bindIllustratorSubImages(listEl, cfg.items, draw);
  };
  draw();
  const ilPv = () => updateIllustratorPreview(cfg);
  const ilSched = () => requestAnimationFrame(ilPv);
  if (el._ilPvOff) el._ilPvOff(); // 다시 그릴 때 이전 리스너 제거
  el.addEventListener("input", ilSched);
  el.addEventListener("change", ilSched);
  window.addEventListener("resize", ilSched);
  el._ilPvOff = () => {
    el.removeEventListener("input", ilSched);
    el.removeEventListener("change", ilSched);
    window.removeEventListener("resize", ilSched);
  };
  document.querySelectorAll('.side-link[data-panel="illustrator"]').forEach((b) => b.addEventListener("click", () => setTimeout(ilPv, 30)));
  ilPv();
  document.getElementById(`add-${key}`).addEventListener("click", () => {
    cfg.items.push({ id: uid(key), image: "", title: "새 일러스트", description: "", programs: [], subImages: [], expand: { type: "text", text: "", image: "" } });
    draw();
  });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* 일러스트 다단 레이아웃 미리보기 (실제 사이트 CSS 규칙을 축소해서 흉내냅니다) */
function updateIllustratorPreview(cfg) {
  const box = document.getElementById("il-pv");
  if (!box) return;
  const L = cfg.layout;
  const cols = Math.max(1, Math.min(6, Number(L.columns) || 1));
  const k = Math.min(1, (box.clientWidth || 700) / 1360); // 실제 사이트 폭(약 1360px) 대비 축소 비율
  const ratio = Math.max(10, Number(L.thumbRatio) || 100);
  const count = Math.min(Math.max(cfg.items.length, cols), cols * 2);
  const gapRow = (L.rowGap ?? 40) * k, gapItem = (L.itemGap ?? 40) * k, gapCol = (L.colGap ?? 24) * k;
  const thumb = (i, w) => {
    const src = cfg.items[i] && cfg.items[i].image;
    return `<div style="position:relative;width:${w}%;padding-top:${(w * ratio) / 100}%;border-radius:4px;background:#d9dce3 ${src ? `url('${escAttr(src)}') center/cover` : ""}"></div>`;
  };
  const lines = `<div style="height:7px;width:55%;background:#c3c7d1;border-radius:3px;margin:6px 0"></div><div style="height:5px;width:85%;background:#e0e2e8;border-radius:3px;margin:4px 0"></div><div style="height:5px;width:70%;background:#e0e2e8;border-radius:3px"></div>`;
  let html;
  if (cols === 1) {
    const r = L.imageRatio ?? 46;
    html = `<div style="display:flex;flex-direction:column;gap:${gapRow}px">` + Array.from({ length: count }, (_, i) =>
      `<div style="display:grid;grid-template-columns:${r}% 1fr;gap:${gapItem}px;align-items:start">${thumb(i, 100)}<div>${lines}</div></div>`).join("") + `</div>`;
  } else {
    const w = L.thumbWidth ?? 100;
    html = `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));column-gap:${gapCol}px;row-gap:${gapRow}px;align-items:start">` + Array.from({ length: count }, (_, i) =>
      `<div style="display:flex;flex-direction:column;gap:${gapItem}px">${thumb(i, w)}<div>${lines}</div></div>`).join("") + `</div>`;
  }
  box.innerHTML = `<div style="background:#16171c;border-radius:8px;padding:${18 * k + 6}px;overflow:hidden">${html.replace(/#c3c7d1/g, "#4a4d5a").replace(/#e0e2e8/g, "#33353f").replace(/#d9dce3/g, "#2a2c35")}</div>`;
}

/* 일러스트: 아래쪽에 표시되는 작은 납작한 보조 이미지(최대 5장 권장) */
function illustratorSubImagesHtml(i, subImagesRaw) {
  const subImages = subImagesRaw || [];
  return `
    <div class="sub-card">
      <div class="sub-card-title">아래쪽에 작게 표시할 보조 이미지 (납작한 직사각형, 3장 정도 권장)</div>
      <div class="il-subimg-list" data-i="${i}">
        ${subImages
          .map(
            (src, si) => `
          <div class="item-card" style="align-items:flex-start">
            <div class="item-fields" style="grid-template-columns:1fr">
              <div class="field full">${imageFieldHtml(`il-subimg-${i}-${si}`, src, "가로 240×세로 140px 내외(납작한 비율)", 96)}</div>
            </div>
            <div class="item-actions"><button class="btn btn-sm btn-danger" data-subdel="${i}:${si}">삭제</button></div>
          </div>`
          )
          .join("")}
      </div>
      <button class="btn btn-sm add-row" data-subadd="${i}">+ 보조 이미지 추가</button>
    </div>`;
}
function bindIllustratorSubImages(listEl, items, redrawParent) {
  items.forEach((it, i) => {
    (it.subImages || []).forEach((src, si) => {
      bindImageField(`il-subimg-${i}-${si}`, (v) => { if (!items[i].subImages) items[i].subImages = []; items[i].subImages[si] = v; });
    });
  });
  listEl.querySelectorAll("[data-subadd]").forEach((b) =>
    b.addEventListener("click", () => {
      const i = Number(b.dataset.subadd);
      if (!items[i].subImages) items[i].subImages = [];
      items[i].subImages.push("");
      redrawParent();
    })
  );
  listEl.querySelectorAll("[data-subdel]").forEach((b) =>
    b.addEventListener("click", () => {
      const [i, si] = b.dataset.subdel.split(":").map(Number);
      items[i].subImages.splice(si, 1);
      redrawParent();
    })
  );
}

/* 일러스트: 클릭 시 펼쳐지는 설명(텍스트/이미지) 편집 */
function illustratorExpandFieldsHtml(i, expandRaw) {
  const expand = expandRaw || { type: "text", text: "", image: "" };
  return `
    <div class="sub-card">
      <div class="sub-card-title">클릭 시 펼쳐지는 설명 (섹션이 벌어지며 표시됩니다)</div>
      <div class="radio-group">
        <label><input type="radio" name="il-expand-type-${i}" class="il-expand-type" data-i="${i}" value="text" ${expand.type !== "image" ? "checked" : ""}> 텍스트로 표시</label>
        <label><input type="radio" name="il-expand-type-${i}" class="il-expand-type" data-i="${i}" value="image" ${expand.type === "image" ? "checked" : ""}> 이미지로 표시</label>
      </div>
      <div class="il-expand-text-wrap" data-i="${i}" style="${expand.type === "image" ? "display:none" : ""}">
        <textarea class="il-expand-text-in" data-i="${i}" style="min-height:90px;width:100%;padding:9px 11px;border:1px solid var(--a-line);border-radius:7px;font-size:13px;font-family:inherit">${escHtml(expand.text)}</textarea>
      </div>
      <div class="il-expand-image-wrap" data-i="${i}" style="${expand.type === "image" ? "" : "display:none"}">
        ${imageFieldHtml(`il-expand-img-${i}`, expand.image, "가로 1200px 내외", 96)}
      </div>
    </div>`;
}
function bindIllustratorExpand(listEl, items) {
  listEl.querySelectorAll(".il-expand-type").forEach((r) =>
    r.addEventListener("change", () => {
      const i = Number(r.dataset.i);
      if (!items[i].expand) items[i].expand = { type: "text", text: "", image: "" };
      items[i].expand.type = r.value;
      listEl.querySelectorAll(`.il-expand-text-wrap[data-i="${i}"]`).forEach((e) => (e.style.display = r.value === "text" ? "" : "none"));
      listEl.querySelectorAll(`.il-expand-image-wrap[data-i="${i}"]`).forEach((e) => (e.style.display = r.value === "image" ? "" : "none"));
    })
  );
  listEl.querySelectorAll(".il-expand-text-in").forEach((t) =>
    t.addEventListener("input", () => {
      const i = Number(t.dataset.i);
      if (!items[i].expand) items[i].expand = { type: "text", text: "", image: "" };
      items[i].expand.text = t.value;
    })
  );
  items.forEach((it, i) => {
    bindImageField(`il-expand-img-${i}`, (val) => {
      if (!items[i].expand) items[i].expand = { type: "image", text: "", image: "" };
      items[i].expand.image = val;
    });
  });
}

/* ==================================================================
   SKILLS
   ================================================================== */
function renderSkillsPanel() {
  const key = "skills";
  const cfg = DATA[key];
  const ts = cfg.tabStyle;
  const ds = cfg.descStyle;
  const el = document.getElementById("panel-skills");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "SKILLS")}
    ${backgroundCardHtml(key)}
    ${headingCardHtml(key)}
    <div class="card">
      <h3>탭 버튼 스타일</h3>
      ${rangeRowHtml2("sk-tabsize", "탭 글자 크기 (px)", ts.fontSize, 10, 20)}
      ${rangeRowHtml2("sk-iconbox", "색상 사각형(아이콘) 크기 (px)", ts.iconBoxSize, 16, 48)}
      <div class="field-row">
        ${colorRowHtml("sk-tabcolor", "탭 기본 색상", ts.color)}
        ${colorRowHtml("sk-tabactive", "탭 선택(active) 색상", ts.activeColor)}
      </div>
    </div>
    <div class="card">
      <h3>설명 텍스트 스타일</h3>
      <div class="field-row">
        ${rangeRowHtml2("sk-descsize", "설명 글자 크기 (px)", ds.fontSize, 10, 26)}
        ${colorRowHtml("sk-desccolor", "설명 글자색", ds.color)}
      </div>
      <p class="field-hint">막대그래프(숙련도)는 탭을 클릭할 때마다 0%에서 설정한 숙련도까지 자동으로 차오르는 애니메이션으로 표시됩니다.</p>
    </div>
    <div class="card">
      <h3>대표 이미지 크기</h3>
      ${rangeRowHtml2("sk-imgheight", "이미지 높이 (px)", cfg.stageImageHeight || 340, 180, 560)}
      <p class="field-hint">탭을 선택했을 때 왼쪽에 표시되는 대표 이미지의 높이입니다. 값을 줄이면 이미지가 더 납작하게 표시됩니다.</p>
    </div>
    <div class="card"><h3>탭 목록</h3><div id="sk-list"></div><button class="btn add-row" id="sk-add">+ 탭 추가</button></div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  bindHeadingCard(key);
  bindRangeRow2("sk-tabsize", (v) => (ts.fontSize = v));
  bindRangeRow2("sk-iconbox", (v) => (ts.iconBoxSize = v));
  bindColorRow("sk-tabcolor", (v) => (ts.color = v));
  bindColorRow("sk-tabactive", (v) => (ts.activeColor = v));
  bindRangeRow2("sk-descsize", (v) => (ds.fontSize = v));
  bindColorRow("sk-desccolor", (v) => (ds.color = v));
  bindRangeRow2("sk-imgheight", (v) => (cfg.stageImageHeight = v));

  const list = document.getElementById("sk-list");
  const draw = () => {
    const tabs = cfg.tabs;
    list.innerHTML = tabs.map((t, i) => `
      <div class="item-card">
        ${imageFieldHtml(`sk-img-${i}`, t.image, "700×500", 96)}
        <div class="item-fields">
          <div class="field"><label>이름</label><input type="text" class="fld-in" data-i="${i}" data-k="name" value="${escAttr(t.name)}"></div>
          <div class="field"><label>아이콘 약어 (예: Ps)</label><input type="text" class="fld-in" data-i="${i}" data-k="short" value="${escAttr(t.short)}"></div>
          <div class="field">${colorRowHtml(`sk-brand-${i}`, "브랜드 컬러", t.color)}</div>
          <div class="field"><label>숙련도(%)</label><input type="number" class="fld-in" data-i="${i}" data-k="percent" min="0" max="100" value="${t.percent}"></div>
          <div class="field full"><label>설명</label><textarea class="fld-in" data-i="${i}" data-k="description">${escHtml(t.description)}</textarea></div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-del="${i}">삭제</button></div>
      </div>`).join("");
    tabs.forEach((t, i) => {
      bindImageField(`sk-img-${i}`, (val) => (tabs[i].image = val));
      bindColorRow(`sk-brand-${i}`, (v) => (tabs[i].color = v));
    });
    list.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => { const i = Number(inp.dataset.i); tabs[i][inp.dataset.k] = inp.dataset.k === "percent" ? Number(inp.value) : inp.value; })
    );
    list.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => { tabs.splice(Number(b.dataset.del), 1); draw(); }));
  };
  draw();
  document.getElementById("sk-add").addEventListener("click", () => { cfg.tabs.push({ id: uid("sk"), name: "New Tool", short: "Nt", color: "#3d5bff", image: "", description: "", percent: 50 }); draw(); });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ==================================================================
   FOOTER
   ================================================================== */
function renderFooterPanel() {
  const key = "footer";
  const f = DATA.footer;
  const el = document.getElementById("panel-footer");
  el.innerHTML = `
    ${sectionEnableCardHtml(key, "FOOTER")}
    ${backgroundCardHtml(key)}
    <div class="card">
      <h3>푸터 로고</h3>
      <div class="radio-group">
        <label><input type="radio" name="footer-logo-type" value="text" ${f.logo.type === "text" ? "checked" : ""}> 텍스트</label>
        <label><input type="radio" name="footer-logo-type" value="image" ${f.logo.type === "image" ? "checked" : ""}> 이미지</label>
      </div>
      <div id="footer-text-fields" style="${f.logo.type === "image" ? "display:none" : ""}">
        <div class="field"><label>이름/로고 텍스트</label><input type="text" id="f-name" value="${escAttr(f.logo.text)}"></div>
      </div>
      <div id="footer-image-fields" style="${f.logo.type === "text" ? "display:none" : ""}">
        ${imageFieldHtml("footer-logo-img", f.logo.image, "가로 로고, 높이 40px 내외", 96)}
        ${rangeRowHtml2("footer-logo-height", "로고 이미지 높이 (px)", f.logo.imageHeight, 20, 120)}
      </div>
    </div>
    <div class="card">
      <div class="field-row">
        <div class="field"><label>전화번호</label><input type="text" id="f-tel" value="${escAttr(f.tel)}"></div>
        <div class="field"><label>이메일</label><input type="text" id="f-email" value="${escAttr(f.email)}"></div>
      </div>
      <div class="field"><label>하단 문구</label><input type="text" id="f-note" value="${escAttr(f.note)}"></div>
    </div>
    ${saveButtonHtml()}
  `;
  bindSectionEnable(key);
  bindBackgroundCard(key);
  document.querySelectorAll('input[name="footer-logo-type"]').forEach((r) =>
    r.addEventListener("change", () => {
      f.logo.type = r.value;
      document.getElementById("footer-text-fields").style.display = r.value === "text" ? "" : "none";
      document.getElementById("footer-image-fields").style.display = r.value === "image" ? "" : "none";
    })
  );
  bindImageField("footer-logo-img", (val) => (f.logo.image = val));
  bindRangeRow2("footer-logo-height", (v) => (f.logo.imageHeight = v));
  el.querySelector(".save-btn").addEventListener("click", () => {
    f.logo.text = document.getElementById("f-name").value;
    f.tel = document.getElementById("f-tel").value;
    f.email = document.getElementById("f-email").value;
    f.note = document.getElementById("f-note").value;
    persist();
  });
}

/* ==================================================================
   대시보드 (도메인 연동 안내 + 방문 통계 + 외부 애널리틱스 연동)
   ================================================================== */
async function renderDashboardPanel() {
  const el = document.getElementById("panel-dashboard");
  el.innerHTML = `<p class="panel-subnote">불러오는 중…</p>`;
  const visits = await getVisits();

  const now = Date.now();
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now - i * 86400000);
    days.push(d.toISOString().slice(0, 10));
  }
  const countByDay = {};
  days.forEach((d) => (countByDay[d] = 0));
  let mobileCount = 0, desktopCount = 0;
  const refCount = {};
  visits.forEach((v) => {
    const day = new Date(v.ts).toISOString().slice(0, 10);
    if (day in countByDay) countByDay[day]++;
    if (v.device === "mobile") mobileCount++; else desktopCount++;
    refCount[v.ref] = (refCount[v.ref] || 0) + 1;
  });
  const maxDay = Math.max(1, ...Object.values(countByDay));
  const totalDevice = mobileCount + desktopCount || 1;
  const topRefs = Object.entries(refCount).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const todayKey = new Date(now).toISOString().slice(0, 10);

  el.innerHTML = `
    <div class="card">
      <h3>도메인 연결</h3>
      <div class="field"><label>연결할 도메인 주소</label><input type="text" id="dash-domain" placeholder="예: www.mydesign.com" value="${escAttr(DATA.meta.domain || "")}"></div>
      <p class="field-hint">아래는 일반적인 정적 사이트 호스팅(Netlify, Vercel, Cafe24, 가비아 등) 기준 안내입니다. 실제 DNS 연결은 이 관리자 페이지가 아니라 <b>도메인을 구매한 곳(가비아·후이즈 등)</b>과 <b>호스팅 서비스</b>의 설정 화면에서 진행해야 합니다.</p>
      <ol style="font-size:12px;color:var(--a-dim);padding-left:18px;line-height:1.9">
        <li>호스팅 서비스에서 이 사이트를 업로드/배포합니다.</li>
        <li>호스팅 서비스가 안내하는 값으로 도메인의 <b>A 레코드</b> 또는 <b>CNAME 레코드</b>를 등록합니다.</li>
        <li>DNS 전파(수 분~수 시간) 후 위에 입력한 도메인으로 접속되는지 확인합니다.</li>
      </ol>
    </div>
    <div class="card">
      <h3>FTP 배포 정보</h3>
      <p class="field-hint" style="margin-bottom:10px">
        ⚠ <b>브라우저 보안 정책상, 이 관리자 페이지(자바스크립트)는 FTP·SFTP 서버에 직접 접속할 수 없습니다.</b>
        브라우저는 raw 소켓 통신이 막혀 있어 FTP 프로토콜을 사용할 수 없고, 이는 이 사이트만의 제약이 아니라
        모든 순수 정적(서버 없는) 웹사이트에 공통되는 웹 표준상의 제약입니다. 그래서 여기서는
        "바로 업로드 버튼 하나로 FTP 전송"은 제공해 드릴 수 없습니다. 대신, 아래에 접속 정보를 기록해두면
        무료 FTP 클라이언트(<b>FileZilla</b>, <b>Cyberduck</b> 등)에서 바로 붙여넣어 쓸 수 있고, 파일은
        관리자 페이지 좌측 "데이터 내보내기"와 별개로, 처음 전달받은 사이트 압축파일(zip)을 그대로
        업로드하시면 됩니다.
      </p>
      <div class="field-row">
        <div class="field"><label>FTP 호스트 주소</label><input type="text" id="dash-ftp-host" placeholder="예: ftp.mydesign.com" value="${escAttr(DATA.meta.ftp?.host || "")}"></div>
        <div class="field"><label>포트</label><input type="text" id="dash-ftp-port" placeholder="21" value="${escAttr(DATA.meta.ftp?.port || "21")}"></div>
      </div>
      <div class="field"><label>FTP 사용자명</label><input type="text" id="dash-ftp-user" placeholder="예: myaccount" value="${escAttr(DATA.meta.ftp?.username || "")}"></div>
      <p class="field-hint">보안을 위해 <b>비밀번호는 여기에 저장하지 않습니다.</b> FTP 클라이언트에 접속할 때 직접 입력해 주세요.</p>
      <ol style="font-size:12px;color:var(--a-dim);padding-left:18px;line-height:1.9;margin-top:10px">
        <li>FileZilla(무료)를 설치하고, 위 호스트/포트/사용자명과 호스팅사에서 받은 비밀번호를 입력해 접속합니다.</li>
        <li>받으신 사이트 압축파일의 압축을 풀어, 서버의 웹 루트 폴더(보통 public_html, www, htdocs 등)에 모든 파일을 업로드합니다.</li>
        <li>업로드 후 도메인으로 접속해 정상적으로 보이는지 확인합니다. index.html이 루트에 있어야 합니다.</li>
      </ol>
    </div>
    <div class="card">
      <h3>외부 애널리틱스 연동 (여러 방문자 통합 통계)</h3>
      <p class="field-hint" style="margin-bottom:10px">아래 방문 통계는 <b>이 브라우저(이 기기)에 남은 기록만</b> 보여줍니다. 실제 여러 방문자의 통합 통계가 필요하면 Google Analytics의 "측정 ID"(G-로 시작)를 등록하세요. 등록하면 사이트에 자동으로 연동 스크립트가 삽입됩니다.</p>
      <div class="field"><label>Google Analytics 측정 ID</label><input type="text" id="dash-analytics" placeholder="예: G-XXXXXXXXXX" value="${escAttr(DATA.meta.analyticsId || "")}"></div>
    </div>
    <button class="btn btn-primary save-btn-top">저장</button>

    <div class="card">
      <h3>방문 통계 요약 <span style="font-size:11px;color:var(--a-dim);font-weight:400">(이 브라우저 기록 기준)</span></h3>
      <div class="field-row">
        <div class="field"><label>전체 방문 기록 수</label><div style="font-size:24px;font-weight:700">${visits.length}</div></div>
        <div class="field"><label>오늘 방문</label><div style="font-size:24px;font-weight:700">${countByDay[todayKey] || 0}</div></div>
      </div>
      <button class="btn btn-sm btn-danger" id="dash-clear">방문 기록 초기화</button>
    </div>
    <div class="card">
      <h3>일자별 방문 추이 (최근 14일)</h3>
      <div style="display:flex;align-items:flex-end;gap:6px;height:140px">
        ${days
          .map((d) => {
            const h = Math.round((countByDay[d] / maxDay) * 120) + 4;
            return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
              <div title="${d}: ${countByDay[d]}" style="width:100%;height:${h}px;background:var(--a-accent);border-radius:3px 3px 0 0"></div>
              <span style="font-size:9px;color:var(--a-dim)">${d.slice(5)}</span>
            </div>`;
          })
          .join("")}
      </div>
    </div>
    <div class="card">
      <h3>접속 기기</h3>
      <div class="field-row">
        <div class="field">
          <label>모바일 (${Math.round((mobileCount / totalDevice) * 100)}%)</label>
          <div style="height:10px;background:var(--a-line);border-radius:6px;overflow:hidden"><div style="width:${(mobileCount / totalDevice) * 100}%;height:100%;background:#3d5bff"></div></div>
        </div>
        <div class="field">
          <label>데스크탑 (${Math.round((desktopCount / totalDevice) * 100)}%)</label>
          <div style="height:10px;background:var(--a-line);border-radius:6px;overflow:hidden"><div style="width:${(desktopCount / totalDevice) * 100}%;height:100%;background:#1a9e5b"></div></div>
        </div>
      </div>
    </div>
    <div class="card">
      <h3>주요 유입 경로</h3>
      ${
        topRefs.length
          ? `<table style="width:100%;font-size:13px;border-collapse:collapse">
              ${topRefs.map(([ref, c]) => `<tr><td style="padding:6px 0;border-bottom:1px solid var(--a-line)">${escHtml(ref)}</td><td style="padding:6px 0;border-bottom:1px solid var(--a-line);text-align:right">${c}</td></tr>`).join("")}
            </table>`
          : `<p class="field-hint">아직 기록된 방문이 없습니다.</p>`
      }
    </div>
  `;

  document.getElementById("dash-clear").addEventListener("click", async () => {
    if (!confirm("이 브라우저에 저장된 방문 기록을 모두 삭제할까요?")) return;
    await clearVisits();
    renderDashboardPanel();
  });
  const saveDash = () => {
    DATA.meta.domain = document.getElementById("dash-domain").value;
    DATA.meta.analyticsId = document.getElementById("dash-analytics").value;
    if (!DATA.meta.ftp) DATA.meta.ftp = { host: "", port: "21", username: "" };
    DATA.meta.ftp.host = document.getElementById("dash-ftp-host").value;
    DATA.meta.ftp.port = document.getElementById("dash-ftp-port").value;
    DATA.meta.ftp.username = document.getElementById("dash-ftp-user").value;
    persist();
  };
  el.querySelector(".save-btn-top").addEventListener("click", saveDash);
}

/* ==================================================================
   관리자 계정 관리
   ================================================================== */
function renderAccountsPanel() {
  const el = document.getElementById("panel-accounts");
  if (!DATA.adminAccounts || !DATA.adminAccounts.length) {
    DATA.adminAccounts = [{ id: "acc_default", label: "관리자", password: "admin1234" }];
  }
  el.innerHTML = `
    <div class="card">
      <h3>관리자 계정</h3>
      <p class="field-hint" style="margin-bottom:14px">⚠ 이 계정 목록은 브라우저에 저장되며, 브라우저 개발자 도구로 확인할 수 있어 <b>보안이 강한 방식은 아닙니다.</b> 여러 명이 간단히 접근을 나눠 관리하는 용도로만 사용하세요. 로그인 화면에는 비밀번호만 입력하면 되고, 아래 목록의 비밀번호 중 하나와 일치하면 로그인됩니다.</p>
      <div id="accounts-list"></div>
      <button class="btn add-row" id="account-add">+ 계정 추가</button>
    </div>
    ${saveButtonHtml()}
  `;
  const listEl = document.getElementById("accounts-list");
  const draw = () => {
    const accs = DATA.adminAccounts;
    listEl.innerHTML = accs
      .map(
        (a, i) => `
      <div class="item-card">
        <div class="item-fields">
          <div class="field"><label>계정 이름(구분용)</label><input type="text" class="fld-in" data-i="${i}" data-k="label" value="${escAttr(a.label)}"></div>
          <div class="field"><label>비밀번호</label><input type="text" class="fld-in" data-i="${i}" data-k="password" value="${escAttr(a.password)}"></div>
        </div>
        <div class="item-actions"><button class="btn btn-sm btn-danger" data-delacc="${i}" ${accs.length <= 1 ? "disabled" : ""}>삭제</button></div>
      </div>`
      )
      .join("");
    listEl.querySelectorAll(".fld-in").forEach((inp) =>
      inp.addEventListener("input", () => (accs[Number(inp.dataset.i)][inp.dataset.k] = inp.value))
    );
    listEl.querySelectorAll("[data-delacc]").forEach((b) =>
      b.addEventListener("click", () => {
        if (accs.length <= 1) return;
        accs.splice(Number(b.dataset.delacc), 1);
        draw();
      })
    );
  };
  draw();
  document.getElementById("account-add").addEventListener("click", () => {
    DATA.adminAccounts.push({ id: uid("acc"), label: "새 계정", password: "changeme" });
    draw();
  });
  el.querySelector(".save-btn").addEventListener("click", persist);
}

/* ---------------- utils ---------------- */
function escHtml(str = "") { return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function escAttr(str = "") { return escHtml(str).replace(/"/g, "&quot;"); }
