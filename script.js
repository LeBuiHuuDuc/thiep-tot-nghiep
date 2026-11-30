// ===== Cấu hình =====
const EVENT_DATE = new Date("2026-12-22T11:00:00+07:00"); // [đổi đúng ngày giờ làm lễ]
const SHEET_URL = "https://script.google.com/macros/s/AKfycbzH4HzRT4qBwkP863NRKJoCZN2zxcI5M7Etfv1Smji_DNVcwYIsFYpefRLnNYW_VWSv/exec"; // dán link Apps Script vào đây (dạng https://script.google.com/macros/s/.../exec)

// ===== 0. Tên khách & xưng hô từ link =====
const params = new URLSearchParams(window.location.search);
const guest = params.get("to");
const me = params.get("me") || "mình";   // Nhung xưng
const you = params.get("you") || "bạn";  // gọi khách

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

if (guest) {
  document.getElementById("guest-name").textContent = guest;
  document.getElementById("env-guest").textContent = guest;
}

document.querySelectorAll(".me").forEach((el) => {
  el.textContent = el.classList.contains("cap") ? cap(me) : me;
});
document.querySelectorAll(".you").forEach((el) => {
  el.textContent = el.classList.contains("cap") ? cap(you) : you;
});

// ===== 1. Mở phong bì =====
const envelopeScreen = document.getElementById("envelope-screen");
const envelope = document.getElementById("envelope");

function openEnvelope() {
  if (envelope.classList.contains("open")) return;
  envelope.classList.add("open");

  setTimeout(() => {
    envelopeScreen.classList.add("hide");
    document.body.classList.remove("locked");
    launchPetals(50);                          // một đợt hoa rơi lớn
    setInterval(() => launchPetals(1), 1200);  // sau đó rơi lác đác
  }, 1600);
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") openEnvelope();
});

// ===== 2. Đếm ngược =====
const els = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds"),
};
const pad = (n) => String(n).padStart(2, "0");

function updateCountdown() {
  const diff = EVENT_DATE - new Date();
  if (diff <= 0) {
    document.getElementById("countdown").innerHTML =
      "<p class='event-today'>Hôm nay là ngày trọng đại! 🎓</p>";
    clearInterval(timer);
    return;
  }
  els.days.textContent = Math.floor(diff / 86400000);
  els.hours.textContent = pad(Math.floor((diff / 3600000) % 24));
  els.minutes.textContent = pad(Math.floor((diff / 60000) % 60));
  els.seconds.textContent = pad(Math.floor((diff / 1000) % 60));
}
const timer = setInterval(updateCountdown, 1000);
updateCountdown();

// ===== 3. Hiện dần khi cuộn =====
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll("main section:not(.hero), footer").forEach((el) => {
  el.classList.add("reveal");
  observer.observe(el);
});

// ===== 4. Cánh hoa rơi =====
const PETAL_COLORS = ["#f7b6c8", "#e36d92", "#c7b3f5", "#ffd9c7", "#ffffff"];

function launchPetals(count) {
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "petal";

    const size = 8 + Math.random() * 10;
    p.style.width = p.style.height = size + "px";
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
    p.style.animationDuration = 4 + Math.random() * 4 + "s";
    p.style.animationDelay = Math.random() * 1.5 + "s";
    p.style.setProperty("--drift", Math.random() * 200 - 100 + "px");

    document.body.appendChild(p);
    p.addEventListener("animationend", () => p.remove());
  }
}

// ===== 5. Form xác nhận =====
const form = document.getElementById("rsvp-form");
const statusEl = document.getElementById("rsvp-status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const attending = data.get("attend") === "yes";
  const button = form.querySelector("button");

  button.disabled = true;
  button.textContent = "Đang gửi...";

  try {
    if (SHEET_URL) {
      data.append("guest", guest || ""); // biết lời chúc đến từ link của ai
      await fetch(SHEET_URL, {
        method: "POST",
        body: new URLSearchParams(data), // dạng Apps Script đọc được
        mode: "no-cors",
      });
    }
    form.style.display = "none";
    statusEl.textContent = attending
      ? `Cảm ơn ${you}! Hẹn gặp ${you} nhé ♡`
      : `Cảm ơn ${you} vì lời chúc nha ♡`;
    launchPetals(30); // thưởng thêm một đợt hoa khi gửi xong
  } catch (err) {
    statusEl.textContent = `Có lỗi rồi, ${you} thử lại giúp ${me} nhé.`;
    button.disabled = false;
    button.textContent = "Gửi xác nhận";
  }
});