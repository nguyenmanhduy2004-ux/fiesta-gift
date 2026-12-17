(function () {
  "use strict";

  const STORAGE_KEY = "fiesta-support-demo-v1";

  const defaultState = {
    profile: {
      name: "山田 あかり",
      userId: "akari_yamada",
      initial: "あ"
    },
    ui: {
      celebrationDemo: false
    },
    anniversaries: [
      {
        id: "own-1",
        owner: "me",
        anniversaryKind: "personal",
        title: "わたしの誕生日",
        type: "誕生日",
        date: "2027-01-18",
        reservationCycleYear: 2027,
        registrationHour: "2026-12-08T00:00",
        revealAt: "2027-01-18T00:00",
        sharedWith: ["佐藤 みなみ", "鈴木 直樹"],
        items: [
          { id: "item-1", type: "product", title: "ワイヤレスイヤホン", note: "白かベージュだとうれしい", reservedBy: null },
          { id: "item-2", type: "product", title: "香水", note: "さわやかな香り", reservedBy: "佐藤 みなみ" },
          { id: "item-3", type: "hint", title: "香りがよく、部屋で使える雑貨", note: "", reservedBy: null }
        ]
      },
      {
        id: "own-2",
        owner: "me",
        anniversaryKind: "joint",
        jointPartner: "佐藤 みなみ",
        creator: "me",
        title: "クリスマス",
        type: "クリスマス",
        date: "2026-12-24",
        reservationCycleYear: 2026,
        registrationHour: "2026-12-08T00:00",
        revealAt: "2026-12-24T00:00",
        jointDemoMode: "open",
        sharedWith: ["鈴木 直樹"],
        items: [
          { id: "item-4", type: "hint", title: "落ち着いた色の冬に使える小物", note: "", reservedBy: null }
        ],
        partnerItems: [
          { id: "joint-item-1", type: "product", title: "レザーカードケース", note: "黒かネイビーが好き", reservedBy: null },
          { id: "joint-item-2", type: "hint", title: "冬のお出かけで使えるもの", note: "", reservedBy: "鈴木 直樹" }
        ]
      }
    ],
    sharedAnniversaries: [
      {
        id: "shared-1",
        owner: "佐藤 みなみ",
        anniversaryKind: "personal",
        title: "みなみの誕生日",
        type: "誕生日",
        date: "2026-12-24",
        reservationCycleYear: 2026,
        revealDate: "2026-12-17",
        demoMode: "open",
        items: [
          { id: "shared-item-1", type: "product", title: "ヘッドホン", note: "通学で使いたい", reservedBy: null },
          { id: "shared-item-2", type: "product", title: "香水", note: "甘すぎない香り", reservedBy: "鈴木 直樹" },
          { id: "shared-item-3", type: "hint", title: "香りの良い雑貨", note: "", reservedBy: null }
        ]
      },
      {
        id: "shared-2",
        owner: "鈴木 直樹",
        anniversaryKind: "personal",
        title: "直樹の誕生日",
        type: "誕生日",
        date: "2027-02-10",
        reservationCycleYear: 2027,
        revealDate: "2027-02-03",
        demoMode: "locked",
        items: [
          { id: "shared-item-4", type: "product", title: "非公開の商品", note: "", reservedBy: null },
          { id: "shared-item-5", type: "hint", title: "落ち着いた色の実用品", note: "", reservedBy: null }
        ]
      }
    ],
    contacts: [
      { id: "contact-1", name: "佐藤 みなみ", relation: "友人" },
      { id: "contact-2", name: "鈴木 直樹", relation: "友人" },
      { id: "contact-3", name: "山田 美咲", relation: "家族" }
    ],
    pendingFriendRequests: [
      { id: "friend-request-1", name: "高橋 さくら", userId: "sakura_takahashi" }
    ],
    pendingGroupInvitations: [
      { id: "group-invite-1", owner: "高橋 さくら", title: "さくらの誕生日", date: "2027-03-02" }
    ],
    notifications: [
      { id: "notice-1", text: "みなみの誕生日リストが公開されました", read: false },
      { id: "notice-2", text: "クリスマスまであと17日です", read: true }
    ],
    giftHistory: [
      { id: "history-1", anniversaryTitle: "わたしの誕生日", anniversaryDate: "2026-01-18", itemTitle: "マグカップ", giver: "佐藤 みなみ", giverUserId: "minami_sato", recordedAt: "2026-01-19T00:00:00+09:00" },
      { id: "history-2", anniversaryTitle: "わたしの誕生日", anniversaryDate: "2026-01-18", itemTitle: "ブランケット", giver: "鈴木 直樹（退会済み）", giverUserId: null, recordedAt: "2026-01-19T00:00:00+09:00" }
    ]
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function loadState() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return clone(defaultState);
      const parsed = JSON.parse(stored);
      parsed.profile = { ...defaultState.profile, ...parsed.profile };
      parsed.ui = { ...defaultState.ui, ...parsed.ui };
      parsed.giftHistory = Array.isArray(parsed.giftHistory) ? parsed.giftHistory : clone(defaultState.giftHistory);
      parsed.pendingFriendRequests = Array.isArray(parsed.pendingFriendRequests) ? parsed.pendingFriendRequests : clone(defaultState.pendingFriendRequests);
      parsed.pendingGroupInvitations = Array.isArray(parsed.pendingGroupInvitations) ? parsed.pendingGroupInvitations : clone(defaultState.pendingGroupInvitations);
      delete parsed.profile.email;
      parsed.anniversaries?.forEach((anniversary) => {
        anniversary.anniversaryKind ||= "personal";
        anniversary.partnerItems ||= [];
        anniversary.pendingInvites ||= [];
        anniversary.items?.forEach((item) => {
          if (item.reservedBy === "other") item.reservedBy = anniversary.sharedWith?.[0] || null;
        });
      });
      parsed.sharedAnniversaries?.forEach((anniversary) => {
        anniversary.anniversaryKind ||= "personal";
        anniversary.items?.forEach((item) => {
          if (item.reservedBy === "other") item.reservedBy = "鈴木 直樹";
        });
      });
      return parsed;
    } catch (error) {
      return clone(defaultState);
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      toast("保存できませんでした", "ブラウザの空き容量と設定を確認してね。");
    }
  }

  function resetState() {
    state = clone(defaultState);
    saveState();
  }

  function deleteStoredState() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_error) {
      // The mockup continues even when localStorage is unavailable.
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function safeHttpUrl(value) {
    if (!value) return "";
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch (_error) {
      return "";
    }
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener("load", () => resolve(String(reader.result || "")));
      reader.addEventListener("error", () => reject(reader.error));
      reader.readAsDataURL(file);
    });
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function queryParam(name) {
    return new URLSearchParams(window.location.hash.split("?")[1]).get(name);
  }

  function formatDateObject(date, fallback = "日付未設定") {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return fallback;
    return new Intl.DateTimeFormat("ja-JP", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "short"
    }).format(date);
  }

  function parseLocalDate(value) {
    if (!value) return null;
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function formatDate(value) {
    return formatDateObject(parseLocalDate(value), value || "日付未設定");
  }

  function jstHourValue(date) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      hourCycle: "h23"
    }).formatToParts(date);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}T${values.hour}:00`;
  }

  function nextJstHourValue() {
    const now = new Date();
    if (now.getUTCMinutes() || now.getUTCSeconds() || now.getUTCMilliseconds()) {
      now.setUTCHours(now.getUTCHours() + 1, 0, 0, 0);
    }
    return jstHourValue(now);
  }

  function annualDateForYear(value, year) {
    const registeredDate = parseLocalDate(value);
    if (!registeredDate) return null;
    const month = registeredDate.getMonth();
    const day = registeredDate.getDate();
    const isLeapDay = month === 1 && day === 29;
    const isLeapYear = new Date(year, 1, 29).getMonth() === 1;
    return new Date(year, month, isLeapDay && !isLeapYear ? 28 : day);
  }

  function localDateKey(date) {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function canCancelReservation(anniversary) {
    const cycleYear = Number(anniversary.reservationCycleYear || String(anniversary.date).slice(0, 4));
    const cancellationDeadlineHour = `${localDateKey(annualDateForYear(anniversary.date, cycleYear))}T23:00`;
    return jstHourValue(new Date()) <= cancellationDeadlineHour;
  }

  function isAnniversaryDayJst(anniversary) {
    const cycleYear = Number(anniversary.reservationCycleYear || String(anniversary.date).slice(0, 4));
    const anniversaryDate = localDateKey(annualDateForYear(anniversary.date, cycleYear));
    return jstHourValue(new Date()).slice(0, 10) === anniversaryDate;
  }

  function nextAnnualDate(value, reference = new Date()) {
    const registeredDate = parseLocalDate(value);
    if (!registeredDate) return null;
    const today = new Date(reference);
    today.setHours(0, 0, 0, 0);
    let nextDate = annualDateForYear(value, today.getFullYear());
    if (nextDate < today) {
      nextDate = annualDateForYear(value, today.getFullYear() + 1);
    }
    return nextDate;
  }

  function shiftStoredYear(value, years) {
    if (!value || !/^\d{4}/.test(value)) return value;
    const targetYear = Number(value.slice(0, 4)) + years;
    const suffix = value.slice(4);
    const adjustedSuffix = suffix.startsWith("-02-29") && new Date(targetYear, 1, 29).getMonth() !== 1
      ? `-02-28${suffix.slice(6)}`
      : suffix;
    return `${targetYear}${adjustedSuffix}`;
  }

  function rolloverAnnualCycles() {
    let changed = false;
    const entries = [...state.anniversaries, ...state.sharedAnniversaries];
    entries.forEach((anniversary) => {
      const nextDate = nextAnnualDate(anniversary.date);
      if (!nextDate) return;
      const nextCycleYear = nextDate.getFullYear();
      const storedCycleYear = Number(anniversary.reservationCycleYear || String(anniversary.date).slice(0, 4));
      if (nextCycleYear > storedCycleYear) {
        const elapsedYears = nextCycleYear - storedCycleYear;
        if (state.anniversaries.includes(anniversary)) {
          anniversary.items
            .filter((item) => item.reservedBy)
            .forEach((item) => {
              state.giftHistory.push({
                id: uid("history"),
                anniversaryTitle: anniversary.title,
                anniversaryDate: localDateKey(annualDateForYear(anniversary.date, storedCycleYear)),
                itemTitle: item.title,
                giver: item.reservedBy === "me" ? state.profile.name : item.reservedBy,
                giverUserId: item.reservedBy === "me" ? "user-current" : `user-${String(item.reservedBy).replaceAll(" ", "-")}`,
                recordedAt: new Date().toISOString()
              });
            });
        }
        [anniversary.items, anniversary.partnerItems || []].forEach((items) => {
          items.forEach((item) => { item.reservedBy = null; });
        });
        anniversary.revealAt = shiftStoredYear(anniversary.revealAt, elapsedYears);
        anniversary.revealDate = shiftStoredYear(anniversary.revealDate, elapsedYears);
        anniversary.reservationCycleYear = nextCycleYear;
        if (Object.hasOwn(anniversary, "demoMode")) anniversary.demoMode = "locked";
        changed = true;
      } else if (!anniversary.reservationCycleYear) {
        anniversary.reservationCycleYear = storedCycleYear;
        changed = true;
      }
    });
    if (changed) saveState();
  }

  rolloverAnnualCycles();

  function formatAnnualDate(value) {
    return formatDateObject(nextAnnualDate(value), value || "日付未設定");
  }

  function daysUntil(value) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = nextAnnualDate(value, today);
    if (!target) return 0;
    return Math.ceil((target - today) / 86400000);
  }

  function annualRevealDate(anniversary) {
    const registeredDate = parseLocalDate(anniversary.date);
    const registeredRevealDate = parseLocalDate(anniversary.revealDate);
    const nextDate = nextAnnualDate(anniversary.date);
    if (!registeredDate || !registeredRevealDate || !nextDate) return anniversary.revealDate;
    const leadDays = Math.round((registeredDate - registeredRevealDate) / 86400000);
    const nextRevealDate = new Date(nextDate);
    nextRevealDate.setDate(nextRevealDate.getDate() - leadDays);
    return formatDateObject(nextRevealDate, anniversary.revealDate);
  }

  function daysLabel(value) {
    const days = daysUntil(value);
    if (days === 0) return "今日";
    if (days < 0) return `${Math.abs(days)}日前`;
    return `あと${days}日`;
  }

  function countdownLabel(value) {
    const target = nextAnnualDate(value);
    if (!target) return "日付未設定";
    const now = new Date();
    const difference = target.getTime() - now.getTime();
    if (difference <= 0 && difference > -86400000) return "今日は記念日！";
    if (difference <= 0) return "次の記念日を準備中";
    const totalHours = Math.floor(difference / 3600000);
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return days > 0 ? `あと ${days}日 ${hours}時間` : `あと ${hours}時間`;
  }

  function isCelebrating(anniversary) {
    return Boolean(state.ui.celebrationDemo || isAnniversaryDayJst(anniversary));
  }

  function giftBoxMarkup(anniversary, extraClass = "") {
    const open = isCelebrating(anniversary);
    return `<div class="gift-box ${extraClass} ${open ? "is-open" : ""}" aria-hidden="true"><span class="gift-sparkles">✦</span><span class="gift-lid"></span><span class="gift-ribbon"></span><span class="gift-body"></span></div>`;
  }

  function refreshCountdowns(root = document) {
    root.querySelectorAll("[data-countdown-date]").forEach((node) => {
      node.textContent = countdownLabel(node.dataset.countdownDate);
    });
  }

  function toast(title, message) {
    let region = document.querySelector(".toast-region");
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      document.body.append(region);
    }
    const item = document.createElement("div");
    item.className = "toast";
    item.innerHTML = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(message)}</span>`;
    region.append(item);
    window.setTimeout(() => item.remove(), 3600);
  }

  function setProfileUI() {
    document.querySelectorAll("[data-profile-name]").forEach((node) => {
      node.textContent = state.profile.name;
    });
    document.querySelectorAll("[data-profile-initial]").forEach((node) => {
      node.textContent = state.profile.initial || state.profile.name.slice(0, 1);
    });
  }

  function bindCommonActions() {
    setProfileUI();
    document.querySelectorAll("[data-action='reset-demo']").forEach((button) => {
      button.addEventListener("click", () => {
        if(!confirm("記念日や予約をデモの初期状態に戻しますか？")) return;
        resetState();
        toast("デモデータを初期化しました", "画面を初期状態に戻します");
        window.setTimeout(() => window.location.reload(), 500);
      });
    });
    document.querySelectorAll("[data-action='logout']").forEach((button) => {
      button.addEventListener("click", () => {
        toast("ログアウトしました", "これはモックアップ上の疑似動作です");
        window.setTimeout(() => { window.location.href = "#login"; }, 450);
      });
    });
  }

  function initLogin() {
    const form = document.querySelector("#login-form");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      toast("ログインしました", "ホーム画面へ移動します");
      window.setTimeout(() => { window.location.href = "#home"; }, 450);
    });
  }

  function initRegister() {
    const form = document.querySelector("#register-form");
    if (!form) return;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const userId = String(data.get("userId") || "").trim();
      const password = String(data.get("password") || "");
      const passwordConfirm = String(data.get("passwordConfirm") || "");
      if (password !== passwordConfirm) {
        toast("確認用パスワードが一致しません", "同じパスワードを入力してください");
        return;
      }
      state.profile.userId = userId;
      saveState();
      toast("アカウントを作成しました", `${userId} としてホーム画面へ移動します`);
      window.setTimeout(() => { window.location.href = "#home"; }, 500);
    });
  }

  function ownCard(item) {
    const joint = item.anniversaryKind === "joint";
    const celebrating = isCelebrating(item);
    return `
      <article class="anniversary-card gift-card ${celebrating ? "celebration-card" : ""}">
        <div class="card-top">
          <span class="badge">${joint ? "共同記念日" : escapeHtml(item.type)}</span>
          <span class="status status-open">${celebrating ? "おめでとう！" : "毎年繰り返し"}</span>
        </div>
        ${giftBoxMarkup(item)}
        <p class="anniversary-date">${escapeHtml(formatAnnualDate(item.date))}</p>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="days-count" data-countdown-date="${escapeHtml(item.date)}">${escapeHtml(countdownLabel(item.date))}</p>
        <p class="subtle">${joint ? `${escapeHtml(item.jointPartner || "共同参加者")}さんとの記念日・あなたの候補 ${item.items.length}件` : `候補 ${item.items.length}件・共有 ${item.sharedWith.length}人`}</p>
        <div class="btn-row">
          ${joint ? `<a class="btn btn-sm" href="#joint-detail?id=${encodeURIComponent(item.id)}">共同記念日を見る</a>` : ""}
          <a class="btn ${joint ? "btn-secondary" : ""} btn-sm" href="#wishlist?id=${encodeURIComponent(item.id)}">${joint ? "自分のリスト" : "欲しいものを管理"}</a>
          <a class="btn btn-quiet btn-sm" href="#anniversary-edit?id=${encodeURIComponent(item.id)}">編集</a>
        </div>
      </article>`;
  }

  function sharedCard(item) {
    const open = item.demoMode === "open";
    const celebrating = isCelebrating(item);
    return `
      <article class="anniversary-card gift-card ${celebrating ? "celebration-card" : ""}">
        <div class="card-top">
          <span class="badge">${escapeHtml(item.owner)}</span>
          <span class="status ${open ? "status-open" : "status-locked"}">${open ? "公開中" : "公開前"}</span>
        </div>
        ${giftBoxMarkup(item)}
        <p class="anniversary-date">${escapeHtml(formatAnnualDate(item.date))}</p>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="days-count" data-countdown-date="${escapeHtml(item.date)}">${escapeHtml(countdownLabel(item.date))}</p>
        <p class="subtle">${open ? `候補 ${item.items.length}件を確認できます` : `${annualRevealDate(item)}に公開予定`}</p>
        <div class="btn-row">
          <a class="btn btn-sm ${open ? "" : "btn-secondary"}" href="#shared-detail?id=${encodeURIComponent(item.id)}">詳細を見る</a>
        </div>
      </article>`;
  }

  function initHome() {
    const ownList = document.querySelector("#own-anniversaries");
    const sharedList = document.querySelector("#shared-anniversaries");
    const celebrationToggle = document.querySelector("#celebration-demo-toggle");

    function renderCards() {
      if (ownList) ownList.innerHTML = state.anniversaries.map(ownCard).join("");
      if (sharedList) sharedList.innerHTML = state.sharedAnniversaries.map(sharedCard).join("");
      refreshCountdowns();
      if (celebrationToggle) {
        celebrationToggle.setAttribute("aria-pressed", String(state.ui.celebrationDemo));
        celebrationToggle.textContent = state.ui.celebrationDemo ? "通常表示に戻す" : "当日演出を試す";
      }
    }

    celebrationToggle?.addEventListener("click", () => {
      state.ui.celebrationDemo = !state.ui.celebrationDemo;
      saveState();
      renderCards();
      if (state.ui.celebrationDemo) toast("おめでとうございます！", "プレゼントボックスが開きました");
    });
    renderCards();


    const unread = state.notifications.filter((item) => !item.read);
    const notification = document.querySelector("#notification-summary");
    if (notification) {
      notification.innerHTML = unread.length
        ? `<strong>${unread.length}件のお知らせがあります</strong><span>${escapeHtml(unread[0].text)}</span>`
        : "<strong>新しいお知らせはありません</strong><span>公開通知はここに表示されます</span>";
    }
    const metrics = {
      "metric-own": state.anniversaries.length,
      "metric-shared": state.sharedAnniversaries.length,
      "metric-reserved": [...state.sharedAnniversaries.flatMap(a=>a.items), ...state.anniversaries.flatMap(a=>a.partnerItems||[])].filter(i=>i.reservedBy==="me").length
    };
    Object.entries(metrics).forEach(([id, value]) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    });
  }

  function initAnniversaryEdit() {
    const form = document.querySelector("#anniversary-form");
    if (!form) return;
    const id = queryParam("id");
    const item = state.anniversaries.find((entry) => entry.id === id);
    const dateInput = form.elements.date;
    const revealAtInput = form.elements.revealAt;
    const jointPartnerField = document.querySelector("#joint-partner-field");
    const jointPartnerInput = form.elements.jointPartner;
    const registrationHour = item?.registrationHour || nextJstHourValue();

    function syncAnniversaryKind() {
      const joint = form.elements.anniversaryKind.value === "joint";
      jointPartnerField.hidden = !joint;
      const establishedJoint = Boolean(item?.anniversaryKind === "joint");
      jointPartnerInput.required = joint && !establishedJoint;
      jointPartnerInput.disabled = !joint || establishedJoint;
    }

    function syncRevealRange(resetToDefault = false) {
      if (!dateInput.value) return;
      const defaultValue = `${dateInput.value}T00:00`;
      const maximumValue = `${dateInput.value}T23:00`;
      revealAtInput.min = registrationHour;
      revealAtInput.max = maximumValue;
      if (registrationHour > maximumValue) {
        revealAtInput.setCustomValidity("記念日は登録時点以降の日付を指定してください。");
        return;
      }
      revealAtInput.setCustomValidity("");
      if (resetToDefault || !revealAtInput.value || revealAtInput.value < registrationHour || revealAtInput.value > maximumValue) {
        revealAtInput.value = defaultValue < registrationHour ? registrationHour : defaultValue;
      }
    }

    if (item) {
      form.elements.anniversaryKind.value = item.anniversaryKind || "personal";
      jointPartnerInput.value = item.jointPartner || "";
      if (item.anniversaryKind === "joint") {
        form.querySelectorAll('input[name="anniversaryKind"]').forEach((input) => { input.disabled = true; });
      }
      form.elements.title.value = item.title;
      form.elements.type.value = item.type;
      form.elements.date.value = item.date;
      form.elements.revealAt.value = item.revealAt || `${item.date}T00:00`;
      document.querySelector("#form-title").textContent = "記念日を編集";
      document.querySelector("#delete-anniversary").hidden = false;
    }
    syncAnniversaryKind();
    syncRevealRange(false);
    form.querySelectorAll('input[name="anniversaryKind"]').forEach((input) => {
      input.addEventListener("change", syncAnniversaryKind);
    });
    dateInput.addEventListener("change", () => syncRevealRange(true));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      syncRevealRange(false);
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const currentHour = jstHourValue(new Date());
      const previousRevealAt = item?.revealAt || (item ? `${item.date}T00:00` : "");
      const anniversaryKind = String(data.get("anniversaryKind") || item?.anniversaryKind || "personal");
      const payload = {
        title: String(data.get("title") || "").trim(),
        type: String(data.get("type") || "その他"),
        anniversaryKind,
        jointPartner: anniversaryKind === "joint" ? String(data.get("jointPartner") || item?.jointPartner || "") : "",
        creator: "me",
        date: String(data.get("date") || ""),
        registrationHour,
        revealAt: String(data.get("revealAt") || "")
      };
      let savedId = id;
      if (item) {
        Object.assign(item, payload);
        item.partnerItems = anniversaryKind === "joint" ? (item.partnerItems || []) : [];
        delete item.revealDays;
      } else {
        savedId = uid("own");
        state.anniversaries.push({
          id: savedId,
          owner: "me",
          ...payload,
          reservationCycleYear: Number(payload.date.slice(0, 4)),
          sharedWith: [],
          items: [],
          partnerItems: []
        });
      }
      saveState();
      const becamePrivate = Boolean(item && previousRevealAt <= currentHour && payload.revealAt > currentHour);
      toast(
        "記念日を保存しました",
        becamePrivate ? "公開日時を未来へ変更したため、再び非公開になりました" : anniversaryKind === "joint" ? `${payload.jointPartner}さんを相手として共同記念日が成立しました` : "次に欲しいものを登録できます"
      );
      window.setTimeout(() => { window.location.href = `#wishlist?id=${encodeURIComponent(savedId)}`; }, 500);
    });

    const deleteButton = document.querySelector("#delete-anniversary");
    if (deleteButton) {
      deleteButton.addEventListener("click", () => {
        if (!item || !window.confirm("この記念日を削除しますか？予約が存在する場合は解除されます。")) return;
        state.anniversaries = state.anniversaries.filter((entry) => entry.id !== item.id);
        saveState();
        window.location.href = "#home";
      });
    }
  }

  function wishlistRow(item, showReservations) {
    const productUrl = safeHttpUrl(item.url);
    const price = item.price === "" || item.price == null ? "" : String(item.price);
    const reserverName = item.reservedBy === "me" ? state.profile.name : item.reservedBy;
    return `
      <article class="list-item" data-item-id="${escapeHtml(item.id)}">
        <div class="list-item-main">
          ${item.type === "product" && item.imageData
            ? `<img class="item-image" src="${escapeHtml(item.imageData)}" alt="${escapeHtml(item.title)}の登録画像">`
            : `<div class="item-icon" aria-hidden="true">${item.type === "hint" ? "✦" : "Gift"}</div>`}
          <div class="item-copy">
            <span class="badge">${item.type === "hint" ? "ヒント" : "商品"}</span>
            <h3>${escapeHtml(item.title)}</h3>
            ${item.type === "product" ? `<p>${escapeHtml(item.note || "メモなし")}</p>` : ""}
            ${item.type === "product" ? `<div class="item-meta">
              ${price ? `<span>価格: ${escapeHtml(price)}</span>` : ""}
              ${productUrl ? `<a href="${escapeHtml(productUrl)}" target="_blank" rel="noopener noreferrer">商品ページを開く</a>` : ""}
              ${item.imageName ? `<span>画像: ${escapeHtml(item.imageName)}</span>` : ""}
            </div>` : ""}
          </div>
        </div>
        <div class="item-actions">
          ${showReservations
            ? item.reservedBy
              ? `<span class="status status-reserved">${escapeHtml(reserverName)}さんが予約中</span>`
              : '<span class="status status-open">未予約</span>'
            : ""}
          <button class="btn btn-quiet btn-sm" type="button" data-edit-item="${escapeHtml(item.id)}">編集</button>
          <button class="btn btn-danger btn-sm" type="button" data-delete-item="${escapeHtml(item.id)}">削除</button>
        </div>
      </article>`;
  }

  function initWishlist() {
    const list = document.querySelector("#wishlist-items");
    if (!list) return;
    const anniversaryId = queryParam("id") || state.anniversaries[0]?.id;
    const anniversary = state.anniversaries.find((entry) => entry.id === anniversaryId);
    if (!anniversary) {
      list.innerHTML = '<div class="empty-state"><h2>記念日が見つかりません</h2><a class="btn" href="#home">ホームへ戻る</a></div>';
      return;
    }
    document.querySelector("#wishlist-title").textContent = anniversary.anniversaryKind === "joint"
      ? `${anniversary.title}｜あなたのリスト`
      : anniversary.title;
    document.querySelector("#share-link").href = `#share?id=${encodeURIComponent(anniversary.id)}`;

    const modalBackdrop = document.querySelector("#item-modal-backdrop");
    const modal = document.querySelector("#item-modal");
    const form = document.querySelector("#item-form");
    const addButton = document.querySelector("#add-item");
    const currentImageName = document.querySelector("#current-image-name");
    const titleLabel = document.querySelector("#item-title-label");
    const productFields = document.querySelectorAll("[data-product-field]");
    let editingId = null;
    let showOwnerReservations = isAnniversaryDayJst(anniversary);

    function syncItemTypeFields() {
      const isHint = form.elements.type.value === "hint";
      titleLabel.textContent = isHint ? "ヒント本文" : "商品名";
      form.elements.title.placeholder = isHint ? "例：落ち着いた色の冬に使える小物" : "例：ワイヤレスイヤホン";
      productFields.forEach((field) => {
        field.hidden = isHint;
        field.querySelectorAll("input, textarea").forEach((input) => {
          input.disabled = isHint;
        });
      });
    }

    function render() {
      list.innerHTML = anniversary.items.length
        ? anniversary.items.map((item) => wishlistRow(item, showOwnerReservations)).join("")
        : '<div class="empty-state"><h3>欲しいものはまだありません</h3><p>商品名またはヒントを登録してください。</p></div>';
      document.querySelector("#item-count").textContent = anniversary.items.length;
      addButton.disabled = anniversary.items.length >= 20;
      addButton.title = addButton.disabled ? "登録上限の20件に達しています" : "";
      document.querySelectorAll("[data-owner-reservation-mode]").forEach((button) => {
        const isDayMode = button.dataset.ownerReservationMode === "anniversary-day";
        button.setAttribute("aria-pressed", String(showOwnerReservations === isDayMode));
      });
      bindRows();
    }

    function openModal(item) {
      if (!item && anniversary.items.length >= 20) {
        toast("登録上限に達しています", "一つの記念日には合計20件まで登録できます");
        return;
      }
      editingId = item?.id || null;
      form.reset();
      form.elements.type.value = item?.type || "product";
      form.elements.title.value = item?.title || "";
      form.elements.url.value = item?.url || "";
      form.elements.price.value = item?.price ?? "";
      form.elements.note.value = item?.note || "";
      currentImageName.textContent = item?.imageName ? `登録済み画像: ${item.imageName}` : "画像は選択されていません。";
      syncItemTypeFields();
      document.querySelector("#item-modal-title").textContent = item ? "候補を編集" : "候補を追加";
      modalBackdrop.hidden = false;
      modal.hidden = false;
      form.elements.title.focus();
    }

    function closeModal() {
      modalBackdrop.hidden = true;
      modal.hidden = true;
      editingId = null;
    }

    function bindRows() {
      list.querySelectorAll("[data-edit-item]").forEach((button) => {
        button.addEventListener("click", () => {
          openModal(anniversary.items.find((item) => item.id === button.dataset.editItem));
        });
      });
      list.querySelectorAll("[data-delete-item]").forEach((button) => {
        button.addEventListener("click", () => {
          if (!window.confirm("この候補を削除しますか？予約が存在する場合は解除されます。")) return;
          anniversary.items = anniversary.items.filter((item) => item.id !== button.dataset.deleteItem);
          saveState();
          render();
          toast("候補を削除しました", "デモデータを更新しました");
        });
      });
    }

    document.querySelector("#add-item").addEventListener("click", () => openModal());
    form.querySelectorAll('input[name="type"]').forEach((input) => {
      input.addEventListener("change", syncItemTypeFields);
    });
    document.querySelectorAll("[data-owner-reservation-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        showOwnerReservations = button.dataset.ownerReservationMode === "anniversary-day";
        render();
      });
    });
    document.querySelectorAll("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeModal();
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!editingId && anniversary.items.length >= 20) {
        toast("登録上限に達しています", "候補を削除してから追加してください");
        return;
      }
      const data = new FormData(form);
      const existingItem = anniversary.items.find((item) => item.id === editingId);
      if (editingId && !window.confirm("この候補を変更しますか？予約が存在する場合は解除されます。")) return;
      const itemType = String(data.get("type"));
      const imageFile = form.elements.image.files[0];
      let imageData = itemType === "hint" ? "" : existingItem?.imageData || "";
      let imageName = itemType === "hint" ? "" : existingItem?.imageName || "";
      if (itemType === "product" && imageFile) {
        try {
          imageData = await fileToDataUrl(imageFile);
          imageName = imageFile.name;
        } catch (_error) {
          toast("画像を読み込めませんでした", "別の画像を選択してください");
          return;
        }
      }
      const payload = {
        type: itemType,
        title: String(data.get("title") || "").trim(),
        imageData,
        imageName,
        url: itemType === "product" ? safeHttpUrl(String(data.get("url") || "").trim()) : "",
        price: itemType === "product" ? String(data.get("price") || "").trim() : "",
        note: itemType === "product" ? String(data.get("note") || "").trim() : ""
      };
      if (editingId) {
        Object.assign(existingItem, payload);
        existingItem.reservedBy = null;
      } else {
        anniversary.items.push({ id: uid("item"), ...payload, reservedBy: null });
      }
      saveState();
      closeModal();
      render();
      toast("候補を保存しました", payload.type === "hint" ? "ヒントとして登録しました" : "商品として登録しました");
    });
    render();
  }

  function initShare() {
    const anniversaryId = queryParam("id") || state.anniversaries[0]?.id;
    const anniversary = state.anniversaries.find((entry) => entry.id === anniversaryId);
    const list = document.querySelector("#contact-list");
    if (!anniversary || !list) return;
    anniversary.pendingInvites ||= [];
    anniversary.linkUsage ||= { group: false, friend: false };
    document.querySelector("#share-title").textContent = anniversary.title;
    document.querySelector("#wishlist-link").href = `#wishlist?id=${encodeURIComponent(anniversary.id)}`;

    function render() {
      const inviteableContacts = state.contacts.filter((contact) => contact.name !== anniversary.jointPartner);
      list.innerHTML = inviteableContacts.map((contact) => `
        <label class="list-item">
          <span class="list-item-main">
            <span class="avatar">${escapeHtml(contact.name.slice(0, 1))}</span>
            <span class="item-copy"><strong>${escapeHtml(contact.name)}</strong><p>${escapeHtml(contact.relation)}</p></span>
          </span>
          <span class="check-row">
            <input type="checkbox" value="${escapeHtml(contact.name)}" ${anniversary.sharedWith.includes(contact.name) || anniversary.pendingInvites.includes(contact.name) ? "checked" : ""} ${anniversary.pendingInvites.includes(contact.name) ? "disabled" : ""}>
            <span>${anniversary.sharedWith.includes(contact.name) ? "参加中" : anniversary.pendingInvites.includes(contact.name) ? "承認待ち" : "招待する"}</span>
          </span>
        </label>`).join("");
      renderPendingRequests();
      syncLinkButtons();
    }

    document.querySelector("#share-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const selectedUsers = Array.from(list.querySelectorAll("input:checked:not(:disabled)")).map((input) => input.value);
      const removedUsers = anniversary.sharedWith.filter((name) => !selectedUsers.includes(name));
      const newInvites = selectedUsers.filter((name) => !anniversary.sharedWith.includes(name) && !anniversary.pendingInvites.includes(name));
      [anniversary.items, anniversary.partnerItems || []].forEach((items) => {
        items.forEach((item) => {
          if (removedUsers.includes(item.reservedBy)) item.reservedBy = null;
        });
      });
      anniversary.sharedWith = anniversary.sharedWith.filter((name) => selectedUsers.includes(name));
      anniversary.pendingInvites.push(...newInvites);
      saveState();
      render();
      toast(
        "グループ設定を保存しました",
        removedUsers.length
          ? `${removedUsers.length}人の共有を解除しました。対象予約がある場合は解除されます`
          : newInvites.length ? `${newInvites.length}人へ招待を送りました。承認後に参加します` : "参加状態に変更はありません"
      );
    });

    document.querySelector("#friend-search-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const userId = String(data.get("friendUserId") || "").trim();
      if (!userId) return;
      event.currentTarget.reset();
      toast("フレンド申請を送信しました", `${userId}さんの承認待ちです（疑似動作）`);
    });

    const groupLink = `https://example.test/groups/${encodeURIComponent(anniversary.id)}/invite/demo`;
    const friendLink = `https://example.test/friends/${encodeURIComponent(state.profile.userId)}/request`;
    document.querySelector("#group-invite-link").value = groupLink;
    document.querySelector("#friend-request-link").value = friendLink;

    function syncLinkButtons() {
      const groupButton = document.querySelector("#preview-group-link");
      const friendButton = document.querySelector("#preview-friend-link");
      groupButton.disabled = anniversary.linkUsage.group;
      friendButton.disabled = anniversary.linkUsage.friend;
      groupButton.textContent = anniversary.linkUsage.group ? "このリンクは使用済み" : "受信時の確認を試す";
      friendButton.textContent = anniversary.linkUsage.friend ? "このリンクは使用済み" : "申請確認を試す";
    }

    function renderPendingRequests() {
      const friendRequests = document.querySelector("#pending-friend-requests");
      const groupInvitations = document.querySelector("#pending-group-invitations");
      friendRequests.innerHTML = state.pendingFriendRequests.length
        ? state.pendingFriendRequests.map((request) => `
          <article class="list-item"><div class="list-item-main"><span class="avatar">${escapeHtml(request.name.slice(0, 1))}</span><div class="item-copy"><h3>${escapeHtml(request.name)}</h3><p>@${escapeHtml(request.userId)} から申請</p></div></div><div class="item-actions"><button class="btn btn-sm" type="button" data-accept-friend="${escapeHtml(request.id)}">承認</button><button class="btn btn-quiet btn-sm" type="button" data-reject-friend="${escapeHtml(request.id)}">拒否</button></div></article>`).join("")
        : '<div class="empty-state"><p>未処理のフレンド申請はありません。</p></div>';
      groupInvitations.innerHTML = state.pendingGroupInvitations.length
        ? state.pendingGroupInvitations.map((invitation) => `
          <article class="list-item"><div class="list-item-main"><span class="item-icon" aria-hidden="true">Gift</span><div class="item-copy"><h3>${escapeHtml(invitation.title)}</h3><p>${escapeHtml(invitation.owner)}さんから招待</p></div></div><div class="item-actions"><button class="btn btn-sm" type="button" data-accept-group="${escapeHtml(invitation.id)}">参加</button><button class="btn btn-quiet btn-sm" type="button" data-reject-group="${escapeHtml(invitation.id)}">拒否</button></div></article>`).join("")
        : '<div class="empty-state"><p>未処理のグループ招待はありません。</p></div>';

      friendRequests.querySelectorAll("[data-accept-friend], [data-reject-friend]").forEach((button) => {
        button.addEventListener("click", () => {
          const id = button.dataset.acceptFriend || button.dataset.rejectFriend;
          const request = state.pendingFriendRequests.find((entry) => entry.id === id);
          if (!request) return;
          if (button.dataset.acceptFriend && !state.contacts.some((contact) => contact.name === request.name)) {
            state.contacts.push({ id: uid("contact"), name: request.name, relation: "友人" });
          }
          state.pendingFriendRequests = state.pendingFriendRequests.filter((entry) => entry.id !== id);
          saveState();
          render();
          toast(button.dataset.acceptFriend ? "フレンド申請を承認しました" : "フレンド申請を拒否しました", `${request.name}さんの申請を処理しました`);
        });
      });
      groupInvitations.querySelectorAll("[data-accept-group], [data-reject-group]").forEach((button) => {
        button.addEventListener("click", () => {
          const id = button.dataset.acceptGroup || button.dataset.rejectGroup;
          const invitation = state.pendingGroupInvitations.find((entry) => entry.id === id);
          if (!invitation) return;
          if (button.dataset.acceptGroup) {
            state.sharedAnniversaries.push({ id: uid("shared"), owner: invitation.owner, anniversaryKind: "personal", title: invitation.title, type: "その他", date: invitation.date, reservationCycleYear: Number(invitation.date.slice(0, 4)), revealDate: invitation.date, demoMode: "locked", items: [] });
          }
          state.pendingGroupInvitations = state.pendingGroupInvitations.filter((entry) => entry.id !== id);
          saveState();
          render();
          toast(button.dataset.acceptGroup ? "記念日グループへ参加しました" : "グループ招待を拒否しました", invitation.title);
        });
      });
    }

    async function copyInviteLink(value, label) {
      try {
        await navigator.clipboard.writeText(value);
        toast(`${label}をコピーしました`, "共有相手へ送信できます");
      } catch (_error) {
        toast(`${label}を表示しました`, "入力欄からリンクを選択してコピーしてください");
      }
    }

    document.querySelector("#copy-group-link").addEventListener("click", () => copyInviteLink(groupLink, "グループ招待リンク"));
    document.querySelector("#copy-friend-link").addEventListener("click", () => copyInviteLink(friendLink, "フレンド申請用リンク"));
    document.querySelector("#preview-group-link").addEventListener("click", () => {
      if (anniversary.linkUsage.group || !window.confirm(`「${anniversary.title}」へ参加しますか？\n招待者：${state.profile.name}`)) return;
      anniversary.linkUsage.group = true;
      saveState();
      render();
      toast("グループ招待を承認しました", "一人一回用のリンクは使用済みになりました");
    });
    document.querySelector("#preview-friend-link").addEventListener("click", () => {
      if (anniversary.linkUsage.friend || !window.confirm(`${state.profile.name}さんへフレンド申請を送りますか？`)) return;
      anniversary.linkUsage.friend = true;
      saveState();
      render();
      toast("フレンド申請を送信しました", "一人一回用のリンクは使用済みになりました");
    });
    render();
  }

  function sharedOpenRow(item) {
    const reserved = Boolean(item.reservedBy);
    const mine = item.reservedBy === "me";
    const reservationLabel = mine
      ? `あなた（${state.profile.name}）が予約中`
      : `${item.reservedBy}さんが予約中`;
    return `
      <article class="list-item">
        <div class="list-item-main">
          <div class="item-icon" aria-hidden="true">${item.type === "hint" ? "✦" : "Gift"}</div>
          <div class="item-copy">
            <span class="badge">${item.type === "hint" ? "ヒントのみ" : "商品"}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.note)}</p>
          </div>
        </div>
        <div class="item-actions">
          <a class="btn btn-quiet btn-sm" href="#shops?q=${encodeURIComponent(item.title)}">お店を探す</a>
          ${reserved ? `<span class="status status-reserved">${escapeHtml(reservationLabel)}</span>` : `<button class="btn btn-sm" type="button" data-reserve="${escapeHtml(item.id)}">予約する</button>`}
          ${mine ? `<button class="btn btn-quiet btn-sm" type="button" data-cancel-reservation="${escapeHtml(item.id)}">予約を取り消す</button>` : ""}
        </div>
      </article>`;
  }

  function jointOwnRow(item) {
    return `
      <article class="list-item list-item-compact">
        <div class="list-item-main">
          <div class="item-icon" aria-hidden="true">${item.type === "hint" ? "✦" : "Gift"}</div>
          <div class="item-copy"><span class="badge">${item.type === "hint" ? "ヒント" : "商品"}</span><h3>${escapeHtml(item.title)}</h3><p>予約情報は記念日前まで非表示です</p></div>
        </div>
      </article>`;
  }

  function splitJointAnniversary(anniversary, reason) {
    [anniversary.items, anniversary.partnerItems || []].forEach((items) => {
      items.forEach((item) => { item.reservedBy = null; });
    });
    const partnerName = anniversary.jointPartner || "共同参加者";
    anniversary.anniversaryKind = "personal";
    anniversary.title = `${anniversary.title}（個人）`;
    anniversary.sharedWith = [];
    anniversary.pendingInvites = [];
    delete anniversary.jointPartner;
    delete anniversary.partnerItems;
    delete anniversary.jointDemoMode;
    delete anniversary.creator;
    state.notifications.unshift({ id: uid("notice"), text: `${reason}により共同記念日を個人記念日へ分割しました`, read: false });
    saveState();
    toast("共同記念日を個人記念日へ分割しました", `${partnerName}さん側のリストも、相手のアカウントで個人記念日として保持されます`);
  }

  function initJointDetail() {
    const id = queryParam("id") || state.anniversaries.find((entry) => entry.anniversaryKind === "joint")?.id;
    const anniversary = state.anniversaries.find((entry) => entry.id === id && entry.anniversaryKind === "joint");
    const ownList = document.querySelector("#joint-own-list");
    const partnerList = document.querySelector("#joint-partner-list");
    if (!anniversary || !ownList || !partnerList) {
      document.querySelector("#main").innerHTML = '<div class="empty-state"><h1>共同記念日が見つかりません</h1><p>ホームから共同記念日を選択してください。</p><a class="btn" href="#home">ホームへ戻る</a></div>';
      return;
    }

    const partnerName = anniversary.jointPartner || "共同参加者";
    document.querySelector("#joint-title").textContent = anniversary.title;
    document.querySelector("#joint-partner-name").textContent = partnerName;
    document.querySelector("#joint-partner-heading").textContent = partnerName;
    document.querySelector("#joint-date").textContent = formatAnnualDate(anniversary.date);
    document.querySelector("#joint-countdown").dataset.countdownDate = anniversary.date;
    document.querySelector("#joint-countdown").textContent = countdownLabel(anniversary.date);
    document.querySelector("#joint-edit-link").href = `#anniversary-edit?id=${encodeURIComponent(anniversary.id)}`;
    document.querySelector("#joint-own-list-link").href = `#wishlist?id=${encodeURIComponent(anniversary.id)}`;
    if (isCelebrating(anniversary)) document.querySelector(".gift-box")?.classList.add("is-open");

    function render() {
      const open = anniversary.jointDemoMode !== "locked";
      document.querySelectorAll("[data-joint-demo-mode]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.jointDemoMode === (open ? "open" : "locked")));
      });
      ownList.innerHTML = anniversary.items.length
        ? anniversary.items.map(jointOwnRow).join("")
        : '<div class="empty-state"><p>あなたのリストはまだありません。</p></div>';
      partnerList.innerHTML = open
        ? (anniversary.partnerItems.length ? anniversary.partnerItems.map(sharedOpenRow).join("") : '<div class="empty-state"><p>相手のリストはまだありません。</p></div>')
        : anniversary.partnerItems.map(() => '<div class="locked-item"><div class="item-icon" aria-hidden="true">Lock</div><div class="skeleton"><span></span><span></span></div></div>').join("");
      bindButtons();
    }

    function bindButtons() {
      partnerList.querySelectorAll("[data-reserve]").forEach((button) => {
        button.addEventListener("click", () => {
          const item = anniversary.partnerItems.find((entry) => entry.id === button.dataset.reserve);
          if (!item || item.reservedBy) {
            toast("予約できませんでした", "この候補はすでに予約されています");
            return;
          }
          item.reservedBy = "me";
          saveState();
          render();
          toast("予約しました", `${partnerName}さんには記念日前まで表示されません`);
        });
      });
      partnerList.querySelectorAll("[data-cancel-reservation]").forEach((button) => {
        button.addEventListener("click", () => {
          if (!canCancelReservation(anniversary)) {
            toast("予約を取り消せません", "取消期限は記念日当日の23:59 JSTまでです");
            return;
          }
          const item = anniversary.partnerItems.find((entry) => entry.id === button.dataset.cancelReservation);
          if (!item || item.reservedBy !== "me") return;
          item.reservedBy = null;
          saveState();
          render();
          toast("予約を取り消しました", "候補は再び予約可能になりました");
        });
      });
    }

    document.querySelectorAll("[data-joint-demo-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        anniversary.jointDemoMode = button.dataset.jointDemoMode;
        saveState();
        render();
      });
    });
    document.querySelector("#simulate-partner-leave").addEventListener("click", () => {
      if (!window.confirm(`${partnerName}さんが共同記念日から退出する状態を再現しますか？\n双方のリストは個人記念日へ分割され、共有相手と予約は解除されます。`)) return;
      splitJointAnniversary(anniversary, `${partnerName}さんの退出`);
      window.setTimeout(() => { window.location.href = "#home"; }, 700);
    });
    document.querySelector("#dissolve-joint").addEventListener("click", () => {
      if (!window.confirm("共同記念日を解消しますか？\n双方のリストは個人記念日へ分割され、共有相手と予約は解除されます。")) return;
      splitJointAnniversary(anniversary, "作成者による解消");
      window.setTimeout(() => { window.location.href = "#home"; }, 700);
    });
    render();

  }

  function initSharedDetail() {
    const id = queryParam("id") || state.sharedAnniversaries[0]?.id;
    const anniversary = state.sharedAnniversaries.find((entry) => entry.id === id);
    if (!anniversary) return;
    const list = document.querySelector("#shared-wishlist");
    document.querySelector("#shared-owner").textContent = anniversary.owner;
    document.querySelector("#shared-title").textContent = anniversary.title;
    document.querySelector("#shared-date").textContent = formatAnnualDate(anniversary.date);
    document.querySelector("#shared-days").textContent = daysLabel(anniversary.date);
    document.querySelector("#shared-count").textContent = anniversary.items.length;
    document.querySelector("#reveal-date").textContent = annualRevealDate(anniversary);

    function render() {
      const open = anniversary.demoMode === "open";
      document.querySelectorAll("[data-demo-mode]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.demoMode === anniversary.demoMode));
      });
      document.querySelector("#reveal-status").className = `status ${open ? "status-open" : "status-locked"}`;
      document.querySelector("#reveal-status").textContent = open ? "公開中" : "公開前";
      document.querySelector("#locked-message").hidden = open;
      document.querySelector("#open-message").hidden = !open;
      list.innerHTML = open
        ? anniversary.items.map(sharedOpenRow).join("")
        : anniversary.items.map(() => '<div class="locked-item"><div class="item-icon" aria-hidden="true">Lock</div><div class="skeleton"><span></span><span></span></div></div>').join("");
      bindReservationButtons();
    }

    function bindReservationButtons() {
      list.querySelectorAll("[data-reserve]").forEach((button) => {
        button.addEventListener("click", () => {
          const item = anniversary.items.find((entry) => entry.id === button.dataset.reserve);
          if (!item || item.reservedBy) {
            toast("予約できませんでした", "この候補はすでに予約されています");
            return;
          }
          item.reservedBy = "me";
          saveState();
          render();
          toast("予約しました", "もらう側にはこの情報は表示されません");
        });
      });
      list.querySelectorAll("[data-cancel-reservation]").forEach((button) => {
        button.addEventListener("click", () => {
          if (!canCancelReservation(anniversary)) {
            toast("予約を取り消せません", "取消期限は記念日当日の23:59 JSTまでです");
            return;
          }
          const item = anniversary.items.find((entry) => entry.id === button.dataset.cancelReservation);
          if (!item || item.reservedBy !== "me") return;
          item.reservedBy = null;
          saveState();
          render();
          toast("予約を取り消しました", "候補は再び予約可能になりました");
        });
      });
    }

    document.querySelectorAll("[data-demo-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        anniversary.demoMode = button.dataset.demoMode;
        saveState();
        render();
      });
    });
    document.querySelector("#leave-shared-group").addEventListener("click", () => {
      if (!window.confirm(`「${anniversary.title}」のグループから退出しますか？\n閲覧権限を失い、この記念日に対する自分の予約はすべて解除されます。`)) return;
      anniversary.items.forEach((item) => {
        if (item.reservedBy === "me") item.reservedBy = null;
      });
      state.sharedAnniversaries = state.sharedAnniversaries.filter((entry) => entry.id !== anniversary.id);
      saveState();
      toast("記念日グループから退出しました", "フレンド関係と確定済みの贈り主記録は維持されます");
      window.setTimeout(() => { window.location.href = "#home"; }, 700);
    });
    render();
  }

  function initReservations() {
    const list = document.querySelector("#reservation-list");
    if (!list) return;

    function render() {
      const sharedReservations = state.sharedAnniversaries.flatMap((anniversary) =>
        anniversary.items
          .filter((item) => item.reservedBy === "me")
          .map((item) => ({ anniversary, item, recipient: anniversary.owner, source: "shared", detailHref: `#shared-detail?id=${encodeURIComponent(anniversary.id)}` }))
      );
      const jointReservations = state.anniversaries
        .filter((anniversary) => anniversary.anniversaryKind === "joint")
        .flatMap((anniversary) => (anniversary.partnerItems || [])
          .filter((item) => item.reservedBy === "me")
          .map((item) => ({ anniversary, item, recipient: anniversary.jointPartner, source: "joint", detailHref: `#joint-detail?id=${encodeURIComponent(anniversary.id)}` })));
      const reservations = [...sharedReservations, ...jointReservations];
      document.querySelector("#reservation-count").textContent = reservations.length;
      list.innerHTML = reservations.length
        ? reservations.map(({ anniversary, item, recipient, source, detailHref }) => `
          <article class="list-item">
            <div class="list-item-main">
              <div class="item-icon" aria-hidden="true">Gift</div>
              <div class="item-copy">
                <span class="badge">${escapeHtml(recipient)}さんへ</span>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(anniversary.title)}・${escapeHtml(formatAnnualDate(anniversary.date))}</p>
              </div>
            </div>
            <div class="item-actions">
              <a class="btn btn-quiet btn-sm" href="${detailHref}">詳細</a>
              <a class="btn btn-sm" href="#shops?q=${encodeURIComponent(item.title)}">お店を探す</a>
              <button class="btn btn-danger btn-sm" type="button" data-cancel="${source}:${escapeHtml(anniversary.id)}:${escapeHtml(item.id)}">取消</button>
            </div>
          </article>`).join("")
        : '<div class="empty-state"><h3>予約中のプレゼントはありません</h3><p>公開中のリストからプレゼント候補を予約できます。</p><a class="btn" href="#home">記念日を探す</a></div>';
      list.querySelectorAll("[data-cancel]").forEach((button) => {
        button.addEventListener("click", () => {
          const [source, anniversaryId, itemId] = button.dataset.cancel.split(":");
          const anniversary = source === "joint"
            ? state.anniversaries.find((entry) => entry.id === anniversaryId)
            : state.sharedAnniversaries.find((entry) => entry.id === anniversaryId);
          if (!anniversary || !canCancelReservation(anniversary)) {
            toast("予約を取り消せません", "取消期限は記念日当日の23:59 JSTまでです");
            return;
          }
          const items = source === "joint" ? anniversary.partnerItems : anniversary.items;
          const item = items?.find((entry) => entry.id === itemId);
          if (item) item.reservedBy = null;
          saveState();
          render();
          toast("予約を取り消しました", "予約一覧を更新しました");
        });
      });

    }
    render();
  }

  function initReceivedGifts() {
    const list = document.querySelector("#gift-history-list");
    const filter = document.querySelector("#gift-year-filter");
    if (!list || !filter) return;

    const sortedHistory = [...state.giftHistory].sort((a, b) => String(b.anniversaryDate).localeCompare(String(a.anniversaryDate)));
    const years = [...new Set(sortedHistory.map((entry) => String(entry.anniversaryDate).slice(0, 4)).filter(Boolean))];
    filter.insertAdjacentHTML("beforeend", years.map((year) => `<option value="${escapeHtml(year)}">${escapeHtml(year)}年度</option>`).join(""));
    document.querySelector("#gift-history-count").textContent = state.giftHistory.length;

    function render() {
      const selectedYear = filter.value;
      const visibleHistory = selectedYear === "all"
        ? sortedHistory
        : sortedHistory.filter((entry) => String(entry.anniversaryDate).startsWith(selectedYear));
      list.innerHTML = visibleHistory.length
        ? visibleHistory.map((entry) => `
          <article class="list-item memory-item">
            <div class="list-item-main">
              <div class="item-icon" aria-hidden="true">♡</div>
              <div class="item-copy">
                <span class="badge">${escapeHtml(entry.giver)}さんから</span>
                <h3>${escapeHtml(entry.itemTitle)}</h3>
                <p>${escapeHtml(entry.anniversaryTitle)}</p>
                <div class="item-meta"><span>対象年度：${escapeHtml(String(entry.anniversaryDate).slice(0, 4))}年度</span><span>記念日：${escapeHtml(formatDate(entry.anniversaryDate))}</span></div>
              </div>
            </div>
            <span class="status status-open">もらったプレゼント</span>
          </article>`).join("")
        : '<div class="empty-state"><h3>該当する記録はありません</h3><p>記念日が終了すると、プレゼント名と贈り主をここで振り返れます。</p></div>';
    }

    filter.addEventListener("change", render);
    render();
  }

  function initSettings() {
    const form = document.querySelector("#profile-form");
    if (!form) return;
    form.elements.name.value = state.profile.name;
    form.elements.userId.value = state.profile.userId;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      state.profile.name = String(data.get("name") || "").trim();
      state.profile.initial = state.profile.name.slice(0, 1);
      saveState();
      setProfileUI();
      toast("プロフィールを保存しました", "表示名を更新しました");
    });
    document.querySelector("#delete-account").addEventListener("click", () => {
      if (!window.confirm("アカウント、所有データ、フレンド関係、参加関係、予約を物理削除しますか？\n共同記念日の相手のリストは個人記念日として残り、他の利用者の贈り主記録には表示名（退会済み）が残ります。")) return;
      deleteStoredState();
      toast("アカウントを削除しました", "ユーザーIDは再利用できますが、以前の関係や記録は引き継がれません");
      window.setTimeout(() => { window.location.href = "#login"; }, 650);
    });
  }

  function initPage() {
    bindCommonActions();
    const page = document.body.dataset.page;
    const initializers = {
      login: initLogin,
      register: initRegister,
      home: initHome,
      "anniversary-edit": initAnniversaryEdit,
      wishlist: initWishlist,
      share: initShare,
      "shared-detail": initSharedDetail,
      "joint-detail": initJointDetail,
      reservations: initReservations,
      "received-gifts": initReceivedGifts,
      settings: initSettings
    };
    if (initializers[page]) initializers[page]();
  }

  window.startGiftPage = () => {rolloverAnnualCycles(); initPage()};
  window.setInterval(() => refreshCountdowns(), 60000);
})();
