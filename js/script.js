/**
 * JOVIAN CODE — WEB DE NEGOCIO
 * JavaScript sin dependencias. Cada módulo "init..." se ejecuta aislado con
 * safeRun(): si uno falla, el resto de la página sigue funcionando.
 *
 * Reutilizado de las plantillas anteriores: utilidades de foco y scroll,
 * cabecera y menú móvil (aquí el panel aparece por debajo de 900 px).
 * Nuevo:
 *  - initNeon:    los letreros de las tiendas se encienden al verlos.
 *  - initBilling: interruptor "Mensual / Pago único" de los precios.
 *  - initIntro:   entrada de la primera visita (interruptor con sonido).
 */
(function () {
  "use strict";

  /**
   * Número de WhatsApp: prefijo de país y número, sin espacios ni "+".
   * Todos los botones de WhatsApp de la página usan este número.
   */
  var WHATSAPP_NUMBER = "34627579975";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    safeRun(initIntro);
    safeRun(setFooterYear);
    safeRun(initHeaderScroll);
    safeRun(initMenu);
    safeRun(initWhatsAppLinks);
    safeRun(initNeon);
    safeRun(initBilling);
  }

  function safeRun(fn) {
    try {
      fn();
    } catch (error) {
      console.error("[Jovian Code] Error en " + fn.name + ":", error);
    }
  }

  /* =====================================================================
   * Utilidades compartidas
   * =================================================================== */

  var FOCUSABLE = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");

  /**
   * Mueve el foco a un elemento de una capa que se acaba de abrir.
   * focus() sobre un elemento con visibility:hidden no hace nada y no da
   * error. Por eso el CSS cambia visibility al instante al abrir (sin
   * transición) y aquí se fuerza el cálculo de estilos antes de enfocar.
   * Si aun así no lo consigue, lo reintenta en el siguiente fotograma.
   */
  function focusWhenVisible(el) {
    if (!el) return;
    void el.offsetHeight;
    el.focus();
    if (document.activeElement !== el) {
      window.requestAnimationFrame(function () {
        el.focus();
      });
    }
  }

  /**
   * Mantiene el foco dentro de un contenedor mientras está abierto.
   * Es lo que convierte una capa "que tapa la pantalla" en un diálogo de
   * verdad: sin esto, con el tabulador te vas a los enlaces de detrás y el
   * lector de pantalla se pierde fuera de la ventana modal.
   * Devuelve una función para desactivarlo.
   */
  function trapFocus(container) {
    function onKeydown(event) {
      if (event.key !== "Tab") return;

      var items = Array.prototype.filter.call(
        container.querySelectorAll(FOCUSABLE),
        function (el) {
          return el.offsetParent !== null || el === document.activeElement;
        }
      );
      if (!items.length) return;

      var first = items[0];
      var last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeydown);
    return function release() {
      document.removeEventListener("keydown", onKeydown);
    };
  }

  /** Bloquea el scroll del fondo compensando el ancho de la barra para que no "salte". */
  function lockScroll(locked) {
    if (locked) {
      var gap = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      if (gap > 0) document.body.style.paddingRight = gap + "px";
    } else {
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
    }
  }

  /* =====================================================================
   * Año del pie
   * =================================================================== */
  function setFooterYear() {
    var year = new Date().getFullYear();
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = year;
    });
  }

  /* =====================================================================
   * Cabecera: pasa a sólida al bajar
   * =================================================================== */
  function initHeaderScroll() {
    var header = document.getElementById("header");
    if (!header) return;

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 40);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* =====================================================================
   * Menú móvil: panel lateral
   * En escritorio la navegación es una barra visible y este módulo no
   * interviene; solo actúa cuando el CSS ha convertido la <nav> en panel.
   * =================================================================== */
  function initMenu() {
    var btn = document.getElementById("menuBtn");
    var nav = document.getElementById("menu");
    var header = document.getElementById("header");
    var backdrop = document.getElementById("navBackdrop");
    if (!btn || !nav || !header || !backdrop) return;

    var label = btn.querySelector("[data-menu-label]");
    // Debe coincidir con la media query del CSS (max-width: 899px)
    var mobile = window.matchMedia("(max-width: 899px)");
    var releaseTrap = null;

    function isOpen() {
      return nav.classList.contains("is-open");
    }

    function open() {
      nav.classList.add("is-open");
      backdrop.hidden = false;
      void backdrop.offsetHeight; // estado inicial para que se vea el fundido
      backdrop.classList.add("is-visible");
      btn.setAttribute("aria-expanded", "true");
      if (label) label.textContent = "Cerrar";
      lockScroll(true);
      // La trampa abarca toda la cabecera: así el botón de cerrar, que está
      // fuera de la <nav>, sigue siendo alcanzable con el tabulador.
      releaseTrap = trapFocus(header);
      focusWhenVisible(nav.querySelector("a[href]"));
    }

    function close(returnFocus) {
      if (!isOpen()) return;
      nav.classList.remove("is-open");
      backdrop.classList.remove("is-visible");
      btn.setAttribute("aria-expanded", "false");
      if (label) label.textContent = "Menú";
      lockScroll(false);
      if (releaseTrap) {
        releaseTrap();
        releaseTrap = null;
      }
      if (returnFocus !== false) btn.focus();

      window.setTimeout(function () {
        if (!isOpen()) backdrop.hidden = true;
      }, 400);
    }

    btn.addEventListener("click", function () {
      if (isOpen()) close();
      else open();
    });

    backdrop.addEventListener("click", function () {
      close();
    });

    nav.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        close(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    // Si se agranda la ventana con el panel abierto (girar una tablet,
    // por ejemplo), se cierra para no dejar el scroll bloqueado.
    function onBreakpointChange(event) {
      if (!event.matches) close(false);
    }
    if (mobile.addEventListener) mobile.addEventListener("change", onBreakpointChange);
    else if (mobile.addListener) mobile.addListener(onBreakpointChange);
  }

  /**
   * Observa elementos y llama a onVisible la primera vez que aparecen.
   * Si el navegador no tiene IntersectionObserver, los da por vistos.
   */
  function whenVisible(elements, threshold, onVisible) {
    if (!("IntersectionObserver" in window)) {
      elements.forEach(onVisible);
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          observer.unobserve(entry.target);
          onVisible(entry.target);
        });
      },
      { threshold: threshold }
    );
    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* =====================================================================
   * Enlaces de WhatsApp
   * =================================================================== */
  function initWhatsAppLinks() {
    document.querySelectorAll("[data-wa]").forEach(function (link) {
      var text = link.getAttribute("data-wa-message") || "Hola";
      link.setAttribute("href", "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text));
    });
  }

  /* =====================================================================
   * Letreros de neón
   * Cada tienda enciende su letrero cuando entra en pantalla. En el móvil
   * la calle se recorre de lado, así que también cuenta el scroll horizontal
   * (IntersectionObserver mira la pantalla, no la dirección del scroll).
   * =================================================================== */
  function initNeon() {
    var shops = Array.prototype.slice.call(document.querySelectorAll(".shop"));
    if (!shops.length) return;

    if (reduceMotion) {
      shops.forEach(function (shop) { shop.classList.add("is-lit"); });
      return;
    }

    whenVisible(shops, 0.45, function (shop) {
      // Un pequeño retraso distinto en cada una: no se encienden todas a la vez
      var delay = 120 + Math.round(Math.random() * 380);
      window.setTimeout(function () {
        shop.classList.add("is-lit");
      }, delay);
    });
  }

  /* =====================================================================
   * Precios: interruptor "Mensual / Pago único"
   * Sin JavaScript se ven las cuatro tarjetas; con él, el CSS oculta las de
   * la forma de pago que no está elegida (clase is-filtered + data-show).
   * =================================================================== */
  function initBilling() {
    var group = document.querySelector("[data-billing]");
    var plans = document.getElementById("plans");
    if (!group || !plans) return;

    var options = group.querySelectorAll("[data-billing-option]");

    function show(kind) {
      plans.setAttribute("data-show", kind);
      options.forEach(function (option) {
        var active = option.getAttribute("data-billing-option") === kind;
        option.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    options.forEach(function (option) {
      option.addEventListener("click", function () {
        show(option.getAttribute("data-billing-option"));
      });
    });

    show(plans.getAttribute("data-show") || "monthly");
    plans.classList.add("is-filtered");
    group.hidden = false;
  }

  /* =====================================================================
   * Entrada: interruptor de luz con sonido
   * Solo en la primera visita (lo recuerda localStorage). El sonido no puede
   * sonar solo al abrir la página: los navegadores lo bloquean hasta que la
   * persona pulsa algo. Por eso la entrada es un interruptor: el clic es lo
   * que da permiso para sonar.
   * =================================================================== */

  /**
   * Si un día grabas tus propios sonidos, pon aquí sus rutas, por ejemplo
   * { click: "assets/sounds/interruptor.mp3", hum: "assets/sounds/zumbido.mp3" }.
   * Mientras estén vacías, los sonidos se generan con código (Web Audio).
   */
  var INTRO_SOUNDS = { click: "", hum: "" };

  var INTRO_STORAGE_KEY = "jovian-intro-seen";

  function initIntro() {
    var root = document.documentElement;
    var intro = document.getElementById("intro");
    window.introReady = true; // el temporizador de seguridad del <head> ya no hace falta

    if (!intro || !root.classList.contains("intro-pending")) return;

    var switchBtn = document.getElementById("introSwitch");
    var skipBtn = document.getElementById("introSkip");
    var behind = document.querySelectorAll(".skip-link, .site-header, main, .site-footer");
    var releaseTrap = trapFocus(intro);
    var started = false;

    // Lo de detrás no se puede tocar ni leer mientras está la entrada
    behind.forEach(function (el) { el.inert = true; });
    focusWhenVisible(switchBtn);

    function markSeen() {
      try {
        localStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch (error) {
        /* Sin localStorage: la entrada saldrá en la próxima visita, nada más */
      }
    }

    function finish() {
      markSeen();
      releaseTrap();
      behind.forEach(function (el) { el.inert = false; });
      // Se mantiene visible mientras se funde, aunque ya no haya intro-pending
      intro.classList.add("is-leaving");
      root.classList.remove("intro-pending"); // aquí arranca la farola de la portada
      var title = document.getElementById("heroTitle");
      if (title) {
        title.setAttribute("tabindex", "-1");
        title.focus({ preventScroll: true });
      }
      window.setTimeout(function () {
        intro.classList.remove("is-leaving", "is-on");
        intro.remove();
      }, reduceMotion ? 0 : 560);
    }

    switchBtn.addEventListener("click", function () {
      if (started) return;
      started = true;
      switchBtn.setAttribute("aria-pressed", "true");
      safeRun(playSwitchOn);
      intro.classList.add("is-on");
      // ~1 s de parpadeo y medio segundo de fundido: 1,5 s en total
      window.setTimeout(finish, reduceMotion ? 150 : 950);
    });

    skipBtn.addEventListener("click", finish);

    intro.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !started) {
        started = true;
        finish();
      }
    });
  }

  /** Sonido del encendido: clic del interruptor + zumbido de neón que parpadea. */
  function playSwitchOn() {
    if (INTRO_SOUNDS.click || INTRO_SOUNDS.hum) {
      [INTRO_SOUNDS.click, INTRO_SOUNDS.hum].forEach(function (src) {
        if (!src) return;
        var audio = new Audio(src);
        audio.volume = 0.6;
        audio.play().catch(function () {});
      });
      return;
    }

    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    var ctx = new AudioCtx();
    var now = ctx.currentTime;
    var master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);

    // 1. Clic: un golpe de ruido muy corto y agudo...
    var noiseLength = Math.floor(ctx.sampleRate * 0.04);
    var noiseBuffer = ctx.createBuffer(1, noiseLength, ctx.sampleRate);
    var data = noiseBuffer.getChannelData(0);
    for (var i = 0; i < noiseLength; i++) data[i] = Math.random() * 2 - 1;
    var noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    var band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 3200;
    band.Q.value = 1.2;
    var clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.9, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    noise.connect(band).connect(clickGain).connect(master);
    noise.start(now);

    // ...y un golpe grave, el "tac" del plástico
    var thump = ctx.createOscillator();
    thump.frequency.setValueAtTime(150, now);
    thump.frequency.exponentialRampToValueAtTime(60, now + 0.08);
    var thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.7, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    thump.connect(thumpGain).connect(master);
    thump.start(now);
    thump.stop(now + 0.1);

    // 2. Zumbido eléctrico: 100 Hz es el zumbido de la red de 50 Hz de España
    var hum = ctx.createOscillator();
    hum.type = "sawtooth";
    hum.frequency.value = 100;
    var hum2 = ctx.createOscillator();
    hum2.type = "square";
    hum2.frequency.value = 50;
    var hum2Gain = ctx.createGain();
    hum2Gain.gain.value = 0.35;
    var low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 900;
    var humGain = ctx.createGain();
    humGain.gain.value = 0;
    hum.connect(low);
    hum2.connect(hum2Gain).connect(low);
    low.connect(humGain).connect(master);

    // El volumen sigue el mismo parpadeo que la luz (@keyframes intro-flicker)
    var level = 0.22;
    var flicker = [[0, 0], [0.072, 1], [0.126, 0.1], [0.234, 0.9], [0.288, 0.25], [0.414, 1]];
    var start = now + 0.04;
    flicker.forEach(function (step) {
      humGain.gain.setValueAtTime(step[1] * level, start + step[0]);
    });
    humGain.gain.setValueAtTime(level, start + 0.95);
    humGain.gain.linearRampToValueAtTime(0, start + 1.45);

    hum.start(start);
    hum2.start(start);
    hum.stop(start + 1.5);
    hum2.stop(start + 1.5);

    window.setTimeout(function () {
      ctx.close();
    }, 2000);
  }

})();
