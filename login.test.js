const assert = require("assert");
const {
  validarLogin,
  crearCuenta,
  recuperarContraseña,
  puedeVenderBoletas
} = require("../public/app.js");

assert.strictEqual(validarLogin("Operario", "Caliventas"), true);
assert.strictEqual(validarLogin("Operario", "mal"), false);

assert.strictEqual(crearCuenta("Taquillero1", "Clave123").ok, true);
assert.strictEqual(validarLogin("Taquillero1", "Clave123"), true);

assert.strictEqual(recuperarContraseña("Operario", "NuevaClave").ok, true);
assert.strictEqual(validarLogin("Operario", "NuevaClave"), true);

assert.strictEqual(puedeVenderBoletas(3, "12345").ok, true);
assert.strictEqual(puedeVenderBoletas(4, "12345").ok, false);
assert.strictEqual(puedeVenderBoletas(2001, "12345").ok, false);

console.log("Pruebas automáticas de Caliventas aprobadas correctamente.");