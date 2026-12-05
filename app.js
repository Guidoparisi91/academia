/* Marini × Guido — Academia de Programación
 *
 * DIRECCIÓN DEL FORMULARIO
 * Pegá acá, entre las comillas, la dirección que te da Google Apps Script al publicarlo
 * (termina en /exec). Mientras esté vacía, el formulario anda en MODO PRUEBA:
 * valida y muestra el mensaje de éxito, pero no manda nada (lo avisa en la consola).
 * Los pasos están en LEEME.md.
 */
const DIRECCION_FORMULARIO = "";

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
    const ejemplos = [
      {
        pedido: "Haceme una página para mi pastelería de barrio, con colores pastel y un botón para pedir por WhatsApp.",
        nombre: "Dulce Barrio", titulo: "Tortas caseras para tu cumple", boton: "Pedí por WhatsApp", acento: "#ff8fb1", fondo: "#fff7f2",
      },
      {
        pedido: "Quiero una página para mi taller de bicis que muestre los servicios y cómo llegar.",
        nombre: "Rueda Libre", titulo: "Tu bici arreglada en el día", boton: "Escribinos", acento: "#3ccf8e", fondo: "#f3fbf6",
      },
      {
        pedido: "Armame un portfolio para mostrar mis fotos de eventos y que me pidan presupuesto.",
        nombre: "Luz de Sur", titulo: "Fotos de eventos y retratos", boton: "Pedí tu presupuesto", acento: "#7aa7ff", fondo: "#f4f7ff",
      },
    ];

    const pasos = maquina.querySelectorAll("[data-paso]");
    const capas = {
      pedido: maquina.querySelector(".capa-pedido"),
      codigo: maquina.querySelector(".capa-codigo"),
      pagina: maquina.querySelector(".capa-pagina"),
    };
    const textoPedido = maquina.querySelector(".pedido-texto");
    const textoCodigo = maquina.querySelector(".codigo-texto");
    const mini = maquina.querySelector(".mini");
    let indice = 0;
    let turno = 0; // para cortar una vuelta vieja

    const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

    function mostrar(fase) {
      pasos.forEach((p) => p.toggleAttribute("data-activo", p.dataset.paso === fase));
      Object.entries(capas).forEach(([n, c]) => c.toggleAttribute("data-activo", n === fase));
    }

    function armarMini(e) {
      mini.style.setProperty("--acento", e.acento);
      mini.style.background = e.fondo;
      mini.querySelector(".mini-logo").textContent = e.nombre;
      mini.querySelector(".mini-titulo").textContent = e.titulo;
      mini.querySelector(".mini-boton").textContent = e.boton;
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
        '  .portada { <span class="a">background</span>: <span class="s">' + e.acento + "</span>; }",
        '<span class="k">' + esc("</style>") + "</span>",
      ];
    }

    async function vuelta(miTurno) {
      while (miTurno === turno) {
        const e = ejemplos[indice];
        // 1. el pedido se escribe
        mini.removeAttribute("data-armada");
        textoPedido.textContent = "";
        mostrar("pedido");
        await esperar(600); // que termine de irse la página anterior antes de cambiarla
        if (miTurno !== turno) return;
        textoCodigo.innerHTML = "";
        armarMini(e);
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
        // 3. aparece la página
        if (miTurno !== turno) return;
        mostrar("pagina");
        await esperar(80);
        mini.setAttribute("data-armada", "");
        await esperar(3600);
        indice = (indice + 1) % ejemplos.length;
      }
    }

    function quieta() {
      turno++;
      armarMini(ejemplos[0]);
      mini.setAttribute("data-armada", "");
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
      if (!v) return "";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Ese mail parece incompleto. Revisalo o dejalo vacío.";
    },
    curso: () => form.querySelector('input[name="curso"]:checked') ? "" : "Elegí una opción (si no sabés, poné «Los dos»).",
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
