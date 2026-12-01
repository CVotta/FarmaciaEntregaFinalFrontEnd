    const API_URL = "http://localhost:8080/api";

    // Catálogo cargado desde Spring Boot + MySQL
    let productos = [];
    let carrito = [];

    // Recursos visuales locales según el nombre del producto
    const recursosVisuales = {
    "Actron 600mg": {
        video: "Img/ActronVideo.mp4",
        descripcion: "Ibuprofeno 600mg - Antiinflamatorio - 30 cápsulas",
    },
    "Ibuprofeno 600mg": {
        video: "Img/actron.mp4",
        descripcion: "Ibuprofeno 600mg - Antiinflamatorio - 30 cápsulas",
    },
    "Tafirol 500mg": {
        imagen: "Img/Tafirol.jpg",
        descripcion: "Paracetamol 500mg - Analgésico y antipirético - 20 tabletas",
    },
    "Redoxon 1000mg": {
        imagen: "Img/Redoxon.jpg",
        descripcion: "Vitamina C 1000mg - Suplemento vitamínico - 60 tabletas",
    },
    "Bisolvon Jarabe": {
        imagen: "Img/Bisolvon.jpg",
        descripcion: "Jarabe para la tos - Expectorante natural - 120ml",
    },
    "Bialcohol Gel": {
        imagen: "Img/Bialcohol.jpg",
        descripcion: "Alcohol en Gel - Desinfectante de manos - 250ml",
    },
    "Termómetro Digital": {
        imagen: "Img/Termometro.jpg",
        descripcion: "Medición rápida y precisa",
    },
    Rango: {
        imagen: "Img/Rango.jpg",
        descripcion: "Vendas Elásticas - Pack de 3 unidades - 10cm x 4.5m",
    },
    "Betafar Solución Salina": {
        imagen: "Img/Betafar.jpg",
        descripcion: "Suero Fisiológico - Solución salina - 500ml",
    },
    Hepatalgina: {
        imagen: "Img/Hepatalgina.jpg",
        descripcion: "Antiácido - Alivio de acidez estomacal - 40 tabletas",
    },
    Adermicina: {
        imagen: "Img/Adermicina.jpg",
        descripcion: "Crema Antiséptica - Cuidado de heridas menores - 30g",
    },
    "Nasalmer Spray": {
        imagen: "Img/Nasalmer.jpg",
        descripcion: "Spray Nasal - Alivio de congestión nasal - 15ml",
    },
    "Supradyn Energía": {
        imagen: "Img/Supradyn.jpg",
        descripcion: "Multivitamínico - Suplemento diario - 30 tabletas",
    },
    "Dolex Forte": {
        imagen: "Img/Dolex.jpg",
        descripcion: "Analgésico - Alivio rápido del dolor - 20 tabletas",
    },
    "Curitas Antibacterial": {
        imagen: "Img/Curitas.jpg",
        descripcion: "Curitas con Antibacterial - Pack de 20 unidades",
    },
    "Vick Vaporub": {
        imagen: "Img/VickVaporub.jpg",
        descripcion: "Ungüento para el alivio de la congestión - 50g",
    },
    };

    // 1. Obtener productos desde el backend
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
        return {
            ...p,
            descripcion:
            extra.descripcion ||
            (p.categoria ? `Categoría: ${p.categoria}` : "Producto de farmacia"),
            imagen: extra.imagen || "Img/Tafirol.jpg",
            video: extra.video || null,
        };
        });

        renderizarProductos();
    } catch (error) {
        console.error("Error al cargar productos:", error);
        grid.innerHTML = `
                <p style="color: #ef4444; grid-column: 1 / -1;">
                    No se pudo conectar con el servidor en <strong>${API_URL}</strong>. 
                    Verificá que Spring Boot esté corriendo (<code>mvn spring-boot:run</code>).
                </p>
            `;
    }
    }

    // 2. Renderizar productos
    function renderizarProductos() {
    const grid = document.getElementById("productosGrid");

    if (productos.length === 0) {
        grid.innerHTML =
        '<p style="color: #9ca3af;">No hay productos cargados en la base de datos.</p>';
        return;
    }

    grid.innerHTML = productos
        .map((producto) => {
        const tieneVideo = Boolean(producto.video);
        const clasesCard = tieneVideo ? "producto-card span-2" : "producto-card";
        const sinStock = producto.stock <= 0;

        return `
                <div class="${clasesCard}">
                    ${
                    tieneVideo
                        ? `<div class="video-container">
                                <video src="${producto.video}" controls autoplay muted loop playsinline></video>
                            </div>`
                        : `<img src="${producto.imagen}" alt="${producto.nombre}" class="producto-imagen">`
                    }

                    <h3>${producto.nombre}</h3>
                    <p class="descripcion">${producto.descripcion}</p>
                    <p class="descripcion" style="color: ${sinStock ? "#ef4444" : "#9ca3af"};">
                        Stock disponible: <strong>${producto.stock}</strong>
                    </p>
                    <p class="precio">$${Number(producto.precio).toFixed(2)}</p>

                    <button class="btn" onclick="agregarAlCarrito(${producto.id})" ${sinStock ? 'disabled style="background-color:#374151;cursor:not-allowed;"' : ""}>
                        ${sinStock ? "Sin Stock" : "Agregar al Carrito"}
                    </button>
                </div>
                `;
        })
        .join("");
    }

    // 3. Agregar producto al carrito validando stock local
    function agregarAlCarrito(productoId) {
    const producto = productos.find((p) => p.id === productoId);
    if (!producto || producto.stock <= 0) return;

    const itemEnCarrito = carrito.find((item) => item.id === productoId);

    if (itemEnCarrito) {
        if (itemEnCarrito.cantidad >= producto.stock) {
        alert(
            `No podés agregar más unidades. Stock disponible: ${producto.stock}`,
        );
        return;
        }
        itemEnCarrito.cantidad++;
    } else {
        carrito.push({
        ...producto,
        cantidad: 1,
        });
    }

    actualizarCarrito();
    }

    // Remover producto del carrito
    function removerDelCarrito(productoId) {
    carrito = carrito.filter((item) => item.id !== productoId);
    actualizarCarrito();
    }

    // Cambiar cantidad
    function cambiarCantidad(productoId, cambio) {
    const item = carrito.find((item) => item.id === productoId);
    const producto = productos.find((p) => p.id === productoId);
    if (!item || !producto) return;

    const nuevaCantidad = item.cantidad + cambio;
    if (nuevaCantidad > producto.stock) {
        alert(`Stock máximo disponible: ${producto.stock}`);
        return;
    }

    if (nuevaCantidad <= 0) {
        removerDelCarrito(productoId);
    } else {
        item.cantidad = nuevaCantidad;
        actualizarCarrito();
    }
    }

    // 4. Actualizar vista del carrito con input de cliente y botón Confirmar Pedido
    function actualizarCarrito() {
    const contenido = document.getElementById("carritoContenido");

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
                            <h4>${item.nombre}</h4>
                            <p class="item-precio">$${Number(item.precio).toFixed(2)} c/u</p>
                        </div>
                        <div style="display: flex; align-items: center;">
                            <div class="carrito-item-cantidad">
                                <button class="btn-cantidad" onclick="cambiarCantidad(${item.id}, -1)">-</button>
                                <span>${item.cantidad}</span>
                                <button class="btn-cantidad" onclick="cambiarCantidad(${item.id}, 1)">+</button>
                            </div>
                            <button class="btn-remover" onclick="removerDelCarrito(${item.id})">
                                Remover
                            </button>
                        </div>
                    </div>
                `,
                )
                .join("")}
            </div>

            <div class="carrito-total">
                <div class="carrito-total-row" style="color: #ffffff; margin-bottom: 1rem;">
                    <span>Total:</span>
                    <span class="carrito-total-precio">$${total.toFixed(2)}</span>
                </div>

                <label for="clienteNombre" style="font-size: 0.875rem; color: #d1d5db;">
                    Nombre del Cliente:
                    <input type="text" id="clienteNombre" placeholder="Ej: Dustin Henderson" style="margin-top: 0.4rem; background: #1f2937; color: #fff; border: 1px solid #374151;">
                </label>

                <button class="btn" id="btnConfirmarPedido" onclick="confirmarPedido()">
                    Confirmar Pedido
                </button>
                <div id="pedidoMensaje" style="margin-top: 0.75rem; font-size: 0.875rem;"></div>
            </div>
        `;
    }

    // 5. Enviar pedido al backend (POST /api/pedidos)
    async function confirmarPedido() {
    const inputCliente = document.getElementById("clienteNombre");
    const mensajeDiv = document.getElementById("pedidoMensaje");
    const btn = document.getElementById("btnConfirmarPedido");

    const cliente = inputCliente ? inputCliente.value.trim() : "";
    if (!cliente) {
        mensajeDiv.innerHTML =
        '<p style="color: #f59e0b;">Por favor ingresá el nombre del cliente.</p>';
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

        const data = await respuesta.json();

        if (!respuesta.ok) {
        mensajeDiv.innerHTML = `<p style="color: #ef4444;">${data.mensaje || "Error al procesar el pedido"}</p>`;
        btn.disabled = false;
        btn.textContent = "Confirmar Pedido";
        return;
        }

        carrito = [];
        actualizarCarrito();
        document.getElementById("carritoContenido").innerHTML = `
                <p style="color: #10b981; text-align: center; padding: 1rem 0;">
                    ✅ Pedido #${data.id} confirmado para <strong>${data.cliente}</strong>.<br>
                    Total: <strong>$${Number(data.total).toFixed(2)}</strong>
                </p>
            `;

        await cargarProductos();
    } catch (error) {
        console.error("Error al confirmar pedido:", error);
        mensajeDiv.innerHTML =
        '<p style="color: #ef4444;">Error de conexión con el servidor.</p>';
        btn.disabled = false;
        btn.textContent = "Confirmar Pedido";
    }
    }

    // Inicializar la aplicación cargando productos desde MySQL
    cargarProductos();
