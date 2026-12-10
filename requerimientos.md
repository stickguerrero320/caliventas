# Requerimientos - Caliventas (Venta de Boletas para Conciertos)

## Requerimientos Funcionales (RF)
- RF1: Permitir inicio de sesión con usuario `Operario` y contraseña `Caliventas`, además de crear cuenta y recuperar contraseña.
- RF2: Mostrar una segunda pantalla con 3 pestañas: Eventos, Compra y Cerrar sesión.
- RF3: En Eventos, mostrar un carrusel con al menos 3 conciertos próximos.
- RF4: En Compra, registrar nombre, apellido, cédula, evento y cantidad (máximo 3 boletas por cédula).
- RF5: Al registrar los datos básicos, habilitar la elección de medio de pago (tarjeta débito, tarjeta crédito o punto de venta físico) y enviar la información al área correspondiente.
- RF6: Al pulsar Cerrar sesión, volver a la pantalla de login.

## Requerimientos No Funcionales (RNF)
- RNF1: La interfaz debe ser clara, atractiva y fácil de usar en navegador web.
- RNF2: El código debe estar separado por capas (HTML, CSS, JS, Node y Test).

## Requerimientos de Dominio (RD)
- RD1: Por regla del negocio, cada cédula solo puede comprar hasta 3 boletas.
- RD2: El sistema maneja un límite global de 2000 boletas y descuenta cada compra del cupo disponible.
- RD3: Los pagos válidos son tarjeta débito, tarjeta crédito o punto de venta físico, y la compra pasa a gestión del área encargada.

## Requerimientos de Interfaz (RI)
- RI1: Pantalla inicial con pestañas para iniciar sesión, crear cuenta y recuperar contraseña, sin pistas escritas dentro de los campos.
- RI2: Vista principal con barra superior de 3 pestañas, carrusel de imágenes en Eventos, formulario de compra con confirmación y contador de boletas restantes.