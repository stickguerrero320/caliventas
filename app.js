const LIMITE_GLOBAL_BOLETAS = 2000;
const LIMITE_POR_CEDULA = 3;

const usuariosSistema = {
  Operario: "Caliventas"
};

const comprasPorCedula = {};
let totalBoletasVendidas = 0;

function validarLogin(usuario, contraseña) {
  if (!usuario || !contraseña) return false;
  return usuariosSistema[usuario] === contraseña;
}

function crearCuenta(usuario, contraseña) {
  const limpioUsuario = (usuario || "").trim();
  if (!limpioUsuario || !contraseña) {
    return { ok: false, mensaje: "Completa usuario y contraseña." };
  }
  if (usuariosSistema[limpioUsuario]) {
    return { ok: false, mensaje: "Ese usuario ya existe." };
  }
  usuariosSistema[limpioUsuario] = contraseña;
  return { ok: true, mensaje: `Cuenta creada para "${limpioUsuario}". Ya puedes iniciar sesión.` };
}

function recuperarContraseña(usuario, nuevaContraseña) {
  const limpioUsuario = (usuario || "").trim();
  if (!limpioUsuario || !nuevaContraseña) {
    return { ok: false, mensaje: "Completa el usuario y la nueva contraseña." };
  }
  if (!usuariosSistema[limpioUsuario]) {
    return { ok: false, mensaje: "No existe un usuario con ese nombre." };
  }
  usuariosSistema[limpioUsuario] = nuevaContraseña;
  return { ok: true, mensaje: `Contraseña actualizada para "${limpioUsuario}".` };
}

function puedeVenderBoletas(cantidadSolicitada, cedula = "") {
  const cant = Number(cantidadSolicitada);
  const ced = String(cedula || "").trim();
  const actualesCedula = ced ? (comprasPorCedula[ced] || 0) : 0;

  if (!Number.isInteger(cant) || cant < 1 || cant > LIMITE_POR_CEDULA) {
    return { ok: false, mensaje: `Solo puedes comprar entre 1 y ${LIMITE_POR_CEDULA} boletas por cédula.` };
  }
  if (actualesCedula + cant > LIMITE_POR_CEDULA) {
    return {
      ok: false,
      mensaje: `La cédula ${ced} ya tiene ${actualesCedula} boleta(s). Máximo ${LIMITE_POR_CEDULA} en total.`
    };
  }
  if (totalBoletasVendidas + cant > LIMITE_GLOBAL_BOLETAS) {
    const disponibles = LIMITE_GLOBAL_BOLETAS - totalBoletasVendidas;
    return {
      ok: false,
      mensaje: `Límite de ${LIMITE_GLOBAL_BOLETAS} boletas alcanzado. Solo quedan ${disponibles} disponibles.`
    };
  }
  return { ok: true, mensaje: "Cupo disponible." };
}

if (typeof document !== "undefined") {
  const loginView = document.getElementById("login-view");
  const appView = document.getElementById("app-view");
  const cupoGlobalEl = document.getElementById("cupo-global");
  const cupoCompraEl = document.getElementById("cupo-compra");

  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const recoverForm = document.getElementById("recover-form");

  const loginMensaje = document.getElementById("login-mensaje");
  const registerMensaje = document.getElementById("register-mensaje");
  const recoverMensaje = document.getElementById("recover-mensaje");

  function actualizarCupoVisual() {
    const disponibles = LIMITE_GLOBAL_BOLETAS - totalBoletasVendidas;
    cupoGlobalEl.textContent = `Disponibles: ${disponibles} / ${LIMITE_GLOBAL_BOLETAS} boletas`;
    cupoCompraEl.textContent = `Restantes: ${disponibles} boletas`;
  }

  function mostrarMensaje(el, texto, esOk) {
    el.textContent = texto;
    el.className = `mensaje ${esOk ? "ok" : "error"}`;
  }

  function cambiarPestaña(tabName) {
    if (tabName === "cerrar") {
      appView.classList.add("hidden");
      loginView.classList.remove("hidden");
      loginForm.reset();
      return;
    }

    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });

    document.getElementById("tab-eventos").classList.toggle("hidden", tabName !== "eventos");
    document.getElementById("tab-compra").classList.toggle("hidden", tabName !== "compra");
  }

  document.querySelectorAll(".auth-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.auth;
      document.querySelectorAll(".auth-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      loginForm.classList.toggle("hidden", mode !== "login");
      registerForm.classList.toggle("hidden", mode !== "register");
      recoverForm.classList.toggle("hidden", mode !== "recover");
    });
  });

  const conciertos = [
    {
      titulo: "Noche de Rock y Guitarras",
      genero: "Rock en Vivo",
      fecha: "15 de diciembre de 2026",
      img: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80"
    },
    {
      titulo: "Festival de Luces y Música",
      genero: "Concierto Masivo",
      fecha: "22 de diciembre de 2026",
      img: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=900&q=80"
    },
    {
      titulo: "Acústico Bajo las Estrellas",
      genero: "Live Session",
      fecha: "10 de enero de 2027",
      img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80"
    }
  ];

  let indiceActual = 0;
  let datosRegistrados = null;

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const usuario = document.getElementById("usuario").value.trim();
    const contraseña = document.getElementById("contraseña").value;

    if (validarLogin(usuario, contraseña)) {
      mostrarMensaje(loginMensaje, "", true);
      loginView.classList.add("hidden");
      appView.classList.remove("hidden");
      cargarEventos();
      renderizarCarrusel();
      actualizarCupoVisual();
      cambiarPestaña("eventos");
    } else {
      mostrarMensaje(loginMensaje, "Usuario o contraseña incorrectos.", false);
    }
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("reg-usuario").value;
    const p = document.getElementById("reg-password").value;
    const res = crearCuenta(u, p);
    mostrarMensaje(registerMensaje, res.mensaje, res.ok);
    if (res.ok) registerForm.reset();
  });

  recoverForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const u = document.getElementById("rec-usuario").value;
    const nueva = document.getElementById("rec-nueva-password").value;
    const res = recuperarContraseña(u, nueva);
    mostrarMensaje(recoverMensaje, res.mensaje, res.ok);
    if (res.ok) recoverForm.reset();
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => cambiarPestaña(btn.dataset.tab));
  });

  function renderizarCarrusel() {
    const item = conciertos[indiceActual];
    document.getElementById("carousel-img").src = item.img;
    document.getElementById("carousel-genero").textContent = item.genero;
    document.getElementById("carousel-titulo").textContent = item.titulo;
    document.getElementById("carousel-fecha").textContent = `Fecha: ${item.fecha}`;
  }

  document.getElementById("prev-btn").addEventListener("click", () => {
    indiceActual = (indiceActual - 1 + conciertos.length) % conciertos.length;
    renderizarCarrusel();
  });

  document.getElementById("next-btn").addEventListener("click", () => {
    indiceActual = (indiceActual + 1) % conciertos.length;
    renderizarCarrusel();
  });

  function cargarEventos() {
    const select = document.getElementById("evento");
    select.innerHTML = "";
    conciertos.forEach((c) => {
      const option = document.createElement("option");
      option.value = c.titulo;
      option.textContent = `${c.titulo} (${c.fecha})`;
      select.appendChild(option);
    });
  }

  const compraForm = document.getElementById("compra-form");
  const pagoBox = document.getElementById("pago-box");
  const confirmacionBox = document.getElementById("confirmacion-box");
  const compraMensaje = document.getElementById("compra-mensaje");

  compraForm.addEventListener("submit", (e) => {
    e.preventDefault();
    confirmacionBox.classList.add("hidden");

    const cedula = document.getElementById("cedula").value.trim();
    const cantidad = Number(document.getElementById("cantidad").value);
    const validacion = puedeVenderBoletas(cantidad, cedula);

    if (!validacion.ok) {
      pagoBox.classList.add("hidden");
      mostrarMensaje(compraMensaje, validacion.mensaje, false);
      return;
    }

    datosRegistrados = {
      nombre: document.getElementById("nombre").value.trim(),
      apellido: document.getElementById("apellido").value.trim(),
      cedula,
      evento: document.getElementById("evento").value,
      cantidad
    };

    pagoBox.classList.remove("hidden");
    mostrarMensaje(compraMensaje, "Datos registrados. Ahora elige un medio de pago.", true);
  });

  function finalizarCompraEnInterfaz(medioPago, notaConexion = "") {
    comprasPorCedula[datosRegistrados.cedula] =
      (comprasPorCedula[datosRegistrados.cedula] || 0) + datosRegistrados.cantidad;
    totalBoletasVendidas += datosRegistrados.cantidad;
    actualizarCupoVisual();

    const restantes = LIMITE_GLOBAL_BOLETAS - totalBoletasVendidas;
    document.getElementById("resumen-compra").textContent =
      `Cliente: ${datosRegistrados.nombre} ${datosRegistrados.apellido} (CC ${datosRegistrados.cedula}) | ` +
      `Evento: ${datosRegistrados.evento} | Boletas: ${datosRegistrados.cantidad} | ` +
      `Pago: ${medioPago} | Boletas restantes en Caliventas: ${restantes}.${notaConexion}`;

    compraForm.reset();
    pagoBox.classList.add("hidden");
    confirmacionBox.classList.remove("hidden");
    mostrarMensaje(compraMensaje, "", true);
    datosRegistrados = null;
  }

  document.getElementById("confirmar-compra-btn").addEventListener("click", async () => {
    if (!datosRegistrados) return;

    const validacion = puedeVenderBoletas(datosRegistrados.cantidad, datosRegistrados.cedula);
    if (!validacion.ok) {
      mostrarMensaje(compraMensaje, validacion.mensaje, false);
      return;
    }

    const medioPago = document.getElementById("medio-pago").value;
    const payload = { ...datosRegistrados, medioPago };

    try {
      const resp = await fetch("/api/compra", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await resp.json();
      if (!data.ok) {
        mostrarMensaje(compraMensaje, data.mensaje, false);
        return;
      }

      finalizarCompraEnInterfaz(medioPago);
    } catch (err) {
      // Si el servidor no está encendido, igual descuenta y muestra la confirmación en pantalla
      finalizarCompraEnInterfaz(medioPago, " (Registrado en modo local; inicia Node para envío al servidor).");
    }
  });

  document.getElementById("nueva-compra-btn").addEventListener("click", () => {
    confirmacionBox.classList.add("hidden");
    mostrarMensaje(compraMensaje, "", true);
  });

  document.getElementById("ir-eventos-btn").addEventListener("click", () => {
    confirmacionBox.classList.add("hidden");
    cambiarPestaña("eventos");
  });
}

if (typeof module !== "undefined") {
  module.exports = {
    validarLogin,
    crearCuenta,
    recuperarContraseña,
    puedeVenderBoletas
  };
}