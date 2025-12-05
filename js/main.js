// Detectar en q pag estoy
const pagina = window.location.pathname;

// Determinar la categoria x pag
let categoria = "";
if (pagina.includes("panaderia")) categoria = "panaderia";
if (pagina.includes("carnes")) categoria = "carnes";
if (pagina.includes("lacteos")) categoria = "lacteos";
if (pagina.includes("ferreteria")) categoria = "ferreteria";
if (pagina.includes("jugueteria")) categoria = "jugueteria";
if (pagina.includes("aseo")) categoria = "aseo";

// Filtrar productos por categoría
const productosCategoria = productos.filter(p => p.categoria === categoria);

// Seleccionar el contenedor de productos
const contenedor = document.getElementById("contenedor-productos");

// Mostrar productos con boton de agregar al carrito
if (contenedor && productosCategoria.length > 0) {
  productosCategoria.forEach(prod => {
    const card = document.createElement("section");
    card.classList.add("col-md-4", "mb-4");
    card.innerHTML = `
      <article class="card h-100">
        <img src="${prod.imagen}" class="card-img-top" alt="${prod.nombre}" style="object-fit: cover; height: 200px;">
        <article class="card-body">
          <h5 class="card-title">${prod.nombre}</h5>
          <p class="card-text">Precio: $${prod.precio.toLocaleString()} <br> Unidad: ${prod.unidad}</p>
          <button class="btn btn-primary agregar-carrito" data-nombre="${prod.nombre}">Agregar al carrito</button>
        </article>
      </article>
    `;
    contenedor.appendChild(card);
  });

  // Evento para agregar al carrito
  contenedor.addEventListener("click", function(e) {
    if (e.target.classList.contains("agregar-carrito")) {
      const nombreProducto = e.target.getAttribute("data-nombre");
      const producto = productos.find(p => p.nombre === nombreProducto);
      if (producto) {
        agregarAlCarrito(producto);
        mostrarMensaje("Producto agregado al carrito");
        renderizarCarrito();
      }
    }
  });
}

// Mostrar el carrito si existe el contenedor en la pag
const contenedorCarrito = document.getElementById("contenedor-carrito");
if (contenedorCarrito) {
  renderizarCarrito();
}

// Función para renderizar el carrito
function renderizarCarrito() {
  const items = obtenerCarrito();
  const contenedorCarrito = document.getElementById("contenedor-carrito");
  if (!contenedorCarrito) return;

  contenedorCarrito.innerHTML = "";

  if (items.length === 0) {
    contenedorCarrito.innerHTML = "<p>El carrito está vacío.</p>";
    return;
  }

  let tabla = `
    <table class="table table-striped">
      <thead>
        <tr>
          <th>Producto</th>
          <th>Unidad</th>
          <th>Precio</th>
          <th>Cantidad</th>
          <th>Subtotal</th>
          <th>Eliminar</th>
          <th></th>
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
        <td>
          <input type="number" min="1" value="${item.cantidadCarrito}" 
            class="form-control cantidad-input" data-nombre="${item.nombre}" style="width:70px;">
        </td>
        <td>$${(item.precio * item.cantidadCarrito).toLocaleString()}</td>
        <td>
          <button class="btn btn-danger btn-sm eliminar-carrito" data-nombre="${item.nombre}">X</button>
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
  `;

  contenedorCarrito.innerHTML = tabla;

  // Botón facturar
  if (!document.getElementById("btn-facturar")) {
    const btnFacturar = document.createElement("button");
    btnFacturar.id = "btn-facturar";
    btnFacturar.className = "btn btn-success w-100";
    btnFacturar.textContent = "Facturar";
    contenedorCarrito.appendChild(btnFacturar);
  }
}

// Evento para eliminar y editar cantidad en el carrito
if (contenedorCarrito) {
  contenedorCarrito.addEventListener("click", function(e) {
    if (e.target.classList.contains("eliminar-carrito")) {
      const nombreProducto = e.target.getAttribute("data-nombre");
      eliminarDelCarrito(nombreProducto);
      renderizarCarrito();
      mostrarMensaje("Producto eliminado del carrito");
    }
  });

  contenedorCarrito.addEventListener("change", function(e) {
    if (e.target.classList.contains("cantidad-input")) {
      const nombreProducto = e.target.getAttribute("data-nombre");
      const nuevaCantidad = parseInt(e.target.value);
      if (nuevaCantidad > 0) {
        actualizarCantidad(nombreProducto, nuevaCantidad);
        renderizarCarrito();
        mostrarMensaje("Cantidad actualizada");
      }
    }
  });
}

//Barra nav lupa
document.addEventListener("DOMContentLoaded", () => {
  const searchBtn = document.querySelector(".search-btn");
  const searchInput = document.querySelector(".search-input");

  searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    searchInput.classList.toggle("expanded");
    if (searchInput.classList.contains("expanded")) {
      searchInput.focus();
    }
  });

  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const query = searchInput.value.toLowerCase().trim();
      if (!query) return;
      window.location.href = `barranav.html?nombre=${encodeURIComponent(query)}`;
    }
  });
});

//lupa y carrusel
document.addEventListener("DOMContentLoaded", () => {
  if (window.location.pathname.includes("barranav.html")) {
    const params = new URLSearchParams(window.location.search);

    // Soporte para ?nombre= lupa y ?producto= carrusel
    const query = params.get("nombre") || params.get("producto");
    const contenedor = document.getElementById("resultado-busqueda");

    if (query && contenedor) {
      const resultado = productos.filter(p =>
        p.nombre.toLowerCase().includes(query.toLowerCase())
      );

      if (resultado.length > 0) {
        resultado.forEach(producto => {
          contenedor.innerHTML += `
            <div class="d-flex flex-column align-items-center">
              <div class="card text-center shadow-lg mb-2" style="width: 100%;">
                <img src="${producto.imagen}" style="height: 200px;"  class="card-img-top" alt="${producto.nombre}">
                <div class="card-body">
                  <h5 class="card-title">${producto.nombre}</h5>
                  <p class="card-text">${producto.unidad} - $${producto.precio.toLocaleString()}</p>
                  <button class="btn btn-primary agregar-carrito" data-nombre="${producto.nombre}">
                    Agregar al carrito
                  </button>
                </div>
              </div>
              <a href="${producto.categoria}.html" class="btn btn-outline-secondary w-100 mb-3">
                Ir a la categoría
              </a>
            </div>
          `;
        });
      } else {
        contenedor.innerHTML = "<p>No se encontró el producto</p>";
      }

      contenedor.addEventListener("click", function(e) {
        const btn = e.target.closest(".agregar-carrito");
        if (!btn) return;
        const nombreProd = btn.getAttribute("data-nombre");
        const producto = productos.find(p => p.nombre === nombreProd);
        if (!producto) {
          alert("Error: producto no encontrado");
          return;
        }
        agregarAlCarrito(producto);
        mostrarMensaje("Producto agregado al carrito");
        renderizarCarrito();
      });
    }
  }
});

// Carrito lateral
document.addEventListener("DOMContentLoaded", () => {
  const toggleCarrito = document.getElementById("toggleCarrito");
  const colCategorias = document.getElementById("col-categorias");
  const colCarrito = document.getElementById("col-carrito");

  if (toggleCarrito && colCategorias && colCarrito) {
    toggleCarrito.addEventListener("click", (e) => {
      e.preventDefault();
      const visible = !colCarrito.classList.contains("d-none");

      if (visible) {
        colCarrito.classList.add("d-none");
        colCategorias.classList.remove("col-md-8");
        colCategorias.classList.add("col-md-12");
      } else {
        colCarrito.classList.remove("d-none");
        colCategorias.classList.remove("col-md-12");
        colCategorias.classList.add("col-md-8");
        renderizarCarrito();
      }
    });
  }
});

// Facturar
document.addEventListener("click", function(e) {
  if (e.target.id === "btn-facturar") {
    if (obtenerCarrito().length === 0) {
      mostrarMensaje("El carrito está vacío");
      return;
    }
    localStorage.setItem("factura", JSON.stringify(obtenerCarrito()));
    window.location.href = "pago.html";
  }
});

// Función para mostrar mensajes breves
function mostrarMensaje(msg) {
  let alerta = document.createElement("div");
  alerta.className = "alert alert-success position-fixed top-0 end-0 m-3";
  alerta.textContent = msg;
  document.body.appendChild(alerta);
  setTimeout(() => alerta.remove(), 1200);
}

//Carrusel
  document.addEventListener('DOMContentLoaded', () => {
    const destacados = [];
    const categorias = [...new Set(productos.map(p => p.categoria))];

    categorias.forEach(cat => {
      const prod = productos.find(p => p.categoria === cat);
      if (prod) destacados.push(prod);
    });

    const $carousel = document.getElementById('carousel-dinamico');

    destacados.forEach((prod, index) => {
      const item = document.createElement('div');
      item.classList.add('carousel-item');
      if (index === 0) item.classList.add('active');

      item.innerHTML = `
        <img src="${prod.imagen}" class="d-block w-100" alt="${prod.nombre}">
        <div class="carousel-caption d-none d-md-block">
          <h5>${prod.nombre}</h5>
          <p>${prod.categoria}  $${prod.precio} ${prod.unidad}</p>
          <button class="btn btn-dark ir-producto" data-id="${prod.nombre}">
            Ver producto
          </button>
        </div>
      `;

      $carousel.appendChild(item);
    });

    //click
    $carousel.addEventListener('click', (e) => {
      if (e.target.classList.contains('ir-producto')) {
        const nombre = e.target.getAttribute('data-id');
        window.location.href = `barranav.html?producto=${encodeURIComponent(nombre)}`;
      }
    });
  });