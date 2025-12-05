// Inicializar carrito desde localStorage o vacío
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];


// Agregar producto al carrito usando 'nombre' como identificador
function agregarAlCarrito(producto) {
  // Convertir existencia a número (por si viene como "6 unidades", "1 unidad", etc)
  let existencia = producto.stock || 99;


  const existe = carrito.find(item => item.nombre === producto.nombre);
  let cantidadActual = existe ? existe.cantidadCarrito : 0;


  if (cantidadActual + 1 > existencia) {
    mostrarMensaje(`No puedes agregar más de ${existencia} en existencia`);
    return;
  }


  if (existe) {
    existe.cantidadCarrito = cantidadActual + 1;
  } else {
    carrito.push({ ...producto, cantidadCarrito: 1 });
  }
  guardarCarrito();
  mostrarMensaje("Producto agregado al carrito");
}


// Eliminar producto del carrito
function eliminarDelCarrito(nombreProducto) {
  carrito = carrito.filter(item => item.nombre !== nombreProducto);
  guardarCarrito();
  mostrarMensaje("Producto eliminado del carrito");
}


// Actualizar cantidad de un producto
function actualizarCantidad(nombreProducto, cantidad) {
  const producto = carrito.find(item => item.nombre === nombreProducto);
  if (producto) {
    let existencia = producto.stock || 99;


    if (cantidad <= 0) {
      mostrarMensaje("La cantidad debe ser mayor a cero");
      return;
    }
    if (cantidad > existencia) {
      mostrarMensaje(`Solo hay ${existencia} en existencia`);
      return;
    }
    producto.cantidadCarrito = cantidad;
    guardarCarrito();
    mostrarMensaje("Cantidad actualizada");
  }
}


// Obtener el total del carrito
function obtenerTotal() {
  return carrito.reduce((total, item) => total + item.precio * item.cantidadCarrito, 0);
}


// Guardar carrito en localStorage
function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
}


// Obtener productos del carrito
function obtenerCarrito() {
  return carrito;
}


// Renderizar el carrito en un contenedor dado por su id
function renderizarCarritoEn(contId) {
  const contenedor = document.getElementById(contId);
  if (!contenedor) return;
  const items = obtenerCarrito();
  contenedor.innerHTML = "";
  if (items.length === 0) {
    contenedor.innerHTML = "<p>El carrito está vacío.</p>";
    return;
  }
  let tabla = `
    <table class="table">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Unidad</th>
          <th>Precio</th>
          <th>Cantidad</th>
          <th>Subtotal</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
  `;
  items.forEach(item => {
  let existencia = item.stock || 99;
  tabla += `
    <tr>
      <td>${item.nombre}</td>
      <td>${item.unidad}</td>
      <td>$${item.precio.toLocaleString()}</td>
      <td>
        <input type="number" min="1" max="${existencia}" value="${item.cantidadCarrito}"
               class="form-control cantidad-input" data-nombre="${item.nombre}" style="width:70px;">
      </td>
      <td>$${(item.precio * item.cantidadCarrito).toLocaleString()}</td>
      <td>
        <button class="btn btn-danger btn-sm eliminar-carrito" data-nombre="${item.nombre}">Eliminar</button>
      </td>
    </tr>
  `;
});


tabla += `
    </tbody>
  </table>
  <div class="text-end mb-3">
    <strong>Total: $${obtenerTotal().toLocaleString()}</strong>
  </div>
  <div class="text-end">
    <a href="pago.html" class="btn btn-success">Facturar</a>
  </div>
`;
contenedor.innerHTML = tabla;
}


// Mostrar mensajes en pantalla
function mostrarMensaje(msg) {
  let alerta = document.createElement("div");
  alerta.className = "alert alert-warning position-fixed top-0 end-0 m-3";
  alerta.textContent = msg;
  document.body.appendChild(alerta);
  setTimeout(() => alerta.remove(), 1200);
}


// Renderiza el carrito al cargar la página
document.addEventListener("DOMContentLoaded", function() {
  renderizarCarritoEn("contenedor-carrito");


  // Eventos para eliminar y editar cantidad
  const contenedor = document.getElementById("contenedor-carrito");
  contenedor.addEventListener("click", function(e) {
    if (e.target.classList.contains("eliminar-carrito")) {
      const nombre = e.target.getAttribute("data-nombre");
      eliminarDelCarrito(nombre);
      renderizarCarritoEn("contenedor-carrito");
    }
  });
  contenedor.addEventListener("change", function(e) {
    if (e.target.classList.contains("cantidad-input")) {
      const nombre = e.target.getAttribute("data-nombre");
      const cantidad = parseInt(e.target.value);
      actualizarCantidad(nombre, cantidad);
      renderizarCarritoEn("contenedor-carrito");
    }
  });
});
 // Mostrar resumen de compra
    function mostrarResumen() {
      const items = obtenerCarrito();
      if (items.length === 0) {
        document.getElementById("resumen-compra").innerHTML = "<p>No hay productos en el carrito.</p>";
        document.getElementById("form-pago").style.display = "none";
        return;
      }
      let subtotal = obtenerTotal();
      let iva = Math.round(subtotal * 0.19);
      let total = subtotal + iva;
      let tabla = `
        <table class="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Unidad</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
      `;
      items.forEach(item => {
        tabla += `
          <tr>
            <td>${item.nombre}</td>
            <td>${item.unidad}</td>
             <td>$${item.precio.toLocaleString()}</td>
            <td>${item.cantidadCarrito}</td>
            <td>$${(item.precio * item.cantidadCarrito).toLocaleString()}</td>
            </tr>
        `;
      });
      tabla += `
          </tbody>
        </table>
        <div class="text-end">
          <p>Subtotal: $${subtotal.toLocaleString()}</p>
          <p>IVA (19%): $${iva.toLocaleString()}</p>
          <h4>Total: $${total.toLocaleString()}</h4>
        </div>
      `;
      document.getElementById("resumen-compra").innerHTML = tabla;
    }


    // Mostrar campos según forma de pago
    function mostrarCamposPago() {
      const forma = document.getElementById("forma-pago").value;
      const campos = document.getElementById("campos-pago");
      let html = "";
      if (forma === "tarjeta") {
        html = `
          <div class="mb-3">
            <label for="num-tarjeta" class="form-label">Número de tarjeta:</label>
            <input type="text" class="form-control w-75" id="num-tarjeta" maxlength="16" required>
          </div>
          <div class="mb-3">
            <label for="nombre-titular" class="form-label">Nombre del titular:</label>
            <input type="text" class="form-control w-75" id="nombre-titular" required>
          </div>
          <div class="mb-3">
            <label for="fecha-venc" class="form-label">Fecha de vencimiento:</label>
            <input type="month" class="form-control w-50" id="fecha-venc" required>
          </div>
          <div class="mb-3">
            <label for="cvv" class="form-label">CVV:</label>
            <input type="text" class="form-control w-25" id="cvv" maxlength="4" required>
          </div>
        `;
      } else if (forma === "transferencia") {
        html = `
          <div class="mb-3">
            <label for="banco" class="form-label">Banco:</label>
            <input type="text" class="form-control w-75" id="banco" required>
          </div>
          <div class="mb-3">
            <label for="num-cuenta" class="form-label">Número de cuenta:</label>
            <input type="text" class="form-control w-75" id="num-cuenta" required>
          </div>
          <div class="mb-3">
            <label for="titular-cuenta" class="form-label">Titular de la cuenta:</label>
            <input type="text" class="form-control w-75" id="titular-cuenta" required>
          </div>
        `;
      } else if (forma === "efectivo") {
        html = `
          <div class="mb-3">
            <label class="form-label">El pago se realizará al momento de la entrega.</label>
          </div>
        `;
      } else if (forma === "ON-LINE") {
        html = `
          <div class="mb-3">
        <label for="plataforma" class="form-label">Selecciona la plataforma de pago:</label>
        <select class="form-select w-75" id="plataforma" required>
          <option value="">-- Selecciona --</option>
          <option value="paypal">PayPal</option>
          <option value="wompi">Wompi</option>
          <option value="pse">PSE</option>
        </select>
      </div>
      <div class="mb-3">
        <label for="correo-online" class="form-label">Correo asociado a la plataforma:</label>
        <input type="email" class="form-control w-75" id="correo-online" placeholder="ejemplo@correo.com" required>
      </div>
        `;
      } 
      
      campos.innerHTML = html;
    }


    // Validar y finalizar pago
    document.getElementById("form-pago").addEventListener("submit", function(e) {
      e.preventDefault();
      const forma = document.getElementById("forma-pago").value;
      const direccion = document.getElementById("direccion").value.trim();
      if (!direccion) {
        document.getElementById("mensaje-pago").innerHTML = `<div class="alert alert-danger">Por favor ingresa la dirección de entrega.</div>`;
        return;
      }
      // Validaciones específicas
      if (forma === "tarjeta") {
        const numTarjeta = document.getElementById("num-tarjeta").value.trim();
        const nombreTitular = document.getElementById("nombre-titular").value.trim();
        const fechaVenc = document.getElementById("fecha-venc").value.trim();
        const cvv = document.getElementById("cvv").value.trim();
        if (!numTarjeta || !nombreTitular || !fechaVenc || !cvv) {
          document.getElementById("mensaje-pago").innerHTML = `<div class="alert alert-danger">Completa todos los datos de la tarjeta.</div>`;
          return;
        }
      }
      if (forma === "transferencia") {
        const banco = document.getElementById("banco").value.trim();
        const numCuenta = document.getElementById("num-cuenta").value.trim();
        const titularCuenta = document.getElementById("titular-cuenta").value.trim();
        if (!banco || !numCuenta || !titularCuenta) {
          document.getElementById("mensaje-pago").innerHTML = `<div class="alert alert-danger">Completa todos los datos de la transferencia.</div>`;
          return;
        }
      }
      document.getElementById("mensaje-pago").innerHTML = `<div class="alert alert-success">¡Compra finalizada con pago por <strong>${forma}</strong>!<br>Dirección: ${direccion}</div>`;
      // Limpiar carrito si lo deseas:
      carrito = [];
      guardarCarrito();
    });


    document.getElementById("forma-pago").addEventListener("change", mostrarCamposPago);


    document.addEventListener("DOMContentLoaded", function() {
      mostrarResumen();
      mostrarCamposPago();
    });
// Ejemplo de uso:
// agregarAlCarrito(productos[0]);
// actualizarCantidad("polvorosas", 3);
// eliminarDelCarrito("polvorosas");
// console.log(obtenerTotal());