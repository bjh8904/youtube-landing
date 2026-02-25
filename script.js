/* =========================
   데이터(예시) - 여기만 바꾸면 됨
========================= */

const VIDEOS = [
  {
    id: "v1",
    title: "QnA: 초보자가 가장 많이 묻는 질문 5가지",
    category: "qna",
    duration: "08:12",
    date: "2026-02-10",
    views: 12345,
    tags: ["QnA", "입문"],
    thumb: "assets/thumb-1.jpg",
    url: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID_1",
    desc: "처음 시작할 때 흔히 막히는 지점을 빠르게 정리합니다."
  },
  {
    id: "v2",
    title: "실전팁: 시간 아끼는 작업 루틴(체크리스트 제공)",
    category: "tips",
    duration: "06:41",
    date: "2026-02-14",
    views: 9800,
    tags: ["실전", "루틴"],
    thumb: "assets/thumb-2.jpg",
    url: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID_2",
    desc: "반복 업무를 줄이는 루틴 설계 방법을 공유합니다."
  },
  {
    id: "v3",
    title: "쇼츠: 60초 요약 - 오늘의 핵심 3줄",
    category: "shorts",
    duration: "00:58",
    date: "2026-02-18",
    views: 35100,
    tags: ["Shorts", "요약"],
    thumb: "assets/thumb-3.jpg",
    url: "https://www.youtube.com/shorts/YOUR_SHORTS_ID",
    desc: "길게 볼 시간이 없다면 60초로 먼저 핵심만!"
  },
  {
    id: "v4",
    title: "QnA: 댓글 질문 모아서 답변합니다",
    category: "qna",
    duration: "09:30",
    date: "2026-02-20",
    views: 7700,
    tags: ["댓글", "QnA"],
    thumb: "assets/thumb-4.jpg",
    url: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID_4",
    desc: "시청자 질문을 모아 실전 답변으로 정리했습니다."
  },
  {
    id: "v5",
    title: "실전팁: 실패를 줄이는 준비 체크(템플릿 공개)",
    category: "tips",
    duration: "07:05",
    date: "2026-02-22",
    views: 6400,
    tags: ["템플릿", "체크"],
    thumb: "assets/thumb-5.jpg",
    url: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID_5",
    desc: "시작 전에 확인하면 좋을 체크포인트를 템플릿으로 제공합니다."
  },
  {
    id: "v6",
    title: "쇼츠: 30초로 끝내는 초간단 팁",
    category: "shorts",
    duration: "00:32",
    date: "2026-02-24",
    views: 50200,
    tags: ["Shorts", "꿀팁"],
    thumb: "assets/thumb-6.jpg",
    url: "https://www.youtube.com/shorts/YOUR_SHORTS_ID_2",
    desc: "바로 적용 가능한 초간단 팁을 30초로!"
  }
];

// 채널 소개 영상(유튜브 embed URL)
// 예) https://www.youtube.com/embed/VIDEO_ID
const INTRO_EMBED_URL = ""; // 필요하면 넣기. 비우면 안내문만 표시

/* =========================
   DOM
========================= */
const gridEl = document.getElementById("videoGrid");
const loadMoreBtn = document.getElementById("loadMoreBtn");
const searchInput = document.getElementById("searchInput");

const modal = document.querySelector("[data-modal]");
const modalIframe = modal.querySelector("iframe");
const modalPlaceholder = modal.querySelector(".modal__placeholder");

const toastEl = document.querySelector(".toast");

let activeFilter = "all";
let activeQuery = "";
let visibleCount = 6; // 처음 노출 개수
const PAGE_SIZE = 6;

function formatNumber(n){
  return new Intl.NumberFormat("ko-KR").format(n);
}
function formatDate(iso){
  // YYYY-MM-DD -> YYYY.MM.DD
  const [y,m,d] = iso.split("-");
  return `${y}.${m}.${d}`;
}
function categoryLabel(cat){
  if(cat === "qna") return "QnA";
  if(cat === "tips") return "실전팁";
  if(cat === "shorts") return "쇼츠";
  return "전체";
}
function safeThumb(src){
  // 이미지가 없을 때도 보기 좋게 그라데이션 썸네일로 대체
  return src || "";
}

function getFiltered(){
  const q = activeQuery.trim().toLowerCase();
  return VIDEOS.filter(v => {
    const byFilter = (activeFilter === "all") ? true : v.category === activeFilter;
    const byQuery = q
      ? (v.title.toLowerCase().includes(q) ||
         v.tags.join(" ").toLowerCase().includes(q) ||
         (v.desc || "").toLowerCase().includes(q))
      : true;
    return byFilter && byQuery;
  });
}

function render(){
  const items = getFiltered();
  const slice = items.slice(0, visibleCount);

  gridEl.innerHTML = "";
  if(slice.length === 0){
    gridEl.innerHTML = `
      <div class="empty" style="grid-column: 1 / -1; padding: 22px; border: 1px solid var(--line); border-radius: 18px; background: rgba(255,255,255,.04);">
        <strong>검색 결과가 없습니다.</strong>
        <p class="muted" style="margin:8px 0 0;">다른 키워드로 검색하거나 카테고리를 바꿔보세요.</p>
      </div>
    `;
  }else{
    slice.forEach(v => gridEl.appendChild(videoCard(v)));
  }

  // 더보기 버튼
  if(visibleCount >= items.length){
    loadMoreBtn.style.display = "none";
  }else{
    loadMoreBtn.style.display = "inline-flex";
  }
}

function videoCard(v){
  const card = document.createElement("article");
  card.className = "card";
  card.setAttribute("data-category", v.category);

  const hasThumb = !!v.thumb;
  const thumbHtml = hasThumb
    ? `<img src="${v.thumb}" alt="${escapeHtml(v.title)} 썸네일" loading="lazy" />`
    : `<div style="width:100%;height:100%;background:
        radial-gradient(500px 250px at 30% 30%, rgba(79,124,255,.35), transparent 60%),
        radial-gradient(400px 220px at 70% 50%, rgba(42,212,255,.25), transparent 60%),
        rgba(255,255,255,.03);"></div>`;

  card.innerHTML = `
    <div class="card__thumb">
      ${thumbHtml}
      <span class="tag">${categoryLabel(v.category)}</span>
      <span class="play" aria-hidden="true">▶</span>
    </div>

    <div class="card__body">
      <h3 class="card__title">${escapeHtml(v.title)}</h3>
      <div class="card__meta">
        <span>⏱ ${escapeHtml(v.duration)}</span>
        <span>📅 ${formatDate(v.date)}</span>
        <span>👀 ${formatNumber(v.views)}</span>
      </div>
      <p class="card__desc">${escapeHtml(v.desc || "")}</p>

      <div class="card__actions">
        <a class="btn btn--primary" href="${v.url}" target="_blank" rel="noopener">영상 보기</a>
        <button class="btn btn--secondary" type="button" data-share="${encodeURIComponent(v.url)}">링크 복사</button>
      </div>
    </div>
  `;

  const shareBtn = card.querySelector("[data-share]");
  shareBtn.addEventListener("click", async () => {
    const url = decodeURIComponent(shareBtn.dataset.share);
    await copyToClipboard(url);
    toast("링크를 복사했습니다.");
  });

  return card;
}

function escapeHtml(str){
  return (str ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

/* =========================
   Tabs & Search
========================= */
document.querySelectorAll("[data-filter]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => {
      t.classList.remove("is-active");
      t.setAttribute("aria-selected", "false");
    });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");

    activeFilter = btn.dataset.filter;
    visibleCount = PAGE_SIZE;
    render();
  });
});

searchInput.addEventListener("input", (e) => {
  activeQuery = e.target.value;
  visibleCount = PAGE_SIZE;
  render();
});

loadMoreBtn.addEventListener("click", () => {
  visibleCount += PAGE_SIZE;
  render();
});

/* =========================
   Modal (Intro Video)
========================= */
document.querySelector("[data-open-video]").addEventListener("click", () => {
  openModal();
});

function openModal(){
  modal.hidden = false;
  document.body.style.overflow = "hidden";

  if(INTRO_EMBED_URL){
    modalIframe.src = INTRO_EMBED_URL;
    modalIframe.hidden = false;
    modalPlaceholder.hidden = true;
  }else{
    modalIframe.hidden = true;
    modalPlaceholder.hidden = false;
  }

  // ESC로 닫기
  window.addEventListener("keydown", escCloseOnce);
}

function closeModal(){
  modal.hidden = true;
  document.body.style.overflow = "";

  if(modalIframe && !modalIframe.hidden){
    modalIframe.src = "";
  }
  window.removeEventListener("keydown", escCloseOnce);
}

function escCloseOnce(e){
  if(e.key === "Escape") closeModal();
}

modal.querySelectorAll("[data-modal-close]").forEach(el => {
  el.addEventListener("click", closeModal);
});

/* =========================
   Theme Toggle
========================= */
const themeToggleBtn = document.querySelector("[data-theme-toggle]");
const storedTheme = localStorage.getItem("theme");
if(storedTheme){
  document.documentElement.setAttribute("data-theme", storedTheme);
}
themeToggleBtn.addEventListener("click", () => {
  const cur = document.documentElement.getAttribute("data-theme");
  const next = (cur === "light") ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
  toast(next === "light" ? "라이트 모드" : "다크 모드");
});

/* =========================
   Mobile Nav
========================= */
const menuBtn = document.querySelector("[data-menu-toggle]");
const mobileNav = document.querySelector("[data-mobile-nav]");

menuBtn.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!isOpen));
  mobileNav.hidden = isOpen;
});

document.querySelectorAll("[data-nav-close]").forEach(a => {
  a.addEventListener("click", () => {
    menuBtn.setAttribute("aria-expanded", "false");
    mobileNav.hidden = true;
  });
});

/* =========================
   Topbar close
========================= */
const topbarClose = document.querySelector("[data-topbar-close]");
topbarClose.addEventListener("click", () => {
  document.querySelector(".topbar").style.display = "none";
});

/* =========================
   Counters
========================= */
const counters = document.querySelectorAll("[data-counter]");
let counterAnimated = false;

function animateCounters(){
  if(counterAnimated) return;
  counterAnimated = true;

  counters.forEach(el => {
    const target = Number(el.dataset.counter || "0");
    const duration = 800;
    const start = performance.now();

    function tick(now){
      const p = Math.min((now - start) / duration, 1);
      const value = Math.floor(target * easeOutCubic(p));
      el.textContent = formatNumber(value);
      if(p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

function easeOutCubic(x){
  return 1 - Math.pow(1 - x, 3);
}

const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if(e.isIntersecting) animateCounters();
  });
}, { threshold: 0.35 });

heroObserver.observe(document.querySelector(".hero"));

/* =========================
   Subscribe settings + copy
========================= */
const channelNameInput = document.getElementById("channelName");
const channelUrlInput = document.getElementById("channelUrl");

const channelNameText = document.getElementById("channelNameText");
const footerChannel = document.getElementById("footerChannel");
const subscribeBtn = document.getElementById("subscribeBtn");

const applySettingsBtn = document.getElementById("applySettingsBtn");

function applySettings(){
  const name = channelNameInput.value.trim() || "채널명";
  const url = channelUrlInput.value.trim() || "#";

  channelNameText.textContent = name;
  footerChannel.textContent = name;
  subscribeBtn.href = url;

  toast("설정을 적용했습니다.");
}

applySettingsBtn.addEventListener("click", applySettings);

document.querySelector("[data-copy-link]").addEventListener("click", async () => {
  const url = subscribeBtn.href;
  if(!url || url === "#" ){
    toast("채널 URL을 먼저 입력하세요.");
    return;
  }
  await copyToClipboard(url);
  toast("채널 링크를 복사했습니다.");
});

/* =========================
   Contact form (copy)
========================= */
document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.currentTarget;

  const data = new FormData(form);
  const name = (data.get("name") || "").toString().trim();
  const email = (data.get("email") || "").toString().trim();
  const message = (data.get("message") || "").toString().trim();

  const payload =
`[유튜브 콘텐츠 소개 페이지 문의]
이름: ${name}
이메일: ${email}

내용:
${message}
`;

  await copyToClipboard(payload);
  toast("문의 내용을 복사했습니다. 이메일/메신저에 붙여넣어 보내세요.");
  form.reset();
});

/* =========================
   Clipboard + Toast
========================= */
async function copyToClipboard(text){
  try{
    await navigator.clipboard.writeText(text);
  }catch{
    // fallback
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }
}

let toastTimer = null;
function toast(msg){
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2200);
}

/* =========================
   Init
========================= */
render();