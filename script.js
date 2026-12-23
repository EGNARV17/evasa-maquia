// ===== Datos por completar =====
const CONFIG = {
  whatsapp: "",   // con código de país y sin espacios, p. ej. "519XXXXXXXX"
  videos: [],     // IDs de YouTube, p. ej. ["dQw4w9WgXcQ"]
  redes: {        // pega el enlace completo; las vacías no se muestran
    Facebook: "https://www.facebook.com/egnar.vallessaavedra.9",
    TikTok: "",
    YouTube: ""
  }
};

// Menú móvil
const btn = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
function setMenu(open) {
  menu.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", open);
  btn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
btn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// Foto pendiente
document.querySelectorAll("img[data-fallback]").forEach(img => {
  const mark = () => img.parentElement.classList.add("empty-photo");
  if (img.complete && !img.naturalWidth) mark();
  else img.addEventListener("error", mark);
});

// Sección activa en el menú
const links = [...menu.querySelectorAll("a")];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(a => a.getAttribute("href") === "#" + en.target.id
      ? a.setAttribute("aria-current", "true")
      : a.removeAttribute("aria-current"));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section").forEach(s => spy.observe(s));

// Pestañas del plan
const tabs = [...document.querySelectorAll('[role="tab"]')];
function select(tab, animate) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(t.getAttribute("aria-controls"));
    panel.hidden = !on;
    if (on && animate) {
      panel.classList.remove("turning");
      void panel.offsetWidth;           // reinicia la animación
      panel.classList.add("turning");
    }
  });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => select(t, true));
  t.addEventListener("keydown", e => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    select(next, true);
    next.focus();
  });
});

// Videos y redes
if (CONFIG.videos.length) {
  document.getElementById("videos").innerHTML = CONFIG.videos.map(id =>
    `<iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video de campaña de EVASA" loading="lazy" allowfullscreen></iframe>`
  ).join("");
}
document.getElementById("socials").innerHTML = Object.entries(CONFIG.redes)
  .filter(([, url]) => url)
  .map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`)
  .join("");

// Formulario a WhatsApp
const form = document.getElementById("form");
const status = document.getElementById("status");
form.addEventListener("submit", e => {
  e.preventDefault();
  const fields = [...form.querySelectorAll("input, textarea")];
  fields.forEach(f => f.setAttribute("aria-invalid", !f.value.trim()));
  const missing = fields.find(f => !f.value.trim());
  if (missing) {
    status.textContent = "Completa los tres campos para enviar tu mensaje.";
    missing.focus();
    return;
  }
  if (!CONFIG.whatsapp) {
    status.textContent = "El número de WhatsApp de la campaña aún no está configurado.";
    return;
  }
  const { nombre, comunidad, mensaje } = Object.fromEntries(new FormData(form));
  const text = `Hola EVASA, soy ${nombre.trim()} de ${comunidad.trim()}. ${mensaje.trim()}`;
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  status.textContent = "Abrimos WhatsApp con tu mensaje listo para enviar.";
});

// El formulario aparece solo cuando hay un número de WhatsApp configurado
if (CONFIG.whatsapp) {
  form.hidden = false;
  document.getElementById("social-card").hidden = true;
}

// Audios de campaña: botón flotante, un minuto cada uno
const audio = document.getElementById("audio");
const radio = document.querySelector(".radio");
const playBtn = document.getElementById("radio-play");
const choices = [...document.querySelectorAll(".radio-tracks button")];
const LIMIT = 60;
let current = 0;

function paint() {
  const t = Math.min(audio.currentTime, LIMIT);
  document.getElementById("radio-time").textContent = `${t >= 60 ? "1:00" : "0:" + String(Math.floor(t)).padStart(2, "0")} de 1:00`;
  document.getElementById("radio-fill").style.width = `${(t / LIMIT) * 100}%`;
}
function state(on) {
  radio.classList.toggle("playing", on);
  playBtn.setAttribute("aria-label", `${on ? "Pausar" : "Reproducir"} audio ${current + 1}`);
}
function play() { audio.play().catch(() => state(false)); }
function choose(i) {
  audio.pause();
  current = i;
  audio.src = `assets/audio/audio-${i + 1}.mp3?v=60`;
  choices.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  state(false);
  paint();
}
const toggle = () => audio.paused ? play() : audio.pause();
playBtn.addEventListener("click", toggle);
document.getElementById("hero-listen").addEventListener("click", toggle);
choices.forEach((b, i) => b.addEventListener("click", () => {
  if (i === current) return toggle();
  choose(i);
  play();
}));
audio.addEventListener("play", () => state(true));
audio.addEventListener("pause", () => state(false));
audio.addEventListener("timeupdate", () => {
  paint();
  if (audio.currentTime >= LIMIT) choose((current + 1) % choices.length); // nunca pasa de un minuto
});
audio.addEventListener("ended", () => choose((current + 1) % choices.length));

// Animaciones al bajar por la página (se omiten si el celular pide menos movimiento)
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const targets = document.querySelectorAll(
    "main h2, main .lead, #candidato .cand-top > *, #candidato .mv-card, #historia .bio-photo, #historia .bio-text p, #historia .trayectoria li, .tierra-hero, .datos li, .historia, .values li, .gallery figure, .flags li, .plan-banner, .download, .flyer > *, #canal .split > *"
  );
  const reveal = new IntersectionObserver(entries => {
    entries.filter(en => en.isIntersecting).forEach((en, i) => {
      const el = en.target;
      el.style.transitionDelay = `${i * 80}ms`;
      el.classList.add("visible");
      reveal.unobserve(el);
      // Al terminar se quitan las clases para que el efecto al pasar el mouse siga rápido
      setTimeout(() => { el.classList.remove("reveal", "visible"); el.style.transitionDelay = ""; }, 900 + i * 80);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  targets.forEach(el => { el.classList.add("reveal"); reveal.observe(el); });
}
