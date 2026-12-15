
(() => {

  "use strict";

  const config = window.PARK_INDICATORS_CONFIG || {};

  const get = (id) => document.getElementById(id);

  const intro = get("intro");
  const site = get("site-content");
  const skip = get("intro-skip");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  /* =========================================
     1. ANIMACIÓN DE ENTRADA
     ========================================= */

  if (
    !reducedMotion.matches &&
    config.introEnabled !== false
  ) {

    const duration = Math.min(
      6000,
      Math.max(
        800,
        Number(config.introDuration) || 2300
      )
    );

    intro.style.setProperty(
      "--intro-duration",
      `${duration}ms`
    );

    intro.hidden = false;

    site.inert = true;

    document.body.classList.add("intro-open");

    skip.focus({
      preventScroll: true
    });

    let leaving = false;
    let timer;

    const closeIntro = () => {

      if (leaving) return;

      leaving = true;

      clearTimeout(timer);

      intro.classList.add("is-leaving");

      site.inert = false;

      document.body.classList.remove("intro-open");

      site.classList.add("site-entering");

      get("hero-title").focus({
        preventScroll: true
      });

      window.setTimeout(() => {

        intro.hidden = true;

      }, 550);

      window.setTimeout(() => {

        site.classList.remove("site-entering");

      }, 680);

    };

    /* OMITIR INTRODUCCIÓN */

    skip.addEventListener(
      "click",
      closeIntro
    );

    /* CONTROLES DE TECLADO */

    intro.addEventListener(
      "keydown",
      (event) => {

        if (event.key === "Escape") {
          closeIntro();
        }

        if (event.key === "Tab") {

          event.preventDefault();

          skip.focus();
        }

      }
    );

    /* CIERRE AUTOMÁTICO */

    timer = window.setTimeout(
      closeIntro,
      duration
    );

  }

  /* =========================================
     2. CONEXIÓN CON POWER BI
     ========================================= */

  const iframe = get("powerbi-report");

  const placeholder = get("report-placeholder");

  const status = get("report-status");

  const panel = get("report-container");

  const toolbar = get("report-toolbar");

  const viewport = get("report-viewport");

  const stage = get("report-stage");

  const notice = get("toolbar-status");

  const raw =
    typeof config.powerBiUrl === "string"
      ? config.powerBiUrl.trim()
      : "";

  if (!raw) return;

  /* VALIDAR EL ENLACE DE INSERCIÓN */

  let url;

  try {

    url = new URL(raw);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "app.powerbi.com" ||
      url.pathname !== "/reportEmbed" ||
      url.username ||
      url.password
    ) {

      throw new Error(
        "Se requiere el enlace de inserción segura."
      );

    }

  } catch (error) {

    status.textContent =
      "Revisa config.js: utiliza el vínculo seguro Sitio web o portal de Power BI.";

    return;

  }

  /* =========================================
     3. CONFIGURACIÓN DEL ZOOM
     ========================================= */

  const positive = (value, fallback) => {

    return (
      Number.isFinite(Number(value)) &&
      Number(value) > 0
    )
      ? Number(value)
      : fallback;

  };

  const baseWidth = positive(
    config.reportWidth,
    1440
  );

  const baseHeight = positive(
    config.reportHeight,
    810
  );

  /* LÍMITES DEL ZOOM */

  const zoomMin = 75;
  const zoomMax = 200;
  const zoomStep = 25;

  let zoom = 100;
  let fitScale = 1;
  let raf = 0;

  /* BOTONES */

  const minus = get("zoom-out");

  const plus = get("zoom-in");

  const value = get("zoom-value");

  const reset = get("zoom-reset");

  const fullscreen = get("fullscreen-toggle");

  const fullscreenLabel = get("fullscreen-label");

  /* PROPORCIONES DEL INFORME */

  viewport.style.setProperty(
    "--report-aspect",
    `${baseWidth} / ${baseHeight}`
  );

  iframe.style.width = `${baseWidth}px`;

  iframe.style.height = `${baseHeight}px`;

  /* CARGAR POWER BI */

  iframe.src = url.href;

  placeholder.hidden = true;

  toolbar.hidden = false;

  viewport.hidden = false;

  /* =========================================
     4. AJUSTAR TAMAÑO DEL INFORME
     ========================================= */

  function layout() {

    const w = viewport.clientWidth;

    const h = viewport.clientHeight;

    if (w <= 0 || h <= 0) return;

    /* AJUSTE AUTOMÁTICO AL ESPACIO */

    fitScale = Math.min(
      w / baseWidth,
      h / baseHeight
    );

    const scale = fitScale * zoom / 100;

    /* TAMAÑO ESCALADO */

    const scaledWidth = Math.floor(
      baseWidth * scale + 0.0001
    );

    const scaledHeight = Math.floor(
      baseHeight * scale + 0.0001
    );

    /* DIMENSIONES DEL CONTENEDOR */

    const stageWidth = Math.max(
      w,
      scaledWidth
    );

    const stageHeight = Math.max(
      h,
      scaledHeight
    );

    stage.style.width = `${stageWidth}px`;

    stage.style.height = `${stageHeight}px`;

    /* CENTRAR EL INFORME */

    iframe.style.left = `${
      Math.max(
        0,
        (stageWidth - scaledWidth) / 2
      )
    }px`;

    iframe.style.top = `${
      Math.max(
        0,
        (stageHeight - scaledHeight) / 2
      )
    }px`;

    /* APLICAR ZOOM */

    iframe.style.transform = `scale(${scale})`;

    /* ACTUALIZAR BOTONES */

    value.textContent = `${zoom}%`;

    minus.disabled = zoom <= zoomMin;

    plus.disabled = zoom >= zoomMax;

    reset.disabled = zoom === 100;

  }

  /* ACTUALIZACIÓN DEL TAMAÑO */

  function scheduleLayout() {

    cancelAnimationFrame(raf);

    raf = requestAnimationFrame(layout);

  }

  /* CAMBIAR ZOOM */

  function setZoom(next) {

    zoom = Math.max(
      zoomMin,
      Math.min(
        zoomMax,
        next
      )
    );

    layout();

    if (zoom === 100) {

      viewport.scrollLeft = 0;

      viewport.scrollTop = 0;

    }

  }

  /* REDUCIR */

  minus.addEventListener(
    "click",
    () => setZoom(zoom - zoomStep)
  );

  /* AMPLIAR */

  plus.addEventListener(
    "click",
    () => setZoom(zoom + zoomStep)
  );

  /* RESTABLECER */

  reset.addEventListener(
    "click",
    () => setZoom(100)
  );

  /* =========================================
     5. PANTALLA COMPLETA
     ========================================= */

  function updateFullscreen() {

    const active =
      document.fullscreenElement === panel;

    fullscreen.setAttribute(
      "aria-pressed",
      String(active)
    );

    fullscreenLabel.textContent = active
      ? "Salir de pantalla completa"
      : "Pantalla completa";

    scheduleLayout();

  }

  fullscreen.addEventListener(
    "click",
    async () => {

      notice.hidden = true;

      try {

        if (
          document.fullscreenElement === panel
        ) {

          await document.exitFullscreen();

        } else if (
          panel.requestFullscreen &&
          document.fullscreenEnabled
        ) {

          await panel.requestFullscreen();

        } else {

          throw new Error(
            "Pantalla completa no disponible."
          );

        }

      } catch (error) {

        notice.textContent =
          "El navegador no permite pantalla completa en este contexto. Puedes seguir utilizando el zoom.";

        notice.hidden = false;

        scheduleLayout();

      }

    }
  );

  /* =========================================
     6. EVENTOS DEL NAVEGADOR
     ========================================= */

  document.addEventListener(
    "fullscreenchange",
    updateFullscreen
  );

  window.addEventListener(
    "resize",
    scheduleLayout
  );

  /* DETECTAR CAMBIOS DE TAMAÑO */

  if ("ResizeObserver" in window) {

    const observer = new ResizeObserver(
      scheduleLayout
    );

    observer.observe(viewport);

  }

  /* INICIALIZAR */

  layout();

})();
