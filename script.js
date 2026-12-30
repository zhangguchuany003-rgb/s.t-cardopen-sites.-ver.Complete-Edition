// ★ 1回だけ使えるプリカコード一覧（10REN1000 を追加済み・test は除外）
const PREPAID_CODES = {
  "PK-100-A": 100,
  "PK-100-B": 100,
  "PK-500-A": 500,
  "PK-1000-A": 1000,
  "10REN1000": 1000
};

const usedCodes = new Set();

const PACKS = {
  start: {
    title: "START<br>PACK",
    sub: "バランス型",
    className: "pack-start",
    onlyTen: false,
    weights: { C: 30, R: 20, SR: 10, SSR: 5, UR: 2.5, LR: 1.2, SEC: 0.5 }
  },
  messatsu: {
    title: "滅殺<br>PACK",
    sub: "高レア激アツ",
    className: "pack-messatsu",
    onlyTen: true,
    weights: { C: 6, R: 12, SR: 18, SSR: 14, UR: 9, LR: 5, SEC: 2 }
  }
};

// ★ キャラ一覧（id: 12 が最強のSECカード）
const CARDS = [
  { id: 1, name: "スラリン", rarity: "C", art: "💧", desc: "ぷるぷるのスライム。HPがすこし回復する。" },
  { id: 2, name: "ファイアこぞう", rarity: "C", art: "🔥", desc: "小さな炎をとばす元気なキャラ。" },
  { id: 3, name: "リーフわんこ", rarity: "C", art: "🍃", desc: "草むらから飛び出してくる。" },
  { id: 4, name: "でんきネコ", rarity: "R", art: "⚡", desc: "さわるとちょっとビリビリする。" },
  { id: 5, name: "こおりペンギン", rarity: "R", art: "❄️", desc: "つるつるの氷で相手をすべらせる。" },
  { id: 6, name: "シャドウウルフ", rarity: "SR", art: "🐺", desc: "夜になると攻撃力が2倍になる！" },
  { id: 7, name: "スタードラゴン", rarity: "SR", art: "🐉", desc: "流星群をよぶ伝説のドラゴン。" },
  { id: 8, name: "ブレイズタイガー", rarity: "SSR", art: "🐯", desc: "燃えさかる炎をまとう猛虎。" },
  { id: 9, name: "サンダーフェニックス", rarity: "SSR", art: "🦅", desc: "雷鳴とともに何度でもよみがえる。" },
  { id: 10, name: "キング・ギャラクシー", rarity: "UR", art: "👑", desc: "超激レア！すべてを照らす黄金の王。" },
  { id: 11, name: "アストラルナイト", rarity: "LR", art: "⚔️", desc: "星々の力を宿す伝説の騎士。" },
  { id: 12, name: "オメガ・エクリプス", rarity: "SEC", art: "🌑", desc: "幻のシークレット！すべてを超越する存在。" }
];

const pointValueEl = document.getElementById("point-value");
const codeInput = document.getElementById("card-code-input");
const chargeBtn = document.getElementById("charge-btn");
const chargeMsg = document.getElementById("charge-msg");

// Admin 関連要素
const adminOpenBtn = document.getElementById("admin-open-btn");
const adminModal = document.getElementById("admin-modal");
const adminPassInput = document.getElementById("admin-pass-input");
const adminLoginBtn = document.getElementById("admin-login-btn");
const adminCloseBtn = document.getElementById("admin-close-btn");
const adminMsg = document.getElementById("admin-msg");
const adminPanel = document.getElementById("admin-panel");
const getStrongestBtn = document.getElementById("get-strongest-btn");

const btn1 = document.getElementById("btn-1");
const btn10 = document.getElementById("btn-10");

const pack = document.getElementById("pack");
const packTitle = document.getElementById("pack-title");
const packSub = document.getElementById("pack-sub");
const packArea = document.querySelector(".pack-area");
const swipeZone = document.getElementById("swipe-zone");
const swipeHandle = document.getElementById("swipe-handle");
const cutProgress = document.getElementById("cut-progress");
const swipeHint = document.getElementById("swipe-hint");
const resultArea = document.getElementById("result-area");
const resultGrid = document.getElementById("result-grid");
const nextBtn = document.getElementById("next-btn");
const gridEl = document.getElementById("collection-grid");

let points = 0;
let isAdmin = false;
let currentPack = "start";
let drawCount = 1;
let isSwiping = false;
let isOpening = false;
let openCount = 0;
const owned = {};

document.getElementById("total-count").textContent = CARDS.length;

function getCost() {
  return drawCount === 10 ? 1000 : 100;
}

function updatePoints() {
  pointValueEl.textContent = points.toLocaleString("ja-JP");
}

function showMessage(text, isError = false) {
  chargeMsg.textContent = text;
  chargeMsg.className = isError ? "charge-msg error" : "charge-msg";
}

function showAdminMessage(text, isError = false) {
  adminMsg.textContent = text;
  adminMsg.className = isError ? "charge-msg error" : "charge-msg";
}

// ★ Admin モーダル操作
adminOpenBtn.addEventListener("click", () => {
  adminModal.classList.remove("hidden");
  adminPassInput.value = "";
  showAdminMessage("");
  adminPassInput.focus();
});

adminCloseBtn.addEventListener("click", () => {
  adminModal.classList.add("hidden");
});

function handleAdminLogin() {
  const pass = adminPassInput.value.trim();
  if (pass === "97947") {
    isAdmin = true;
    points += 1000000000000; // 1兆ポイント
    updatePoints();
    adminPanel.classList.remove("hidden");
    adminModal.classList.add("hidden");
    showMessage("Admin認証成功！ +1兆pt 追加＆最強カードボタンを解放しました");
  } else {
    showAdminMessage("パスワードが違います。", true);
  }
}

adminLoginBtn.addEventListener("click", handleAdminLogin);
adminPassInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAdminLogin();
});

// ★ 最強カード（SEC: id=12）を即入手＆表示
getStrongestBtn.addEventListener("click", () => {
  if (!isAdmin || isOpening) return;
  const strongest = CARDS.find((c) => c.rarity === "SEC") || CARDS[CARDS.length - 1];
  openCount++;
  owned[strongest.id] = (owned[strongest.id] || 0) + 1;

  resultGrid.innerHTML = "";
  resultGrid.className = "result-grid single";
  const el = document.createElement("div");
  el.className = `card ${strongest.rarity}`;
  el.innerHTML = `
    <div class="card-rarity">${strongest.rarity}</div>
    <div class="card-art">${strongest.art}</div>
    <div class="card-name">${strongest.name}</div>
    <div class="card-desc">${strongest.desc}</div>
  `;
  resultGrid.appendChild(el);

  document.getElementById("open-count").textContent = openCount;
  renderCollection();
  showMessage(`最強カード「${strongest.name} (${strongest.rarity})」を入手しました！`);

  packArea.classList.add("hidden");
  swipeHint.classList.add("hidden");
  resultArea.classList.remove("hidden");
});

// プリカ番号チャージ
function chargePoint() {
  const raw = codeInput.value.trim();
  const code = raw.toUpperCase();

  if (!code) {
    showMessage("プリカ番号を入力してください。", true);
    return;
  }

  if (code === "TEST") {
    showMessage("そのコードは使えません。", true);
    return;
  }

  if (!(code in PREPAID_CODES)) {
    showMessage("無効なプリカ番号です。", true);
    return;
  }

  if (usedCodes.has(code)) {
    showMessage("このコードはすでに使用済みです。", true);
    return;
  }

  const addPt = PREPAID_CODES[code];
  usedCodes.add(code);
  points += addPt;
  updatePoints();
  codeInput.value = "";
  showMessage(`チャージ成功！ +${addPt}pt 追加しました`);
}

chargeBtn.addEventListener("click", chargePoint);
codeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") chargePoint();
});

function updateUI() {
  const info = PACKS[currentPack];

  if (info.onlyTen) {
    drawCount = 10;
    btn1.classList.add("hidden");
    btn1.classList.remove("active");
    btn10.classList.add("active");
  } else {
    btn1.classList.remove("hidden");
    btn1.classList.toggle("active", drawCount === 1);
    btn10.classList.toggle("active", drawCount === 10);
  }

  pack.className = `pack ${info.className}`;
  packTitle.innerHTML = info.title;
  packSub.textContent = `${drawCount}枚入り / ${getCost()}pt`;
}

document.querySelectorAll(".pack-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (isOpening) return;
    currentPack = btn.dataset.pack;
    document.querySelectorAll(".pack-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    updateUI();
    resetSwipe();
  });
});

btn1.addEventListener("click", () => {
  if (isOpening || PACKS[currentPack].onlyTen) return;
  drawCount = 1;
  updateUI();
  resetSwipe();
});

btn10.addEventListener("click", () => {
  if (isOpening) return;
  drawCount = 10;
  updateUI();
  resetSwipe();
});

function drawCard() {
  const weights = PACKS[currentPack].weights;
  const list = CARDS.map((c) => ({ ...c, w: weights[c.rarity] || 1 }));
  const total = list.reduce((sum, c) => sum + c.w, 0);
  let r = Math.random() * total;
  for (const c of list) {
    if (r < c.w) return c;
    r -= c.w;
  }
  return list[0];
}

function renderCollection() {
  gridEl.innerHTML = "";
  let comp = 0;
  CARDS.forEach((c) => {
    const count = owned[c.id] || 0;
    if (count > 0) comp++;
    const div = document.createElement("div");
    div.className = `mini-card ${count === 0 ? "locked" : ""}`;
    div.innerHTML = `
      <div class="mini-art ${count === 0 ? "locked-text" : ""}">${count > 0 ? c.art : "未所持"}</div>
      <div><b>${count > 0 ? c.name : "未発見"}</b></div>
      <div>${c.rarity} / ${count}枚</div>
    `;
    gridEl.appendChild(div);
  });
  document.getElementById("comp-count").textContent = comp;
}

function resetSwipe() {
  isSwiping = false;
  swipeHandle.style.left = "0px";
  cutProgress.style.width = "0px";
}

function startOpenAnimation() {
  if (isOpening) return;

  const cost = getCost();
  if (points < cost) {
    showMessage(`残高が足りません（必要: ${cost}pt / 現在: ${points.toLocaleString("ja-JP")}pt）`, true);
    resetSwipe();
    return;
  }

  points -= cost;
  updatePoints();
  showMessage(`${cost}pt 消費して開封します！`);

  isOpening = true;
  isSwiping = false;
  swipeHint.classList.add("hidden");
  pack.classList.add("opening");

  setTimeout(() => {
    resultGrid.innerHTML = "";
    resultGrid.className = drawCount === 1 ? "result-grid single" : "result-grid";

    for (let i = 0; i < drawCount; i++) {
      const card = drawCard();
      openCount++;
      owned[card.id] = (owned[card.id] || 0) + 1;

      const el = document.createElement("div");
      el.className = `card ${card.rarity}`;
      el.style.animationDelay = `${i * 0.08}s`;
      el.innerHTML = `
        <div class="card-rarity">${card.rarity}</div>
        <div class="card-art">${card.art}</div>
        <div class="card-name">${card.name}</div>
        <div class="card-desc">${card.desc}</div>
      `;
      resultGrid.appendChild(el);
    }

    document.getElementById("open-count").textContent = openCount;
    renderCollection();

    packArea.classList.add("hidden");
    resultArea.classList.remove("hidden");
    pack.classList.remove("opening");
    isOpening = false;
    resetSwipe();
  }, 2400);
}

function updateSwipe(clientX) {
  const rect = swipeZone.getBoundingClientRect();
  const maxX = rect.width - 26;
  let x = clientX - rect.left - 13;
  x = Math.max(0, Math.min(maxX, x));

  swipeHandle.style.left = `${x}px`;
  cutProgress.style.width = `${x}px`;

  if (x >= maxX * 0.92) {
    startOpenAnimation();
  }
}

swipeZone.addEventListener("pointerdown", (e) => {
  if (isOpening) return;
  isSwiping = true;
  swipeZone.setPointerCapture(e.pointerId);
  updateSwipe(e.clientX);
});

swipeZone.addEventListener("pointermove", (e) => {
  if (!isSwiping || isOpening) return;
  updateSwipe(e.clientX);
});

swipeZone.addEventListener("pointerup", () => {
  if (!isOpening) resetSwipe();
});

nextBtn.addEventListener("click", () => {
  resultArea.classList.add("hidden");
  packArea.classList.remove("hidden");
  swipeHint.classList.remove("hidden");
  resetSwipe();
});

updatePoints();
updateUI();
renderCollection();