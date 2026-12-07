/* MG × Academy (Marini × Guido) — Academia de Programación
 *
 * DIRECCIÓN DEL FORMULARIO
 * Pegá acá, entre las comillas, la dirección que te da Google Apps Script al publicarlo
 * (termina en /exec). Mientras esté vacía, el formulario anda en MODO PRUEBA:
 * valida y muestra el mensaje de éxito, pero no manda nada (lo avisa en la consola).
 * Los pasos están en LEEME.md.
 */
const DIRECCION_FORMULARIO = "https://script.google.com/macros/s/AKfycbz5n6uwGFNuDk46xTr3Rv2RxvHm9gKh8HgaRz089XgkbzeNXr-mjmstRQ-VKCHo_ftaKw/exec";

(function () {
  "use strict";

  const raiz = document.documentElement;
  raiz.classList.add("js");
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  // La entrada aparece una sola vez, cuando está todo listo.
  requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add("listo")));

  /* ================= Fondo de la entrada: piso de neón ================= */
  const lienzo = document.querySelector(".entrada-fondo");
  const entrada = document.querySelector(".entrada");
  if (lienzo && lienzo.getContext) {
    const ctx = lienzo.getContext("2d");
    let ancho = 0, alto = 0, escala = 1;
    let mouseX = 0, mouseY = 0, suaveX = 0, suaveY = 0;
    let andando = false, visible = true, cuadro = null, avance = 0, ultimo = 0;
    let chispas = [];

    function medir() {
      escala = Math.min(window.devicePixelRatio || 1, 1.5);
      ancho = entrada.clientWidth;
      alto = entrada.clientHeight;
      lienzo.width = Math.round(ancho * escala);
      lienzo.height = Math.round(alto * escala);
      ctx.setTransform(escala, 0, 0, escala, 0, 0);
      const cantidad = ancho < 700 ? 22 : 48;
      chispas = Array.from({ length: cantidad }, () => ({
        x: Math.random() * ancho,
        y: Math.random() * alto,
        v: 0.15 + Math.random() * 0.45,
        r: 0.6 + Math.random() * 1.4,
        c: Math.random() < 0.6 ? "143,240,255" : "255,181,71",
      }));
    }

    function dibujar(t) {
      const dt = ultimo ? Math.min(t - ultimo, 50) : 16;
      ultimo = t;
      avance = (avance + dt * 0.00035) % 1;
      suaveX += (mouseX - suaveX) * 0.05;
      suaveY += (mouseY - suaveY) * 0.05;

      ctx.clearRect(0, 0, ancho, alto);
      const horizonte = alto * (ancho < 1000 ? 0.7 : 0.74) + suaveY * 18;
      const fugaX = ancho / 2 + suaveX * ancho * 0.12;

      // brillo del horizonte, azul a la izquierda y naranja a la derecha
      const brillo = ctx.createLinearGradient(0, 0, ancho, 0);
      brillo.addColorStop(0, "rgba(34,182,255,0.28)");
      brillo.addColorStop(0.5, "rgba(143,240,255,0.10)");
      brillo.addColorStop(1, "rgba(255,122,26,0.28)");
      ctx.fillStyle = brillo;
      ctx.fillRect(0, horizonte - 1, ancho, 2);
      const halo = ctx.createLinearGradient(0, horizonte - 140, 0, horizonte + 40);
      halo.addColorStop(0, "rgba(5,8,22,0)");
      halo.addColorStop(0.8, "rgba(34,120,255,0.10)");
      halo.addColorStop(1, "rgba(5,8,22,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, horizonte - 140, ancho, 180);

      // el piso
      const trazo = ctx.createLinearGradient(0, 0, ancho, 0);
      trazo.addColorStop(0, "rgba(34,182,255,0.42)");
      trazo.addColorStop(0.5, "rgba(143,240,255,0.16)");
      trazo.addColorStop(1, "rgba(255,122,26,0.42)");
      ctx.strokeStyle = trazo;
      ctx.lineWidth = 1;
      const fondo = alto - horizonte;

      ctx.beginPath();
      const columnas = 22;
      for (let i = -columnas; i <= columnas; i++) {
        const xAbajo = fugaX + (i / columnas) * ancho * 2.2;
        ctx.moveTo(fugaX + (i / columnas) * ancho * 0.08, horizonte);
        ctx.lineTo(xAbajo, alto);
      }
      for (let j = 0; j < 14; j++) {
        const z = (j + avance) / 14;          // 0 = horizonte, 1 = abajo
        const y = horizonte + fondo * z * z;
        ctx.globalAlpha = Math.min(1, z * 1.6);
        ctx.moveTo(0, y);
        ctx.lineTo(ancho, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      // chispas que suben
      for (const c of chispas) {
        c.y -= c.v * (dt / 16);
        if (c.y < -4) { c.y = alto + 4; c.x = Math.random() * ancho; }
        const px = c.x + suaveX * 20 * c.r;
        ctx.fillStyle = "rgba(" + c.c + "," + (0.25 + c.r * 0.25) + ")";
        ctx.beginPath();
        ctx.arc(px, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (andando) cuadro = requestAnimationFrame(dibujar);
    }

    function arrancar() {
      if (andando || sinMovimiento.matches || !visible || document.hidden) return;
      andando = true;
      ultimo = 0;
      cuadro = requestAnimationFrame(dibujar);
    }
    function frenar() {
      andando = false;
      if (cuadro) cancelAnimationFrame(cuadro);
    }
    function redibujar() {
      medir();
      if (!andando) dibujar(performance.now()); // un cuadro quieto (movimiento reducido)
    }

    medir();
    dibujar(performance.now());
    arrancar();

    let espera;
    window.addEventListener("resize", () => {
      clearTimeout(espera);
      espera = setTimeout(redibujar, 150);
    });
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    document.addEventListener("visibilitychange", () => (document.hidden ? frenar() : arrancar()));
    sinMovimiento.addEventListener && sinMovimiento.addEventListener("change", () => {
      if (sinMovimiento.matches) { frenar(); redibujar(); } else arrancar();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entradas) => {
        visible = entradas[0].isIntersecting;
        visible ? arrancar() : frenar();
      }).observe(entrada);
    }
  }

  /* ================= La máquina: pedido → código → página ================= */
  const maquina = document.querySelector(".maquina");
  if (maquina) {
    /* LOS EJEMPLOS DE LA MÁQUINA (negocios inventados, para mostrar).
     * Cada uno es una página completa de un rubro: colores, letra, textos, fotos, productos y opiniones.
     * Las fotos están en imagenes/ejemplos/ (de Unsplash, con licencia libre: ver CREDITOS.md).
     * Las opiniones son de clientes inventados de estos negocios inventados (es una demostración).
     * Para mostrar una CAPTURA REAL en lugar de la página armada: guardá la imagen en imagenes/ejemplos/
     * y escribí su nombre en "captura", por ejemplo captura: "imagenes/ejemplos/mi-pagina.jpg".
     * Si la captura es más alta que el marco, se desplaza sola igual. Con "captura" vacía se arma la página. */
    const F = "imagenes/ejemplos/";
    const ejemplos = [
      {
        pedido: "Haceme una página para mi pastelería de barrio, con colores pastel y un botón para pedir por WhatsApp.",
        nombre: "Dulce Barrio", rubro: "Pastelería de barrio", titulo: "Tortas caseras para tu cumple",
        bajada: "Hechas a pedido, con ingredientes de verdad.", boton: "Pedí por WhatsApp", boton2: "Ver tortas",
        menu: ["Tortas", "Pedidos", "Contacto"],
        colores: { fondo: "#fff6f1", tinta: "#3a1f2b", acento: "#ff8fb1", acento2: "#ffd3a5" },
        letra: 'Georgia, "Times New Roman", serif',
        portada: F + "dulce-barrio-portada.webp",
        ventajas: ["Hechas a pedido", "Envíos en el barrio", "Sin conservantes"],
        seccion: "Lo más pedido",
        productos: [["Torta de frutillas", "$18.500", F + "dulce-barrio-torta.webp"], ["Alfajores x6", "$6.200", F + "dulce-barrio-alfajores.webp"], ["Cheesecake", "$14.900", F + "dulce-barrio-cheesecake.webp"]],
        opiniones: [["La torta de frutillas fue la estrella del cumple. ¡Volvemos seguro!", "Caro M."], ["Los alfajores son un vicio. Siempre frescos.", "Julián R."]],
        cierre: "¿Se viene un cumple? Encargá tu torta.", horario: "Martes a domingo · 9 a 20 h",
        captura: "",
      },
      {
        pedido: "Quiero una página para mi taller de bicis que muestre los servicios y cómo llegar.",
        nombre: "Rueda Libre", rubro: "Taller de bicis", titulo: "Tu bici arreglada en el día",
        bajada: "Service, cubiertas y frenos. Pasá o escribinos.", boton: "Escribinos", boton2: "Cómo llegar",
        menu: ["Servicios", "Precios", "Dónde estamos"],
        colores: { fondo: "#f1faf4", tinta: "#0f2f22", acento: "#22b573", acento2: "#ffd04a" },
        letra: '"Trebuchet MS", "Segoe UI", sans-serif',
        portada: F + "rueda-libre-portada.webp",
        ventajas: ["Arreglos en el día", "Presupuesto sin cargo", "Garantía en cada arreglo"],
        seccion: "Servicios",
        productos: [["Service completo", "$25.000", F + "rueda-libre-service.webp"], ["Cambio de cubierta", "$9.000", F + "rueda-libre-cubierta.webp"], ["Ajuste de frenos", "$7.500", F + "rueda-libre-frenos.webp"]],
        opiniones: [["Me dejaron la bici como nueva, y en el mismo día.", "Martín G."], ["Atención de diez: te explican todo lo que le hacen.", "Sofi L."]],
        cierre: "¿Tu bici hace ruiditos? Traela.", horario: "Lunes a sábado · 9 a 19 h",
        captura: "",
      },
      {
        pedido: "Armame un portfolio para mostrar mis fotos de eventos y que me pidan presupuesto.",
        nombre: "Luz de Sur", rubro: "Fotografía", titulo: "Fotos de eventos y retratos",
        bajada: "Casamientos, cumpleaños y sesiones al aire libre.", boton: "Pedí tu presupuesto", boton2: "Ver portfolio",
        menu: ["Portfolio", "Sesiones", "Contacto"],
        colores: { fondo: "#14161d", tinta: "#f4efe7", acento: "#f2b880", acento2: "#6170d8" },
        letra: 'Georgia, "Times New Roman", serif',
        portada: F + "luz-de-sur-portada.webp",
        ventajas: ["Fotos editadas en 7 días", "Galería online", "Sesiones al aire libre"],
        seccion: "Sesiones",
        productos: [["Sesión de retratos", "$60.000", F + "luz-de-sur-retratos.webp"], ["Cumpleaños", "$150.000", F + "luz-de-sur-cumpleanos.webp"], ["Casamientos", "Consultá", F + "luz-de-sur-casamientos.webp"]],
        opiniones: [["Las fotos del casamiento nos hicieron emocionar de nuevo.", "Lu y Nico"], ["Súper cálida: los chicos ni se dieron cuenta de la cámara.", "Vero P."]],
        cierre: "Contame tu evento y armamos la propuesta.", horario: "Sesiones con turno",
        captura: "",
      },
      {
        pedido: "Necesito una página para vender las plantas de mi vivero, con fotos, precios y envío a domicilio.",
        nombre: "Raíz Verde", rubro: "Vivero", titulo: "Plantas que alegran tu casa",
        bajada: "Elegí tu planta y te la llevamos con maceta.", boton: "Comprá por WhatsApp", boton2: "Ver plantas",
        menu: ["Plantas", "Macetas", "Envíos"],
        colores: { fondo: "#f6f3ea", tinta: "#1f3326", acento: "#3f8f5a", acento2: "#e08a5f" },
        letra: '"Trebuchet MS", "Segoe UI", sans-serif',
        portada: F + "raiz-verde-portada.webp",
        ventajas: ["Envío a domicilio", "Maceta incluida", "Te enseñamos a cuidarla"],
        seccion: "Plantas destacadas",
        productos: [["Monstera", "$12.000", F + "raiz-verde-monstera.webp"], ["Cactus x3", "$7.500", F + "raiz-verde-cactus.webp"], ["Maceta de barro", "$5.800", F + "raiz-verde-maceta.webp"]],
        opiniones: [["La monstera llegó perfecta y re bien embalada.", "Paula D."], ["Me asesoraron para mi balcón con poca luz. Genios.", "Tomás B."]],
        cierre: "Llenemos tu casa de verde.", horario: "Todos los días · 10 a 19 h",
        captura: "",
      },
      {
        pedido: "Haceme la página de mi ferretería con el catálogo, los precios y un botón para consultar por WhatsApp.",
        nombre: "El Tornillo", rubro: "Ferretería", titulo: "Todo para tus arreglos, cerca de casa",
        bajada: "Herramientas, tornillería y pinturas. Pedí y retirá.", boton: "Consultá", boton2: "Ver catálogo",
        menu: ["Herramientas", "Pinturas", "Contacto"],
        colores: { fondo: "#fffaeb", tinta: "#1d1d22", acento: "#f5b400", acento2: "#2f63dc" },
        letra: '"Arial Black", "Segoe UI", sans-serif',
        portada: F + "el-tornillo-portada.webp",
        ventajas: ["Pedí y retirá", "Te asesoramos", "Envíos en la zona"],
        seccion: "Catálogo",
        productos: [["Martillo", "$8.900", F + "el-tornillo-martillo.webp"], ["Tornillos x100", "$3.200", F + "el-tornillo-tornillos.webp"], ["Látex 4 litros", "$21.000", F + "el-tornillo-pintura.webp"]],
        opiniones: [["Tienen de todo y te asesoran bien. Un clásico del barrio.", "Raúl F."], ["Pedí por WhatsApp y a la hora lo retiré.", "Gabi S."]],
        cierre: "¿Qué arreglo tenés en mente?", horario: "Lunes a sábado · 8 a 18 h",
        captura: "",
      },
    ];

    const icoWhatsapp = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C7 3 3 6.6 3 11c0 2.3 1.1 4.4 2.9 5.8L5 21l4.3-2.4c.9.3 1.8.4 2.7.4 5 0 9-3.6 9-8s-4-8-9-8z"/></svg>'; // globito de chat genérico (no el logo de WhatsApp)
    const icoCheck = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    const pasos = maquina.querySelectorAll("[data-paso]");
    const capas = {
      pedido: maquina.querySelector(".capa-pedido"),
      codigo: maquina.querySelector(".capa-codigo"),
      pagina: maquina.querySelector(".capa-pagina"),
    };
    const textoPedido = maquina.querySelector(".pedido-texto");
    const textoCodigo = maquina.querySelector(".codigo-texto");
    const mini = maquina.querySelector(".sitio"); // la página en el navegador chiquito
    const cel = maquina.querySelector(".cel");    // la misma página en un celular (sólo si entra)
    let indice = 0;
    let turno = 0; // para cortar una vuelta vieja

    const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

    function mostrar(fase) {
      pasos.forEach((p) => p.toggleAttribute("data-activo", p.dataset.paso === fase));
      Object.entries(capas).forEach(([n, c]) => c.toggleAttribute("data-activo", n === fase));
    }

    // Arma la página de ejemplo del paso "Tu página" (en el navegador y en el celular)
    function armarMini(e) {
      const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
      const c = e.colores;
      const caja = capas.pagina;
      ["fondo", "tinta", "acento", "acento2"].forEach((k) => caja.style.setProperty("--" + k, c[k]));
      caja.style.setProperty("--letra", e.letra);
      const oscuro = parseInt(c.fondo.slice(1, 3), 16) < 90;
      caja.toggleAttribute("data-oscuro", oscuro);
      const img = (src, clase) => '<img class="' + clase + '" src="' + esc(src) + '" alt="" decoding="async">';
      let web;
      if (e.captura) {
        web = '<div class="w">' + img(e.captura, "w-captura") + "</div>";
      } else {
        web = '<div class="w">' +
          '<header class="w-hero">' + img(e.portada, "w-hero-foto") +
            '<div class="w-nav"><b class="w-logo">' + esc(e.nombre) + "</b>" + e.menu.map((m) => "<span>" + esc(m) + "</span>").join("") +
              '<span class="w-nav-wa">' + icoWhatsapp + "</span></div>" +
            '<div class="w-hero-txt"><small>' + esc(e.rubro) + '</small><b class="w-titulo">' + esc(e.titulo) + "</b><p>" + esc(e.bajada) + "</p>" +
              '<div class="w-botones"><span class="sb sb-wa">' + icoWhatsapp + esc(e.boton) + '</span><span class="sb sb-2">' + esc(e.boton2) + "</span></div></div>" +
          "</header>" +
          '<div class="w-ventajas">' + e.ventajas.map((v) => "<span><i>" + icoCheck + "</i>" + esc(v) + "</span>").join("") + "</div>" +
          '<section class="w-sec"><div class="w-sec-tit"><b>' + esc(e.seccion) + "</b><span>Ver todo →</span></div>" +
            '<div class="w-prods">' + e.productos.map((p) =>
              '<div class="wp"><div class="wp-foto">' + img(p[2], "") + '</div><div class="wp-txt"><b>' + esc(p[0]) +
              '</b><span class="wp-pie"><em>' + esc(p[1]) + '</em><span class="wp-mas">+</span></span></div></div>').join("") + "</div></section>" +
          '<section class="w-sec"><div class="w-sec-tit"><b>Lo que dicen nuestros clientes</b></div><div class="w-opis">' +
            e.opiniones.map((o) => '<div class="wo"><span class="wo-est">★★★★★</span><p>“' + esc(o[0]) + '”</p><span class="wo-quien"><i>' +
              esc(o[1].charAt(0)) + "</i>" + esc(o[1]) + "</span></div>").join("") + "</div></section>" +
          '<section class="w-cierre"><b>' + esc(e.cierre) + '</b><span class="sb sb-wa">' + icoWhatsapp + esc(e.boton) + "</span></section>" +
          '<footer class="w-pie"><b>' + esc(e.nombre) + "</b><span>" + esc(e.horario) + "</span></footer>" +
        "</div>";
      }
      mini.innerHTML = '<div class="sitio-barra"><i></i><i></i><i></i><span class="sitio-pestana">' + esc(e.nombre) + "</span></div>" +
        '<div class="sitio-vista">' + web + "</div>";
      if (cel) cel.innerHTML = '<div class="cel-pantalla"><div class="sitio-vista">' + web + "</div></div>";
    }

    // La página baja sola dentro del marco, de arriba hasta el pie
    function desplazar(ms) {
      maquina.querySelectorAll(".capa-pagina .sitio-vista").forEach((vista) => {
        const w = vista.firstElementChild;
        if (!w || !vista.offsetParent) return; // el celular escondido no se mueve
        const distancia = Math.max(0, w.scrollHeight - vista.clientHeight);
        w.style.transitionDuration = ms + "ms";
        w.style.transform = "translateY(" + -distancia + "px)";
      });
    }

    function lineasDeCodigo(e) {
      const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      return [
        '<span class="k">' + esc("<header>") + "</span>",
        '  <span class="k">' + esc("<h1>") + "</span>" + esc(e.nombre) + '<span class="k">' + esc("</h1>") + "</span>",
        '<span class="k">' + esc("</header>") + "</span>",
        '<span class="k">' + esc("<section") + '</span> <span class="a">class</span>=<span class="s">"portada"</span><span class="k">&gt;</span>',
        '  <span class="k">' + esc("<h2>") + "</span>" + esc(e.titulo) + '<span class="k">' + esc("</h2>") + "</span>",
        '  <span class="k">' + esc("<a") + '</span> <span class="a">href</span>=<span class="s">"https://wa.me/..."</span><span class="k">&gt;</span>' + esc(e.boton) + '<span class="k">' + esc("</a>") + "</span>",
        '<span class="k">' + esc("</section>") + "</span>",
        '<span class="k">' + esc("<style>") + "</span>",
        '  .portada { <span class="a">background</span>: <span class="s">' + e.colores.acento + "</span>; }",
        '<span class="k">' + esc("</style>") + "</span>",
      ];
    }

    async function vuelta(miTurno) {
      while (miTurno === turno) {
        const e = ejemplos[indice];
        // 1. el pedido se escribe
        capas.pagina.removeAttribute("data-armada");
        textoPedido.textContent = "";
        mostrar("pedido");
        await esperar(600); // que termine de irse la página anterior antes de cambiarla
        if (miTurno !== turno) return;
        textoCodigo.innerHTML = "";
        armarMini(e); // se arma ahora (escondida) así las fotos cargan mientras se escribe
        for (let i = 1; i <= e.pedido.length; i++) {
          if (miTurno !== turno) return;
          textoPedido.textContent = e.pedido.slice(0, i);
          await esperar(e.pedido[i - 1] === " " ? 45 : 28);
        }
        await esperar(900);
        // 2. la IA escribe el código
        if (miTurno !== turno) return;
        mostrar("codigo");
        const lineas = lineasDeCodigo(e);
        for (let i = 1; i <= lineas.length; i++) {
          if (miTurno !== turno) return;
          textoCodigo.innerHTML = lineas.slice(0, i).join("\n");
          await esperar(170);
        }
        await esperar(700);
        // 3. aparece la página y baja sola hasta el pie
        if (miTurno !== turno) return;
        mostrar("pagina");
        await esperar(80);
        capas.pagina.setAttribute("data-armada", "");
        await esperar(1700);
        if (miTurno !== turno) return;
        desplazar(5200);
        await esperar(5200 + 1400);
        indice = (indice + 1) % ejemplos.length;
      }
    }

    function quieta() {
      turno++;
      armarMini(ejemplos[0]);
      capas.pagina.setAttribute("data-armada", "");
      mostrar("pagina");
    }

    function andar() {
      turno++;
      vuelta(turno);
    }

    if (sinMovimiento.matches) quieta();
    else andar();

    sinMovimiento.addEventListener && sinMovimiento.addEventListener("change", () => (sinMovimiento.matches ? quieta() : andar()));
    // Si la máquina no se ve, no gasta batería
    if ("IntersectionObserver" in window && !sinMovimiento.matches) {
      let vista = true;
      new IntersectionObserver((es) => {
        const ahora = es[0].isIntersecting;
        if (ahora === vista || sinMovimiento.matches) return;
        vista = ahora;
        vista ? andar() : quieta();
      }).observe(maquina);
    }
  }

  /* ================= Barra: fondo esmerilado al bajar ================= */
  const barra = document.querySelector(".barra");
  if (barra) {
    const fijar = () => barra.toggleAttribute("data-fija", window.scrollY > 40);
    fijar();
    window.addEventListener("scroll", fijar, { passive: true });
  }

  /* ================= Aparecer suave al llegar a cada bloque ================= */
  const aparecen = document.querySelectorAll("[data-aparece]");
  if (!("IntersectionObserver" in window) || sinMovimiento.matches) {
    aparecen.forEach((el) => el.classList.add("visto"));
  } else {
    // los hermanos aparecen de a uno, con un poquito de demora entre sí
    aparecen.forEach((el) => {
      const hermanos = Array.from(el.parentElement.children).filter((h) => h.hasAttribute("data-aparece"));
      const i = hermanos.indexOf(el);
      if (i > 0) el.style.setProperty("--d", Math.min(i, 5) * 0.08 + "s");
    });
    const vigia = new IntersectionObserver((es) => {
      es.forEach((x) => {
        if (x.isIntersecting) { x.target.classList.add("visto"); vigia.unobserve(x.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    aparecen.forEach((el) => vigia.observe(el));
  }

  /* ================= Carrusel de clases: dedo, flechas, puntitos y teclado ================= */
  document.querySelectorAll(".carrusel").forEach((carrusel) => {
    const seccion = carrusel.closest("section");
    const pista = carrusel.querySelector(".carrusel-pista");
    const items = Array.from(pista.children);
    const flechas = seccion.querySelector(".carrusel-flechas");
    const puntos = carrusel.querySelector(".carrusel-puntos");
    if (items.length < 2) return;
    const [antes, despues] = flechas.querySelectorAll(".flecha");
    flechas.hidden = false;
    puntos.hidden = false;

    const como = () => (sinMovimiento.matches ? "auto" : "smooth");
    const paso = () => items[1].offsetLeft - items[0].offsetLeft;
    const maximo = () => pista.scrollWidth - pista.clientWidth;
    const irA = (i) => pista.scrollTo({ left: Math.min(items[i].offsetLeft - items[0].offsetLeft, maximo()), behavior: como() });
    const actual = () => (pista.scrollLeft >= maximo() - 4 ? items.length - 1 : Math.round(pista.scrollLeft / paso()));

    const botones = items.map((item, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "punto";
      const titulo = item.querySelector("h3").textContent;
      b.setAttribute("aria-label", (item.style.getPropertyValue("--n") ? "Ir a la clase " + (i + 1) + ": " : "Ir a ") + titulo);
      b.addEventListener("click", () => irA(i));
      puntos.appendChild(b);
      return b;
    });

    function actualizar() {
      const a = actual();
      botones.forEach((b, i) => b.setAttribute("aria-current", i === a ? "true" : "false"));
      antes.disabled = pista.scrollLeft <= 4;
      despues.disabled = pista.scrollLeft >= maximo() - 4;
    }
    let pedido = 0;
    pista.addEventListener("scroll", () => {
      if (pedido) return;
      pedido = requestAnimationFrame(() => { pedido = 0; actualizar(); });
    }, { passive: true });
    window.addEventListener("resize", actualizar);

    antes.addEventListener("click", () => pista.scrollBy({ left: -paso(), behavior: como() }));
    despues.addEventListener("click", () => pista.scrollBy({ left: paso(), behavior: como() }));
    pista.addEventListener("keydown", (ev) => {
      const teclas = { ArrowRight: 1, ArrowLeft: -1 };
      if (ev.key in teclas) { ev.preventDefault(); pista.scrollBy({ left: teclas[ev.key] * paso(), behavior: como() }); }
      else if (ev.key === "Home") { ev.preventDefault(); irA(0); }
      else if (ev.key === "End") { ev.preventDefault(); irA(items.length - 1); }
    });
    actualizar();
  });

  /* ================= Botón pegado abajo (celular) ================= */
  const pegado = document.querySelector(".pegado");
  const seccionForm = document.querySelector("#anotate");
  if (pegado && "IntersectionObserver" in window) {
    let pasoEntrada = false, enForm = false;
    const actualizar = () => pegado.toggleAttribute("data-visible", pasoEntrada && !enForm);
    new IntersectionObserver((es) => { pasoEntrada = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; actualizar(); })
      .observe(document.querySelector(".entrada-acciones"));
    new IntersectionObserver((es) => { enForm = es[0].isIntersecting; actualizar(); }, { rootMargin: "0px 0px 0px 0px" })
      .observe(seccionForm);
  }

  /* ================= Formulario ================= */
  const form = document.getElementById("formulario");
  if (!form) return;

  // Los botones de cada curso dejan elegido ese curso en el formulario
  document.querySelectorAll("[data-curso]").forEach((a) => {
    a.addEventListener("click", () => {
      const radio = form.querySelector('input[name="curso"][value="' + a.dataset.curso + '"]');
      if (radio) { radio.checked = true; limpiar("curso"); }
    });
  });

  const campos = {
    nombre: form.elements.nombre,
    whatsapp: form.elements.whatsapp,
    email: form.elements.email,
    acepto: form.elements.acepto,
  };
  const grupoCurso = form.querySelector(".opciones");
  const estado = form.querySelector(".formulario-estado");
  const boton = form.querySelector(".boton-enviar");
  const caja = document.querySelector(".formulario-caja");
  const exito = caja.querySelector(".exito");

  function marcar(nombre, mensaje) {
    const error = document.getElementById("e-" + nombre);
    const el = nombre === "curso" ? grupoCurso : campos[nombre];
    if (error) error.textContent = mensaje || "";
    if (el) {
      if (mensaje) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    }
  }
  const limpiar = (nombre) => marcar(nombre, "");

  function digitos(s) { return (s || "").replace(/\D/g, ""); }

  const reglas = {
    nombre: () => campos.nombre.value.trim().length >= 2 ? "" : "Contanos cómo te llamás.",
    whatsapp: () => {
      const v = campos.whatsapp.value.trim();
      if (!v) return "Dejanos tu WhatsApp así te avisamos.";
      const d = digitos(v);
      if (d.length < 8 || d.length > 15) return "Revisá el número: tiene que tener el código de área, por ejemplo 11 2345 6789.";
      return "";
    },
    email: () => {
      const v = campos.email.value.trim();
      if (!v) return "Dejanos tu mail así te mandamos la confirmación.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Ese mail parece incompleto. Revisalo.";
    },
    curso: () => form.querySelector('input[name="curso"]:checked') ? "" : "Elegí el curso que más te interesa.",
    acepto: () => campos.acepto.checked ? "" : "Para anotarte, marcá esta casilla.",
  };

  function validar(nombre) {
    const mensaje = reglas[nombre]();
    marcar(nombre, mensaje);
    return !mensaje;
  }

  // Valida al salir de cada campo, y corrige en vivo una vez que mostró un error
  ["nombre", "whatsapp", "email"].forEach((n) => {
    campos[n].addEventListener("blur", () => { if (campos[n].value.trim()) validar(n); });
    campos[n].addEventListener("input", () => { if (campos[n].hasAttribute("aria-invalid")) validar(n); });
  });
  form.querySelectorAll('input[name="curso"]').forEach((r) => r.addEventListener("change", () => limpiar("curso")));
  campos.acepto.addEventListener("change", () => validar("acepto"));

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    estado.textContent = "";

    const orden = ["nombre", "whatsapp", "email", "curso", "acepto"];
    const fallas = orden.filter((n) => !validar(n));
    if (fallas.length) {
      const primero = fallas[0] === "curso" ? form.querySelector('input[name="curso"]') : campos[fallas[0]];
      primero.focus();
      return;
    }

    // Trampa para robots: si la completaron, hacemos como que salió bien y no mandamos nada.
    if (form.elements.web.value) { mostrarExito(); return; }

    const datos = {
      nombre: campos.nombre.value.trim(),
      whatsapp: campos.whatsapp.value.trim(),
      email: campos.email.value.trim(),
      curso: form.querySelector('input[name="curso"]:checked').value,
      crear: form.elements.crear.value.trim(),
      acepto: "Sí",
      origen: location.href.split("#")[0],
    };

    if (!DIRECCION_FORMULARIO) {
      console.warn("[Formulario en MODO PRUEBA] No se envió nada: falta la DIRECCION_FORMULARIO al principio de app.js. Datos que se habrían enviado:", datos);
      mostrarExito(datos.nombre);
      return;
    }

    boton.setAttribute("aria-busy", "true");
    boton.querySelector(".boton-texto").firstChild.textContent = "Guardando tu lugar";
    const corte = new AbortController();
    const reloj = setTimeout(() => corte.abort(), 20000);
    try {
      // Formato simple (sin "preflight") para que Google Apps Script lo acepte desde cualquier sitio
      const respuesta = await fetch(DIRECCION_FORMULARIO, {
        method: "POST",
        body: new URLSearchParams(datos),
        signal: corte.signal,
      });
      const json = await respuesta.json().catch(() => null);
      if (!respuesta.ok || !json || json.ok !== true) throw new Error((json && json.error) || "respuesta " + respuesta.status);
      mostrarExito(datos.nombre);
    } catch (err) {
      console.error("No se pudo guardar la inscripción:", err);
      estado.textContent = navigator.onLine === false
        ? "Parece que no tenés conexión. Revisá tu internet y tocá «Guardar mi lugar» de nuevo: tus datos siguen acá."
        : "No pudimos guardar tu lugar. Probá de nuevo en un ratito: tus datos siguen acá.";
    } finally {
      clearTimeout(reloj);
      boton.removeAttribute("aria-busy");
      boton.querySelector(".boton-texto").firstChild.textContent = "Guardar mi lugar";
    }
  });

  function mostrarExito(nombre) {
    const primerNombre = (nombre || "").split(/\s+/)[0];
    exito.querySelector(".exito-nombre").textContent = primerNombre ? ", " + primerNombre : "";
    form.hidden = true;
    exito.hidden = false;
    exito.focus({ preventScroll: true });
    const arriba = caja.getBoundingClientRect().top;
    if (arriba < 0 || arriba > window.innerHeight * 0.6) {
      caja.scrollIntoView({ behavior: sinMovimiento.matches ? "auto" : "smooth", block: "center" });
    }
  }
})();
