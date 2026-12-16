/* ZFLA | Inicialización, visor adaptable y pantalla completa */
(() => {
  "use strict";
  const config = window.PARK_INDICATORS_CONFIG || {};
  const get = id => document.getElementById(id);

  // Etiquetas de estado de la publicación.
  const draft = get("draft-label");
  const cutoff = get("cutoff-label");
  if (draft) draft.hidden = config.draft !== true;
  if (cutoff && typeof config.cutoffLabel === "string" && config.cutoffLabel.trim()) {
    cutoff.textContent = config.cutoffLabel.trim();
    cutoff.hidden = false;
  }

  /* ANIMACIÓN INSTITUCIONAL */
  const intro = get("intro");
  const site = get("site-content");
  const skip = get("intro-skip");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (intro && site && skip && !reducedMotion.matches && config.introEnabled !== false) {
    const duration = Math.min(6000, Math.max(800, Number(config.introDuration) || 2300));
    intro.style.setProperty("--intro-duration", `${duration}ms`);
    intro.hidden = false;
    site.inert = true;
    document.body.classList.add("intro-open");
    skip.focus({ preventScroll: true });
    let leaving = false;
    let timer;
    function closeIntro() {
      if (leaving) return;
      leaving = true;
      clearTimeout(timer);
      intro.classList.add("is-leaving");
      site.inert = false;
      document.body.classList.remove("intro-open");
      site.classList.add("site-entering");
      get("hero-title")?.focus({ preventScroll: true });
      window.setTimeout(() => { intro.hidden = true; }, 550);
      window.setTimeout(() => { site.classList.remove("site-entering"); }, 680);
    }
    skip.addEventListener("click", closeIntro);
    intro.addEventListener("keydown", event => {
      if (event.key === "Escape") closeIntro();
      if (event.key === "Tab") { event.preventDefault(); skip.focus(); }
    });
    timer = window.setTimeout(closeIntro, duration);
  }

  /* CONEXIÓN CON POWER BI */
  const iframe = get("powerbi-report");
  const placeholder = get("report-placeholder");
  const status = get("report-status");
  const panel = get("report-container");
  const toolbar = get("report-toolbar");
  const viewport = get("report-viewport");
  const stage = get("report-stage");
  const notice = get("toolbar-status");
  const fullscreen = get("fullscreen-toggle");
  const fullscreenLabel = get("fullscreen-label");
  const openReport = get("open-report");

  const raw = typeof config.powerBiUrl === "string" ? config.powerBiUrl.trim() : "";
  if (!raw) {
    status.textContent = "Informe pendiente de integración. Revisa config.js.";
    return;
  }

  let url;
  let publicReport = false;
  try {
    url = new URL(raw);
    const secureReport = url.pathname === "/reportEmbed" && Boolean(url.searchParams.get("reportId"));
    publicReport = url.pathname === "/view" && Boolean(url.searchParams.get("r"));
    if (url.origin !== "https://app.powerbi.com" || url.username || url.password || (!secureReport && !publicReport)) {
      throw new Error("Utiliza un enlace de inserción válido de Power BI.");
    }
    if (publicReport && config.allowPublicReport !== true) {
      throw new Error("La modalidad pública no está habilitada en config.js.");
    }
    if (secureReport) {
      // No se alteran la autenticación ni los permisos del informe.
      // Quitar la solicitud de mostrar la barra de acciones superior.
      if (config.showActionBar === true) url.searchParams.set("actionBarEnabled", "true");
      else url.searchParams.delete("actionBarEnabled");
    }
  } catch (error) {
    status.textContent = `Revisa config.js. ${error.message}`;
    return;
  }

  /* TAMAÑO REAL DEL IFRAME (sin transform: scale) */
  function positive(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }
  function nonnegative(value, fallback) {
    const n = Number(value);
    return value != null && Number.isFinite(n) && n >= 0 ? n : fallback;
  }
  const baseWidth = positive(config.reportWidth, 1440);
  const baseHeight = positive(config.reportHeight, 810);
  const minWidth = positive(config.reportMinWidth, 760);
  const extraHeight = publicReport
    ? nonnegative(config.publicExtraHeight, 56)
    : nonnegative(config.secureExtraHeight, 56);

  stage.style.setProperty("--report-min-width", `${minWidth}px`);
  iframe.src = url.href;
  openReport.href = url.href;
  placeholder.hidden = true;
  toolbar.hidden = false;
  viewport.hidden = false;

  let raf = 0;
  function layout() {
    const width = stage.clientWidth;
    if (width <= 0) return;
    const active = document.fullscreenElement === panel;
    // En modo normal, la página externa controla el desplazamiento vertical.
    // En pantalla completa, el informe utiliza el alto visible restante.
    const height = active
      ? viewport.clientHeight
      : Math.ceil(width * baseHeight / baseWidth) + extraHeight;
    if (height <= 0) return;
    const nextHeight = `${height}px`;
    if (stage.style.height !== nextHeight) stage.style.height = nextHeight;
  }
  function scheduleLayout() {
    window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(layout);
  }

  /* PANTALLA COMPLETA */
  function updateFullscreen() {
    const active = document.fullscreenElement === panel;
    fullscreen.setAttribute("aria-pressed", String(active));
    fullscreenLabel.textContent = active ? "Salir de pantalla completa" : "Pantalla completa";
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;
    scheduleLayout();
  }
  fullscreen.addEventListener("click", async () => {
    notice.hidden = true;
    try {
      if (document.fullscreenElement === panel) {
        await document.exitFullscreen();
      } else if (panel.requestFullscreen && document.fullscreenEnabled) {
        await panel.requestFullscreen();
      } else {
        throw new Error("Pantalla completa no disponible.");
      }
    } catch (error) {
      notice.textContent = "El navegador no permite activar la pantalla completa. Puedes utilizar Abrir informe.";
      notice.hidden = false;
      scheduleLayout();
    }
  });

  document.addEventListener("fullscreenchange", updateFullscreen);
  window.addEventListener("resize", scheduleLayout);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleLayout);
    observer.observe(viewport);
  }
  layout();
})();
