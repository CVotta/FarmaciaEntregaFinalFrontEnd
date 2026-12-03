const API_URL = "http://localhost:8080/api";
const ESTADOS_PEDIDO = [
  "pendiente",
  "confirmado",
  "enviado",
  "entregado",
  "cancelado",
];

let productos = [];
let carrito = [];
let pedidos = [];

// Recursos visuales locales según el nombre del producto (respaldo si imagenUrl no viene o es relativa)
const recursosVisuales = {
  "Actron 600mg": {
    video: "Img/ActronVideo.mp4",
    imagen: "Img/Tafirol.jpg",
    descripcion: "Ibuprofeno 600mg - Antiinflamatorio - 30 cápsulas",
    categoria: "Analgésico",
  },
  "Ibuprofeno 600mg": {
    video: "Img/ActronVideo.mp4",
    imagen: "Img/Tafirol.jpg",
    descripcion: "Ibuprofeno 600mg - Antiinflamatorio - 30 cápsulas",
    categoria: "Analgésico",
  },
  "Tafirol 500mg": {
    imagen: "Img/Tafirol.jpg",
    descripcion: "Paracetamol 500mg - Analgésico y antipirético - 20 tabletas",
    categoria: "Analgésico",
  },
  "Redoxon 1000mg": {
    imagen: "Img/Redoxon.jpg",
    descripcion: "Vitamina C 1000mg - Suplemento vitamínico - 60 tabletas",
    categoria: "Vitaminas",
  },
  "Bisolvon Jarabe": {
    imagen: "Img/Bisolvon.jpg",
    descripcion: "Jarabe para la tos - Expectorante - 120ml",
    categoria: "Respiratorio",
  },
  "Bialcohol Gel": {
    imagen: "Img/Bialcohol.jpg",
    descripcion: "Alcohol en Gel - Sanitizante de manos - 250ml",
    categoria: "Higiene y Prevención",
  },
  "Termómetro Digital": {
    imagen: "Img/Termometro.jpg",
    descripcion: "Termómetro clínico digital de lectura rápida",
    categoria: "Instrumental",
  },
  Rango: {
    imagen: "Img/Rango.jpg",
    descripcion: "Vendas elásticas - Pack de 3 unidades - 10cm x 4.5m",
    categoria: "Primeros Auxilios",
  },
  "Betafar Solución Salina": {
    imagen: "Img/Betafar.jpg",
    descripcion: "Solución fisiológica estéril - 500ml",
    categoria: "Primeros Auxilios",
  },
  Hepatalgina: {
    imagen: "Img/Hepatalgina.jpg",
    descripcion: "Antiácido y digestivo - Alivio de acidez - 40 tabletas",
    categoria: "Digestivo",
  },
  Adermicina: {
    imagen: "Img/Adermicina.jpg",
    descripcion: "Crema antiséptica y cicatrizante - 30g",
    categoria: "Dermatología",
  },
  "Nasalmer Spray": {
    imagen: "Img/Nasalmer.jpg",
    descripcion: "Solución nasal descongestiva - 15ml",
    categoria: "Respiratorio",
  },
  "Supradyn Energía": {
    imagen: "Img/Supradyn.jpg",
    descripcion: "Complejo multivitamínico y minerales - 30 comprimidos",
    categoria: "Vitaminas",
  },
  "Dolex Forte": {
    imagen: "Img/Dolex.jpg",
    descripcion: "Analgésico de acción rápida - 20 tabletas",
    categoria: "Analgésico",
  },
  "Curitas Antibacterial": {
    imagen: "Img/Curitas.jpg",
    descripcion: "Apósitos adhesivos antibacteriales - Pack de 20 unidades",
    categoria: "Primeros Auxilios",
  },
  "Vick Vaporub": {
    imagen: "Img/VickVaporub.jpg",
    descripcion: "Ungüento tópico para alivio de congestión - 50g",
    categoria: "Respiratorio",
  },
};

// Notificaciones visuales (toast)
function mostrarToast(mensaje, tipo = "info") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;
  toast.textContent = mensaje;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("toast-salida");
    setTimeout(() => toast.remove(), 250);
  }, 3600);
}

// Navegación entre las 3 vistas y acciones de menú
function cambiarVista(vista) {
  document
    .querySelectorAll(".vista")
    .forEach((sec) => sec.classList.remove("active"));
  document
    .querySelectorAll(".nav-tab")
    .forEach((btn) => btn.classList.remove("active"));

  const targetSec = document.getElementById(`vista-${vista}`);
  const targetBtn = document.querySelector(`.nav-tab[data-vista="${vista}"]`);

  if (targetSec) targetSec.classList.add("active");
  if (targetBtn) targetBtn.classList.add("active");

  if (vista === "catalogo") {
    cargarProductos();
  } else if (vista === "gestion") {
    cargarProductos();
  } else if (vista === "historial") {
    cargarPedidos();
  }
}

function irAlCarrito() {
  cambiarVista("catalogo");
  const carritoEl = document.querySelector(".carrito-section");
  if (carritoEl) {
    carritoEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function salirSesion() {
  carrito = [];
  actualizarCarrito();

  const buscador = document.getElementById("buscadorProducto");
  const catFiltro = document.getElementById("filtroCategoria");
  const cliFiltro = document.getElementById("filtroCliente");

  if (buscador) buscador.value = "";
  if (catFiltro) catFiltro.value = "ALL";
  if (cliFiltro) cliFiltro.value = "";

  resetearFormularioProducto();
  cambiarVista("catalogo");
  renderizarProductos();
  mostrarToast(
    "Sesión reiniciada: carrito limpiado y filtros restablecidos",
    "info",
  );
}

function resolverImagenProducto(producto) {
  const extra = recursosVisuales[producto.nombre] || {};
  if (producto.imagenUrl && producto.imagenUrl.trim() !== "") {
    return producto.imagenUrl.trim();
  }
  return extra.imagen || "Img/Tafirol.jpg";
}

// 1. GET /api/productos
async function cargarProductos() {
  const grid = document.getElementById("productosGrid");
  try {
    const respuesta = await fetch(`${API_URL}/productos`);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }
    const datos = await respuesta.json();

    productos = datos.map((p) => {
      const extra = recursosVisuales[p.nombre] || {};
      const categoriaFinal =
        p.categoria && p.categoria.trim() !== ""
          ? p.categoria.trim()
          : extra.categoria || "General";
      const descripcionFinal =
        p.descripcion && p.descripcion.trim() !== ""
          ? p.descripcion.trim()
          : extra.descripcion || `Categoría: ${categoriaFinal}`;

      return {
        ...p,
        categoria: categoriaFinal,
        descripcion: descripcionFinal,
        imagenUrl: resolverImagenProducto(p),
        video: extra.video || null,
      };
    });

    poblarCategorias();
    sincronizarSelectCategoriasForm();
    renderizarProductos();
    renderizarTablaGestion();
  } catch (error) {
    console.error("Error al cargar productos:", error);
    if (grid) {
      grid.innerHTML = `
                <div class="error-box" style="grid-column: 1 / -1;">
                    No se pudo conectar con el servidor en <strong>${API_URL}</strong>.
                    Verificá que Spring Boot esté corriendo en el puerto 8080.
                </div>
            `;
    }
  }
}

function poblarCategorias() {
  const select = document.getElementById("filtroCategoria");
  if (!select) return;

  const valorActual = select.value;
  const categorias = [
    ...new Set(productos.map((p) => p.categoria).filter(Boolean)),
  ].sort();

  select.innerHTML = '<option value="ALL">Todas las categorías</option>';
  categorias.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });

  if ([...select.options].some((o) => o.value === valorActual)) {
    select.value = valorActual;
  }
}

function toggleNuevaCategoria() {
  const selectCat = document.getElementById("prodCategoria");
  const inputNueva = document.getElementById("prodCategoriaNueva");
  if (!selectCat || !inputNueva) return;

  const esNueva = selectCat.value === "__NUEVA__";
  inputNueva.classList.toggle("hidden", !esNueva);
  inputNueva.required = esNueva;
  if (esNueva) {
    inputNueva.focus();
  } else {
    inputNueva.value = "";
  }
}

function sincronizarSelectCategoriasForm() {
  const selectForm = document.getElementById("prodCategoria");
  if (!selectForm) return;

  const valorPrevio = selectForm.value;
  const baseCategorias = [
    "Analgésico",
    "Respiratorio",
    "Primeros Auxilios",
    "Vitaminas",
    "Dermatología",
    "Digestivo",
    "Higiene y Prevención",
    "Instrumental",
  ];

  const todas = [
    ...new Set([
      ...baseCategorias,
      ...productos.map((p) => p.categoria).filter(Boolean),
    ]),
  ];

  selectForm.innerHTML =
    '<option value="">Seleccioná una categoría...</option>' +
    todas
      .map((c) => `<option value="${escapeAttr(c)}">${escapeHtml(c)}</option>`)
      .join("") +
    '<option value="__NUEVA__">+ Nueva categoría...</option>';

  if (valorPrevio && [...selectForm.options].some((o) => o.value === valorPrevio)) {
    selectForm.value = valorPrevio;
  }
}

// 2. Renderizar catálogo filtrable
function renderizarProductos() {
  const grid = document.getElementById("productosGrid");
  if (!grid) return;

  const texto = (document.getElementById("buscadorProducto")?.value || "")
    .toLowerCase()
    .trim();
  const categoria = document.getElementById("filtroCategoria")?.value || "ALL";

  const filtrados = productos.filter((p) => {
    const coincideCategoria = categoria === "ALL" || p.categoria === categoria;
    const coincideTexto =
      !texto ||
      p.nombre.toLowerCase().includes(texto) ||
      p.descripcion.toLowerCase().includes(texto) ||
      p.categoria.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  if (filtrados.length === 0) {
    grid.innerHTML =
      '<p class="estado-vacio" style="grid-column: 1 / -1;">No se encontraron productos con ese filtro.</p>';
    return;
  }

  grid.innerHTML = filtrados
    .map((producto) => {
      const tieneVideo = Boolean(producto.video);
      const clasesCard = tieneVideo ? "producto-card span-2" : "producto-card";
      const sinStock = Number(producto.stock) <= 0;
      const stockBajo = !sinStock && Number(producto.stock) <= 5;

      const badgeStock = sinStock
        ? `<span class="badge badge-danger">Sin stock</span>`
        : stockBajo
          ? `<span class="badge badge-warning">Últimas ${producto.stock} un.</span>`
          : `<span class="badge badge-success">Stock: ${producto.stock}</span>`;

      return `
                <article class="${clasesCard}">
                    <div class="card-top">
                        <span class="categoria-tag">${escapeHtml(producto.categoria)}</span>
                        ${badgeStock}
                    </div>

                    ${
                      tieneVideo
                        ? `<div class="video-container">
                                    <video src="${escapeAttr(producto.video)}" controls autoplay muted loop playsinline></video>
                               </div>`
                        : `<img src="${escapeAttr(producto.imagenUrl)}" alt="${escapeAttr(producto.nombre)}" class="producto-imagen" onerror="this.src='Img/Tafirol.jpg';">`
                    }

                    <h3>${escapeHtml(producto.nombre)}</h3>
                    <p class="descripcion">${escapeHtml(producto.descripcion)}</p>
                    <div class="precio-row">
                        <span class="precio">$${Number(producto.precio).toFixed(2)}</span>
                    </div>

                    <button
                        type="button"
                        class="btn"
                        onclick="agregarAlCarrito(${producto.id})"
                        ${sinStock ? "disabled" : ""}
                    >
                        ${sinStock ? "Sin Stock" : "Agregar al Carrito"}
                    </button>
                </article>
            `;
    })
    .join("");
}

// 3. Carrito de compras
function agregarAlCarrito(productoId) {
  const producto = productos.find((p) => p.id === productoId);
  if (!producto || producto.stock <= 0) return;

  const itemEnCarrito = carrito.find((item) => item.id === productoId);

  if (itemEnCarrito) {
    if (itemEnCarrito.cantidad >= producto.stock) {
      mostrarToast(
        `Stock máximo disponible para ${producto.nombre}: ${producto.stock}`,
        "warning",
      );
      return;
    }
    itemEnCarrito.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: Number(producto.precio),
      cantidad: 1,
    });
  }

  actualizarCarrito();
  mostrarToast(`${producto.nombre} agregado al carrito`, "success");
}

function removerDelCarrito(productoId) {
  carrito = carrito.filter((item) => item.id !== productoId);
  actualizarCarrito();
}

function cambiarCantidad(productoId, cambio) {
  const item = carrito.find((item) => item.id === productoId);
  const producto = productos.find((p) => p.id === productoId);
  if (!item || !producto) return;

  const nuevaCantidad = item.cantidad + cambio;
  if (nuevaCantidad > producto.stock) {
    mostrarToast(`Stock máximo disponible: ${producto.stock}`, "warning");
    return;
  }

  if (nuevaCantidad <= 0) {
    removerDelCarrito(productoId);
  } else {
    item.cantidad = nuevaCantidad;
    actualizarCarrito();
  }
}

function actualizarCarrito() {
  const contenido = document.getElementById("carritoContenido");
  if (!contenido) return;

  if (carrito.length === 0) {
    contenido.innerHTML = '<p class="carrito-vacio">El carrito está vacío</p>';
    return;
  }

  const total = carrito.reduce(
    (sum, item) => sum + item.precio * item.cantidad,
    0,
  );

  contenido.innerHTML = `
        <div class="carrito-items">
            ${carrito
              .map(
                (item) => `
                    <div class="carrito-item">
                        <div class="carrito-item-info">
                            <h4>${escapeHtml(item.nombre)}</h4>
                            <p class="item-precio">$${item.precio.toFixed(2)} c/u · Subtotal: $${(item.precio * item.cantidad).toFixed(2)}</p>
                        </div>
                        <div class="carrito-item-acciones">
                            <div class="carrito-item-cantidad">
                                <button type="button" class="btn-cantidad" onclick="cambiarCantidad(${item.id}, -1)">-</button>
                                <span>${item.cantidad}</span>
                                <button type="button" class="btn-cantidad" onclick="cambiarCantidad(${item.id}, 1)">+</button>
                            </div>
                            <button type="button" class="btn-remover" onclick="removerDelCarrito(${item.id})">✕</button>
                        </div>
                    </div>
                `,
              )
              .join("")}
        </div>

        <div class="carrito-total">
            <div class="carrito-total-row">
                <span>Total:</span>
                <span class="carrito-total-precio">$${total.toFixed(2)}</span>
            </div>

            <label for="clienteNombre">Nombre del Cliente *</label>
            <input type="text" id="clienteNombre" placeholder="Ej: Christian Votta">

            <button type="button" class="btn" id="btnConfirmarPedido" onclick="confirmarPedido()">
                Confirmar Pedido
            </button>
            <div id="pedidoMensaje" class="mensaje-inline"></div>
        </div>
    `;
}

// 4. POST /api/pedidos
async function confirmarPedido() {
  const inputCliente = document.getElementById("clienteNombre");
  const mensajeDiv = document.getElementById("pedidoMensaje");
  const btn = document.getElementById("btnConfirmarPedido");

  const cliente = inputCliente ? inputCliente.value.trim() : "";
  if (!cliente) {
    mensajeDiv.innerHTML =
      '<p class="texto-warning">Por favor ingresá el nombre del cliente.</p>';
    return;
  }

  if (carrito.length === 0) {
    mensajeDiv.innerHTML =
      '<p class="texto-warning">El carrito está vacío.</p>';
    return;
  }

  const payload = {
    cliente: cliente,
    lineas: carrito.map((item) => ({
      producto: { id: item.id },
      cantidad: item.cantidad,
    })),
  };

  try {
    btn.disabled = true;
    btn.textContent = "Procesando...";

    const respuesta = await fetch(`${API_URL}/pedidos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
      mensajeDiv.innerHTML = `<p class="texto-error">${escapeHtml(data.mensaje || "Error al procesar el pedido")}</p>`;
      btn.disabled = false;
      btn.textContent = "Confirmar Pedido";
      return;
    }

    carrito = [];
    document.getElementById("carritoContenido").innerHTML = `
            <div class="pedido-confirmado">
                <p class="texto-exito">
                    <strong>Pedido #${data.id} confirmado</strong><br>
                    Cliente: ${escapeHtml(data.cliente)}<br>
                    Total: $${Number(data.total).toFixed(2)}
                </p>
                <button type="button" class="btn-secondary btn-sm" onclick="actualizarCarrito()">
                    Nuevo pedido
                </button>
            </div>
        `;

    mostrarToast(`Pedido #${data.id} registrado correctamente`, "success");
    await cargarProductos();
  } catch (error) {
    console.error("Error al confirmar pedido:", error);
    mensajeDiv.innerHTML =
      '<p class="texto-error">Error de conexión con el servidor.</p>';
    btn.disabled = false;
    btn.textContent = "Confirmar Pedido";
  }
}

// 5. GESTIÓN DE PRODUCTOS: Crear (POST) / Editar (PUT) / Eliminar (DELETE)
function renderizarTablaGestion() {
  const tbody = document.getElementById("tablaProductosBody");
  const banner = document.getElementById("alertaStockBanner");
  const umbral = Math.max(
    0,
    Number(document.getElementById("umbralStock")?.value ?? 5),
  );

  if (!tbody) return;

  const productosStockBajo = productos.filter((p) => Number(p.stock) <= umbral);
  if (banner) {
    if (productosStockBajo.length > 0) {
      banner.classList.remove("hidden");
      const nombres = productosStockBajo
        .map((p) => `${p.nombre} (${p.stock})`)
        .join(", ");
      banner.innerHTML = `⚠️ <strong>Alerta de stock bajo (&le; ${umbral}):</strong> ${escapeHtml(nombres)}`;
    } else {
      banner.classList.add("hidden");
      banner.innerHTML = "";
    }
  }

  if (productos.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="estado-vacio">No hay productos registrados.</td></tr>';
    return;
  }

  tbody.innerHTML = productos
    .map((p) => {
      const stockBajo = Number(p.stock) <= umbral;
      const filaClase = stockBajo ? "fila-stock-bajo" : "";
      return `
                <tr class="${filaClase}">
                    <td>#${p.id}</td>
                    <td><strong>${escapeHtml(p.nombre)}</strong><br><span class="texto-muted">${escapeHtml(p.descripcion)}</span></td>
                    <td>${escapeHtml(p.categoria)}</td>
                    <td>$${Number(p.precio).toFixed(2)}</td>
                    <td>
                        <span class="badge ${Number(p.stock) === 0 ? "badge-danger" : stockBajo ? "badge-warning" : "badge-success"}">
                            ${p.stock} un.
                        </span>
                    </td>
                    <td class="acciones-cell">
                        <button type="button" class="btn-accion btn-editar" onclick="prepararEdicionProducto(${p.id})">Editar</button>
                        <button type="button" class="btn-accion btn-borrar" onclick="eliminarProducto(${p.id}, '${escapeJs(p.nombre)}')">Eliminar</button>
                    </td>
                </tr>
            `;
    })
    .join("");
}

function prepararEdicionProducto(id) {
  const prod = productos.find((p) => p.id === id);
  if (!prod) return;

  document.getElementById("productoEditId").value = prod.id;
  document.getElementById("prodNombre").value = prod.nombre;

  const selectCat = document.getElementById("prodCategoria");
  const inputNueva = document.getElementById("prodCategoriaNueva");
  const catActual = prod.categoria || "";

  if (selectCat && inputNueva) {
    if ([...selectCat.options].some((o) => o.value === catActual)) {
      selectCat.value = catActual;
      inputNueva.classList.add("hidden");
      inputNueva.required = false;
      inputNueva.value = "";
    } else {
      selectCat.value = "__NUEVA__";
      inputNueva.classList.remove("hidden");
      inputNueva.required = true;
      inputNueva.value = catActual;
    }
  }

  document.getElementById("prodImagenUrl").value = prod.imagenUrl || "";
  document.getElementById("prodPrecio").value = prod.precio;
  document.getElementById("prodStock").value = prod.stock;
  document.getElementById("prodDescripcion").value = prod.descripcion || "";

  document.getElementById("formProductoTitulo").textContent =
    `Editar Producto #${prod.id}`;
  document.getElementById("btnGuardarProducto").textContent = "Guardar Cambios";
  document.getElementById("btnCancelarEdicion").classList.remove("hidden");
  document
    .getElementById("formProducto")
    .scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function resetearFormularioProducto() {
  document.getElementById("formProducto").reset();
  document.getElementById("productoEditId").value = "";
  const inputNueva = document.getElementById("prodCategoriaNueva");
  if (inputNueva) {
    inputNueva.classList.add("hidden");
    inputNueva.required = false;
    inputNueva.value = "";
  }
  document.getElementById("formProductoTitulo").textContent = "Nuevo Producto";
  document.getElementById("btnGuardarProducto").textContent =
    "Guardar Producto";
  document.getElementById("btnCancelarEdicion").classList.add("hidden");
}

async function guardarProducto(event) {
  event.preventDefault();

  const idEditar = document.getElementById("productoEditId").value;
  const selectCat = document.getElementById("prodCategoria");
  const inputNueva = document.getElementById("prodCategoriaNueva");
  const categoriaElegida =
    selectCat?.value === "__NUEVA__"
      ? (inputNueva?.value || "").trim()
      : (selectCat?.value || "").trim();

  if (!categoriaElegida) {
    mostrarToast("Seleccioná o ingresá una categoría válida", "warning");
    return;
  }

  const payload = {
    nombre: document.getElementById("prodNombre").value.trim(),
    categoria: categoriaElegida,
    imagenUrl:
      document.getElementById("prodImagenUrl").value.trim() ||
      "Img/Tafirol.jpg",
    precio: Number(document.getElementById("prodPrecio").value),
    stock: Number(document.getElementById("prodStock").value),
    descripcion: document.getElementById("prodDescripcion").value.trim(),
  };

  const esEdicion = Boolean(idEditar);
  const url = esEdicion
    ? `${API_URL}/productos/${idEditar}`
    : `${API_URL}/productos`;
  const metodo = esEdicion ? "PUT" : "POST";

  try {
    const resp = await fetch(url, {
      method: metodo,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await resp.json().catch(() => ({}));

    if (!resp.ok) {
      mostrarToast(data.mensaje || "No se pudo guardar el producto", "error");
      return;
    }

    mostrarToast(
      esEdicion
        ? `Producto "${data.nombre || payload.nombre}" actualizado`
        : `Producto "${data.nombre || payload.nombre}" creado`,
      "success",
    );
    resetearFormularioProducto();
    await cargarProductos();
  } catch (error) {
    console.error("Error al guardar producto:", error);
    mostrarToast("Error de conexión al guardar producto", "error");
  }
}

async function eliminarProducto(id, nombre) {
  const confirmar = confirm(
    `¿Seguro que querés eliminar "${nombre}" (#${id})?`,
  );
  if (!confirmar) return;

  try {
    const resp = await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE",
    });

    if (resp.status === 204 || resp.ok) {
      carrito = carrito.filter((item) => item.id !== id);
      actualizarCarrito();
      mostrarToast(`Producto "${nombre}" eliminado`, "success");
      await cargarProductos();
      return;
    }

    const data = await resp.json().catch(() => ({}));
    mostrarToast(
      data.mensaje ||
        "No se puede eliminar el producto (puede estar asociado a un pedido)",
      "error",
    );
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    mostrarToast("Error de conexión al eliminar producto", "error");
  }
}

// 6. HISTORIAL DE PEDIDOS: GET /api/pedidos y PUT /api/pedidos/{id}/estado
async function cargarPedidos() {
  const contenedor = document.getElementById("listaPedidos");
  if (!contenedor) return;

  const clienteQuery = (
    document.getElementById("filtroCliente")?.value || ""
  ).trim();
  const url = clienteQuery
    ? `${API_URL}/pedidos?cliente=${encodeURIComponent(clienteQuery)}`
    : `${API_URL}/pedidos`;

  try {
    contenedor.innerHTML = '<p class="estado-vacio">Cargando pedidos...</p>';
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error(`Error HTTP: ${resp.status}`);
    }

    pedidos = await resp.json();
    renderizarPedidos();
  } catch (error) {
    console.error("Error al cargar pedidos:", error);
    contenedor.innerHTML = `
            <div class="error-box">
                No se pudo cargar el historial desde <strong>${escapeHtml(url)}</strong>.
            </div>
        `;
  }
}

function limpiarFiltroCliente() {
  const input = document.getElementById("filtroCliente");
  if (input) input.value = "";
  cargarPedidos();
}

function renderizarPedidos() {
  const contenedor = document.getElementById("listaPedidos");
  if (!contenedor) return;

  if (!Array.isArray(pedidos) || pedidos.length === 0) {
    contenedor.innerHTML =
      '<p class="estado-vacio">No hay pedidos que coincidan con el criterio actual.</p>';
    return;
  }

  contenedor.innerHTML = pedidos
    .map((pedido) => {
      const estadoActual = (pedido.estado || "pendiente").toLowerCase();
      const lineas = Array.isArray(pedido.lineas) ? pedido.lineas : [];
      const fechaFormateada = pedido.fecha
        ? new Date(pedido.fecha).toLocaleString("es-AR")
        : "Sin fecha registrada";

      const opcionesEstado = ESTADOS_PEDIDO.map(
        (st) =>
          `<option value="${st}" ${st === estadoActual ? "selected" : ""}>${st}</option>`,
      ).join("");

      return `
                <article class="pedido-card">
                    <div class="pedido-header">
                        <div>
                            <h3>Pedido #${pedido.id} — ${escapeHtml(pedido.cliente || "Cliente")}</h3>
                            <p class="texto-muted">Fecha: ${escapeHtml(fechaFormateada)}</p>
                        </div>
                        <div class="pedido-estado-box">
                            <span class="estado-pill estado-${escapeAttr(estadoActual)}">${escapeHtml(estadoActual)}</span>
                            <select
                                aria-label="Cambiar estado del pedido #${pedido.id}"
                                onchange="actualizarEstadoPedido(${pedido.id}, this.value)"
                            >
                                ${opcionesEstado}
                            </select>
                        </div>
                    </div>

                    <div class="pedido-lineas">
                        ${lineas
                          .map((linea) => {
                            const prodNombre =
                              linea.producto?.nombre || "Producto";
                            const cant = linea.cantidad ?? 0;
                            const sub = Number(
                              linea.subtotal ??
                                (linea.producto?.precio || 0) * cant,
                            );
                            return `
                                    <div class="pedido-linea-item">
                                        <span>${escapeHtml(prodNombre)} × ${cant}</span>
                                        <strong>$${sub.toFixed(2)}</strong>
                                    </div>
                                `;
                          })
                          .join("")}
                    </div>

                    <div class="pedido-footer">
                        <span>Total del pedido</span>
                        <strong class="precio">$${Number(pedido.total || 0).toFixed(2)}</strong>
                    </div>
                </article>
            `;
    })
    .join("");
}

async function actualizarEstadoPedido(pedidoId, nuevoEstado) {
  try {
    const resp = await fetch(`${API_URL}/pedidos/${pedidoId}/estado`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    });

    const data = await resp.json().catch(() => ({}));

    if (!resp.ok) {
      mostrarToast(data.mensaje || "No se pudo actualizar el estado", "error");
      await cargarPedidos();
      return;
    }

    mostrarToast(
      `Pedido #${pedidoId} actualizado a "${nuevoEstado}"`,
      "success",
    );
    await cargarPedidos();
    await cargarProductos();
  } catch (error) {
    console.error("Error al actualizar estado:", error);
    mostrarToast("Error de conexión al actualizar estado", "error");
  }
}

// Utilidades de escapado para evitar roturas de HTML
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
  return escapeHtml(str).replace(/'/g, "&#39;");
}

function escapeJs(str) {
  return String(str ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'");
}

// Inicialización
cargarProductos()