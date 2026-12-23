/* ============================================================
   data.js (v3)
   - 사이트 전체 데이터 모델(기본값)
   - 저장은 IndexedDB를 사용합니다 (localStorage보다 훨씬 큰 저장공간을
     제공하여, 이미지 1개당 2MB 미만 제한만 지키면 총 용량 문제로 저장이
     실패하는 일이 실제 배포 환경에서는 거의 없습니다).
   ============================================================ */

const OLD_STORAGE_KEY = "gdp_site_data_v2"; // localStorage 시절 데이터(마이그레이션용)
const OLDER_STORAGE_KEY = "gdp_site_data_v1";
const DB_NAME = "gdp_portfolio_db";
const DB_STORE = "kv";
const DB_KEY = "site-data";

const PH = (w, h, label, bg = "111111", fg = "ffffff") =>
  `https://placehold.co/${w}x${h}/${bg}/${fg}?text=${encodeURIComponent(label)}`;

function defaultHeading(number, text, desc) {
  return { type: "text", number, text, desc, image: "" };
}

function defaultBackground() {
  return { type: "none", color: "#16171c", images: [], slide: false, slideSpeed: 30 };
}

/* 사용 프로그램 아이콘의 브랜드 색상 (DETAIL PAGE / LANDING PAGE / ILLUSTRATOR 공용) */
const PROGRAM_COLORS = {
  Ps: "#31A8FF", Ai: "#FF9A00", Pr: "#9999FF", Ae: "#9999FF", Xd: "#FF61F6", Vs: "#007ACC",
};
function programColor(short) {
  const key = Object.keys(PROGRAM_COLORS).find((k) => k.toLowerCase() === String(short).trim().toLowerCase());
  return key ? PROGRAM_COLORS[key] : "#3d5bff";
}

const DEFAULT_SECTION_ORDER = ["eventPopup", "horizontalBanner", "verticalBanner", "detailPage", "landingPage", "illustrator", "skills"];

const DEFAULT_DATA = {
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  customSections: [],
  meta: {
    title: "GRAPHIC DESIGN PORTFOLIO",
    favicon: "",
    loading: { enabled: true, mode: "spinner", image: "", duration: 1200, text: "LOADING", bgColor: "black" },
    domain: "",
    analyticsId: "",
    ftp: { host: "", port: "21", username: "" },
  },

  adminAccounts: [{ id: "acc_default", label: "관리자", password: "admin1234" }],

  hero: {
    kicker: { text: "GRAPHIC DESIGN PORTFOLIO", color: "#3d5bff", fontSize: 12, offsetX: 0, offsetY: 0 },
    title: { text: "생각을\n시각화하는\n디자이너", color: "#f3f1ea", fontSize: 72, offsetX: 0, offsetY: 0 },
    sub: { text: "이벤트/팝업, 배너, 상세페이지, 랜딩페이지, 일러스트 작업을 소개합니다.", color: "#9a9ba3", fontSize: 17, offsetX: 0, offsetY: 0 },
    /* 추가 레이어: 자유 텍스트 / PNG 이미지 (x, y 는 히어로 영역 기준 % 위치) */
    layers: [],
    height: 100,
    animation: "fade",
    background: defaultBackground(),
    tags: {
      cornerRadius: 999, fontSize: 13,
      textColor: "#c9cad1", bgColor: "#1b1c22",
      hoverBgColor: "#3d5bff", hoverTextColor: "#ffffff",
      items: [{ text: "UI/UX" }, { text: "Branding" }, { text: "Motion Graphic" }],
    },
    toolsStyle: { shape: "rounded", borderWidth: 1, borderColor: "#2a2b31", fillColor: "#0e0f12", fillAlpha: 0, fontSize: 13, imageSize: 44 },
    tools: [
      { type: "text", short: "Ps", image: "", color: "#31A8FF" },
      { type: "text", short: "Ai", image: "", color: "#FF9A00" },
      { type: "text", short: "Pr", image: "", color: "#9999FF" },
      { type: "text", short: "Ae", image: "", color: "#9999FF" },
      { type: "text", short: "Xd", image: "", color: "#FF61F6" },
      { type: "text", short: "Vs", image: "", color: "#007ACC" },
    ],
  },

  header: {
    logo: {
      type: "text",
      text: "GRAPHIC DESIGN",
      sub: "PORTFOLIO",
      fontSize: 15,
      color: "#f3f1ea",
      image: "",
      imageHeight: 34,
    },
    menu: [
      { label: "EVENT / POPUP", target: "event-popup" },
      { label: "HORIZONTAL BANNER", target: "horizontal-banner" },
      { label: "VERTICAL BANNER", target: "vertical-banner" },
      { label: "DETAIL PAGE", target: "detail-page" },
      { label: "LANDING PAGE", target: "landing-page" },
      { label: "ILLUSTRATOR", target: "illustrator" },
      { label: "SKILLS", target: "skills" },
    ],
    menuStyle: { fontSize: 12, color: "#9a9ba3", hoverColor: "#ffffff" },
  },

  eventPopup: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("01", "EVENT / POPUP", "웹사이트에서 광고 및 이벤트를 팝업창 페이지로 디자인하여 기획, 제작합니다."),
    layout: { thumbSize: 320, thumbGap: 0, columns: 0, titleFontSize: 15, titleColor: "#f3f1ea", descFontSize: 13, descColor: "#9a9ba3" },
    tabStyle: { fontSize: 12, paddingY: 9, color: "#9a9ba3", activeColor: "#3d5bff", radius: 999 },
    modal: { width: 1100, height: 520 },
    categories: ["ALL", "TYPOGRAPHY", "SHAPE", "MASK", "BRUSH", "PATTERN"],
    items: [
      { id: "ep1", category: "TYPOGRAPHY", image: PH(500,500,"TYPOGRAPHY 1"), modalImage: PH(1100,520,"TYPOGRAPHY 1 BIG"), title: "타이포그래피 이벤트 배너", description: "타이포그래피를 활용한 이벤트 배너입니다." },
      { id: "ep2", category: "SHAPE", image: PH(500,500,"SHAPE 1"), modalImage: PH(1100,520,"SHAPE 1 BIG"), title: "쉐입 팝업 디자인", description: "도형을 활용한 팝업 디자인입니다." },
      { id: "ep3", category: "MASK", image: PH(500,500,"MASK 1"), modalImage: PH(1100,520,"MASK 1 BIG"), title: "마스크 이벤트 디자인", description: "이미지 마스크 기법을 활용했습니다." },
      { id: "ep4", category: "BRUSH", image: PH(500,500,"BRUSH 1"), modalImage: PH(1100,520,"BRUSH 1 BIG"), title: "브러쉬 팝업 배너", description: "브러쉬 텍스처를 활용한 배너입니다." },
      { id: "ep5", category: "PATTERN", image: PH(500,500,"PATTERN 1"), modalImage: PH(1100,520,"PATTERN 1 BIG"), title: "패턴 이벤트 디자인", description: "반복 패턴을 활용한 디자인입니다." },
      { id: "ep6", category: "TYPOGRAPHY", image: PH(500,500,"TYPOGRAPHY 2"), modalImage: PH(1100,520,"TYPOGRAPHY 2 BIG"), title: "타이포그래피 팝업 2", description: "굵은 타이포그래피가 돋보이는 팝업입니다." },
    ],
  },

  horizontalBanner: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("02", "HORIZONTAL BANNER", "웹사이트의 광고 디자인 및 프로모션 배너, 비주얼 페이지 디자인을 기획, 제작합니다."),
    layout: { thumbWidth: 420, gap: 18, speed: 40 },
    modal: { width: 1700, height: 800 },
    topRow: [
      { id: "hb-t1", image: PH(1920,600,"TOP BANNER 1"), modalImage: PH(1700,800,"TOP BANNER 1 BIG"), title: "상단 배너 1" },
      { id: "hb-t2", image: PH(1920,600,"TOP BANNER 2"), modalImage: PH(1700,800,"TOP BANNER 2 BIG"), title: "상단 배너 2" },
      { id: "hb-t3", image: PH(1920,600,"TOP BANNER 3"), modalImage: PH(1700,800,"TOP BANNER 3 BIG"), title: "상단 배너 3" },
    ],
    bottomRowEnabled: true,
    bottomRow: [
      { id: "hb-b1", image: PH(1920,600,"BOTTOM BANNER 1"), modalImage: PH(1700,800,"BOTTOM BANNER 1 BIG"), title: "하단 배너 1" },
      { id: "hb-b2", image: PH(1920,600,"BOTTOM BANNER 2"), modalImage: PH(1700,800,"BOTTOM BANNER 2 BIG"), title: "하단 배너 2" },
      { id: "hb-b3", image: PH(1920,600,"BOTTOM BANNER 3"), modalImage: PH(1700,800,"BOTTOM BANNER 3 BIG"), title: "하단 배너 3" },
    ],
    row3Enabled: false,
    row3: [
      { id: "hb-c1", image: PH(1920,600,"THIRD ROW 1"), modalImage: PH(1700,800,"THIRD ROW 1 BIG"), title: "세번째 행 배너 1" },
      { id: "hb-c2", image: PH(1920,600,"THIRD ROW 2"), modalImage: PH(1700,800,"THIRD ROW 2 BIG"), title: "세번째 행 배너 2" },
      { id: "hb-c3", image: PH(1920,600,"THIRD ROW 3"), modalImage: PH(1700,800,"THIRD ROW 3 BIG"), title: "세번째 행 배너 3" },
    ],
  },

  verticalBanner: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("03", "VERTICAL BANNER", "스마트폰 화면 비율에 맞춰 제작된 온라인 광고로, 모바일 환경에 최적화되어 클릭을 유도합니다."),
    layout: { columns: 4, thumbSize: 220, gap: 20 },
    modal: { width: 1100, height: 520 },
    items: [
      { id: "vb1", image: PH(500,500,"VERTICAL 1"), modalImage: PH(1100,520,"VERTICAL 1 BIG"), title: "버티컬 배너 1" },
      { id: "vb2", image: PH(500,500,"VERTICAL 2"), modalImage: PH(1100,520,"VERTICAL 2 BIG"), title: "버티컬 배너 2" },
      { id: "vb3", image: PH(500,500,"VERTICAL 3"), modalImage: PH(1100,520,"VERTICAL 3 BIG"), title: "버티컬 배너 3" },
      { id: "vb4", image: PH(500,500,"VERTICAL 4"), modalImage: PH(1100,520,"VERTICAL 4 BIG"), title: "버티컬 배너 4" },
    ],
  },

  detailPage: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("04", "DETAIL PAGE", "포토샵을 활용해 상품 정보를 시각적으로 구성한 상세페이지입니다."),
    layout: { thumbSize: 340, gap: 20, speed: 0.6 },
    style: { titleFontSize: 15, titleColor: "#f3f1ea", descFontSize: 12.5, descColor: "#9a9ba3" },
    detail: { imageWidth: 800 },
    items: [
      { id: "dp1", image: PH(500,500,"DETAIL 1"), title: "상세페이지 디자인 1", description: "포토샵을 활용해 상품 정보를 시각적으로 구성한 상세페이지입니다.", programs: ["Ps"], detailImage: PH(800,1000,"DETAIL 1 FULL") },
      { id: "dp2", image: PH(500,500,"DETAIL 2"), title: "상세페이지 디자인 2", description: "제품의 특장점을 강조한 세로형 상세페이지 레이아웃입니다.", programs: ["Ps","Ai"], detailImage: PH(800,1000,"DETAIL 2 FULL") },
      { id: "dp3", image: PH(500,500,"DETAIL 3"), title: "상세페이지 디자인 3", description: "브랜드 톤앤매너를 반영한 상세페이지 디자인입니다.", programs: ["Ps"], detailImage: PH(800,1000,"DETAIL 3 FULL") },
    ],
  },

  landingPage: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("05", "LANDING PAGE", "html/css 로 퍼블리싱한 랜딩페이지와 기획 PDF를 확인할 수 있습니다."),
    style: { titleFontSize: 20, titleColor: "#f3f1ea", descFontSize: 14, descColor: "#9a9ba3", btnFontSize: 12, btnColor: "#3d5bff", btnTextColor: "#ffffff" },
    layout: { imageRatio: 50, rowGap: 40, itemGap: 40 },
    items: [
      { id: "lp1", image: PH(700,500,"LANDING 1"), title: "랜딩페이지 1", description: "브랜드 소개와 제품 특장점을 담은 랜딩페이지입니다.", programs: ["Vs","Ps"],
        button1: { label: "html/css", type: "url", value: "#" },
        button2: { label: "project", type: "url", value: "#" } },
      { id: "lp2", image: PH(700,500,"LANDING 2"), title: "랜딩페이지 2", description: "이벤트 참여를 유도하는 프로모션 랜딩페이지입니다.", programs: ["Vs","Ai"],
        button1: { label: "html/css", type: "url", value: "#" },
        button2: { label: "project", type: "url", value: "#" } },
      { id: "lp3", image: PH(700,500,"LANDING 3"), title: "랜딩페이지 3", description: "제품 구매 전환을 목표로 설계한 랜딩페이지입니다.", programs: ["Vs","Ps"],
        button1: { label: "html/css", type: "url", value: "#" },
        button2: { label: "project", type: "url", value: "#" } },
    ],
  },

  illustrator: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("06", "ILLUSTRATOR", "일러스트를 활용한 캐릭터, 로고, 유튜브 채널 로고, 도트형 디지털 디자인 작업입니다."),
    style: { titleFontSize: 20, titleColor: "#f3f1ea", descFontSize: 14, descColor: "#9a9ba3" },
    layout: { columns: 1, imageRatio: 46, thumbWidth: 100, thumbRatio: 100, colGap: 24, rowGap: 40, itemGap: 40 },
    items: [
      { id: "il1", image: PH(700,500,"ILLUST 1"), title: "캐릭터 디자인", description: "일러스트를 활용한 캐릭터 디자인 작업입니다.", programs: ["Ai"],
        subImages: [PH(240,140,"SUB 1"), PH(240,140,"SUB 2"), PH(240,140,"SUB 3")],
        expand: { type: "text", text: "캐릭터의 설정과 제작 과정을 자세히 소개하는 영역입니다.", image: "" } },
      { id: "il2", image: PH(700,500,"ILLUST 2"), title: "로고 디자인", description: "브랜드 아이덴티티를 담은 로고 디자인입니다.", programs: ["Ai"],
        subImages: [PH(240,140,"SUB 1"), PH(240,140,"SUB 2"), PH(240,140,"SUB 3")],
        expand: { type: "text", text: "로고의 컨셉과 활용 예시를 소개하는 영역입니다.", image: "" } },
      { id: "il3", image: PH(700,500,"ILLUST 3"), title: "유튜브 채널 로고", description: "유튜브 채널용 로고 및 도트형 디지털 디자인입니다.", programs: ["Ai","Ps"],
        subImages: [PH(240,140,"SUB 1"), PH(240,140,"SUB 2"), PH(240,140,"SUB 3")],
        expand: { type: "text", text: "채널 로고와 도트형 디지털 디자인 작업 과정을 소개하는 영역입니다.", image: "" } },
    ],
  },

  skills: {
    enabled: true,
    background: defaultBackground(),
    heading: defaultHeading("07", "SKILLS", "사용 가능한 프로그램과 숙련도입니다."),
    tabStyle: { fontSize: 13, iconBoxSize: 22, color: "#9a9ba3", activeColor: "#3d5bff" },
    descStyle: { fontSize: 14, color: "#9a9ba3" },
    stageImageHeight: 340,
    tabs: [
      { id: "sk1", name: "Photoshop", short: "Ps", color: "#31A8FF", image: PH(700,500,"Photoshop"), description: "이미지 보정 및 시각적 효과를 중심으로 한 그래픽 작업을 섬세하고 완성도 높게 구현하였습니다.", percent: 95 },
      { id: "sk2", name: "Illustrator", short: "Ai", color: "#FF9A00", image: PH(700,500,"Illustrator"), description: "벡터 기반의 로고, 캐릭터, 아이콘 디자인 작업에 능숙합니다.", percent: 90 },
      { id: "sk3", name: "Premiere Pro", short: "Pr", color: "#9999FF", image: PH(700,500,"Premiere Pro"), description: "영상 편집 및 컷 구성, 색보정 작업을 진행합니다.", percent: 80 },
      { id: "sk4", name: "After Effects", short: "Ae", color: "#9999FF", image: PH(700,500,"After Effects"), description: "모션 그래픽 및 인트로/아웃트로 영상 제작에 활용합니다.", percent: 75 },
      { id: "sk5", name: "Adobe XD", short: "Xd", color: "#FF61F6", image: PH(700,500,"Adobe XD"), description: "UI/UX 와이어프레임 및 프로토타입 설계에 사용합니다.", percent: 80 },
      { id: "sk6", name: "Visual Studio Code", short: "Vs", color: "#007ACC", image: PH(700,500,"VS Code"), description: "HTML/CSS/JS 기반의 퍼블리싱 및 웹 프로젝트 작업에 사용합니다.", percent: 85 },
    ],
  },

  footer: {
    enabled: true,
    background: defaultBackground(),
    logo: { type: "text", text: "MIN YE RANG", image: "", imageHeight: 40 },
    tel: "+82 (0)2 6941 0788",
    email: "lasuri0528@gmail.com",
    note: "Designed by MIN YE RANG . All Rights Reserved",
  },
};

/* ---------- IndexedDB 저장소 (localStorage보다 훨씬 큰 용량 제공) ---------- */
const DB_VERSION = 2;
const VISIT_STORE = "visits";

function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error("이 브라우저는 IndexedDB를 지원하지 않습니다.")); return; }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
      if (!db.objectStoreNames.contains(VISIT_STORE)) db.createObjectStore(VISIT_STORE, { autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function idbGet(key) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readonly");
        const req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      })
  );
}
function idbSet(key, value) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(value, key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      })
  );
}
function idbDelete(key) {
  return openDB().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
      })
  );
}

/* ---------- storage helpers (모두 비동기) ---------- */
async function loadData() {
  try {
    let raw = await idbGet(DB_KEY).catch(() => null);
    if (!raw) {
      // 이전 버전(localStorage) 데이터가 있으면 1회 이전
      const legacy = localStorage.getItem(OLD_STORAGE_KEY) || localStorage.getItem(OLDER_STORAGE_KEY);
      if (legacy) {
        try {
          raw = JSON.parse(legacy);
          await idbSet(DB_KEY, raw).catch(() => {});
        } catch (e) { raw = null; }
      }
    }
    if (!raw) return structuredClone(DEFAULT_DATA);
    return deepMerge(structuredClone(DEFAULT_DATA), raw);
  } catch (e) {
    console.error("데이터 로드 실패, 기본값 사용", e);
    return structuredClone(DEFAULT_DATA);
  }
}

async function saveData(data) {
  try {
    await idbSet(DB_KEY, data);
    return { ok: true };
  } catch (e) {
    console.error("데이터 저장 실패", e);
    return { ok: false, error: e };
  }
}

async function resetData() {
  try { await idbDelete(DB_KEY); } catch (e) { /* noop */ }
  return structuredClone(DEFAULT_DATA);
}

function deepMerge(base, override) {
  if (Array.isArray(override)) return override;
  if (typeof override !== "object" || override === null) return override ?? base;
  const out = { ...base };
  for (const key of Object.keys(override)) {
    if (
      typeof base[key] === "object" && base[key] !== null && !Array.isArray(base[key]) &&
      typeof override[key] === "object" && override[key] !== null && !Array.isArray(override[key])
    ) {
      out[key] = deepMerge(base[key], override[key]);
    } else {
      out[key] = override[key];
    }
  }
  return out;
}

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/* ---------- 이미지 업로드 압축 유틸 ----------
   localStorage 용량 초과로 인해 이미지가 저장되지 않는 문제를 막기 위해
   업로드된 이미지를 지정된 최대 너비로 리사이즈하고 JPEG로 압축합니다. */
function readImageCompressed(file, maxWidth = 1600, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const isPngLike = file.type === "image/png" || file.type === "image/svg+xml" || file.type === "image/gif";
        const dataUrl = isPngLike ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/* 파일(주로 PDF)을 그대로 base64 로 변환 */
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

/* ---------- 로컬 방문 기록 (이 브라우저에 남는 기록만 집계됩니다) ----------
   주의: 정적 사이트는 서버가 없어 여러 방문자의 통계를 한 곳에 모을 수
   없습니다. 이 함수들은 "이 브라우저에서 index.html이 열린 기록"만
   IndexedDB에 남깁니다. 실제 전체 방문자 통계가 필요하면 관리자 대시보드의
   "외부 애널리틱스 연동"에 Google Analytics 등의 측정 ID를 등록하세요. */
function classifyDevice() {
  const ua = navigator.userAgent || "";
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua) || window.innerWidth < 768;
  return isMobile ? "mobile" : "desktop";
}
function classifyReferrer() {
  const ref = document.referrer;
  if (!ref) return "직접 방문";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    if (host.includes("google")) return "Google 검색";
    if (host.includes("naver")) return "네이버";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("facebook")) return "Facebook";
    if (host.includes("youtube")) return "YouTube";
    if (host === location.hostname) return "내부 이동";
    return host;
  } catch (e) {
    return "기타";
  }
}
async function recordVisit() {
  try {
    const db = await openDB();
    const entry = { ts: Date.now(), device: classifyDevice(), ref: classifyReferrer() };
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VISIT_STORE, "readwrite");
      tx.objectStore(VISIT_STORE).add(entry);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.error("방문 기록 저장 실패", e);
  }
}
async function getVisits() {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(VISIT_STORE, "readonly");
      const req = tx.objectStore(VISIT_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  } catch (e) {
    console.error("방문 기록 로드 실패", e);
    return [];
  }
}
async function clearVisits() {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(VISIT_STORE, "readwrite");
      tx.objectStore(VISIT_STORE).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) { /* noop */ }
}
