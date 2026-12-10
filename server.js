const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const LIMITE_GLOBAL_BOLETAS = 2000;
const LIMITE_POR_CEDULA = 3;

const comprasPorCedula = {};
let totalBoletasVendidas = 0;

const tiposMime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8"
};

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/compra") {
    let cuerpo = "";
    req.on("data", (chunk) => (cuerpo += chunk));
    req.on("end", () => {
      try {
        const { nombre, apellido, cedula, evento, cantidad, medioPago } = JSON.parse(cuerpo);
        const cant = Number(cantidad);
        const ced = String(cedula || "").trim();
        const actuales = comprasPorCedula[ced] || 0;

        if (!Number.isInteger(cant) || cant < 1 || cant > LIMITE_POR_CEDULA) {
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          return res.end(JSON.stringify({
            ok: false,
            mensaje: `Solo puedes comprar entre 1 y ${LIMITE_POR_CEDULA} boletas por cédula.`
          }));
        }

        if (actuales + cant > LIMITE_POR_CEDULA) {
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          return res.end(JSON.stringify({
            ok: false,
            mensaje: `Límite superado: la cédula ${ced} ya tiene ${actuales} boleta(s). Máximo ${LIMITE_POR_CEDULA}.`
          }));
        }

        if (totalBoletasVendidas + cant > LIMITE_GLOBAL_BOLETAS) {
          const disponibles = LIMITE_GLOBAL_BOLETAS - totalBoletasVendidas;
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          return res.end(JSON.stringify({
            ok: false,
            mensaje: `Límite de ${LIMITE_GLOBAL_BOLETAS} boletas alcanzado. Solo quedan ${disponibles} disponibles.`
          }));
        }

        comprasPorCedula[ced] = actuales + cant;
        totalBoletasVendidas += cant;

        console.log("Compra enviada al área de Caliventas:", {
          nombre,
          apellido,
          cedula: ced,
          evento,
          cantidad: cant,
          medioPago,
          restantes: LIMITE_GLOBAL_BOLETAS - totalBoletasVendidas
        });

        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({
          ok: true,
          mensaje: "Compra registrada y enviada al área correspondiente.",
          restantes: LIMITE_GLOBAL_BOLETAS - totalBoletasVendidas
        }));
      } catch (err) {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, mensaje: "Datos inválidos." }));
      }
    });
    return;
  }

  const urlLimpia = (req.url || "/").split("?")[0];
  const rutaArchivo = urlLimpia === "/" ? "/index.html" : urlLimpia;
  const rutaCompleta = path.join(__dirname, "public", rutaArchivo);
  const ext = path.extname(rutaCompleta);

  fs.readFile(rutaCompleta, (err, contenido) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Archivo no encontrado");
    }
    res.writeHead(200, { "Content-Type": tiposMime[ext] || "text/plain; charset=utf-8" });
    res.end(contenido);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor Caliventas corriendo en http://localhost:${PORT}`);
});