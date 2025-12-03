const loginBox = document.getElementById('login-box');
const adminPanel = document.getElementById('admin-panel');

const inputUsuario = document.getElementById('usuario');
const inputContrasena = document.getElementById('contrasena');
const btnLogin = document.getElementById('btn-login');
const loginError = document.getElementById('login-error');
const btnLogout = document.getElementById('btn-logout');
const btnVerTienda = document.getElementById('btn-ver-tienda');

// credenciales de DEMO:
const DEMO_USER = "admin";
const DEMO_PASS = "1234";

btnLogin.addEventListener('click', () => {
    const u = inputUsuario.value.trim();
    const p = inputContrasena.value.trim();

    if (u === DEMO_USER && p === DEMO_PASS) {
        loginCorrecto();
    } else {
        loginError.style.display = 'block';
    }
});

function loginCorrecto() {
    loginError.style.display = 'none';
    loginBox.style.display = 'none';
    adminPanel.style.display = 'block';
}

btnLogout.addEventListener('click', () => {
    adminPanel.style.display = 'none';
    loginBox.style.display = 'block';
    inputContrasena.value = "";
});

if (btnVerTienda) {
    btnVerTienda.addEventListener('click', () => {
        // Abre la página principal en otra pestaña
        window.open('index.html', '_blank');
    });
}

// ======================
// GESTIÓN DE REPUESTOS
// ======================
const formProducto = document.getElementById('form-producto');
const tablaProductosBody = document.querySelector('#tabla-productos tbody');

// 🔹 YA NO USAMOS CÓDIGO
// const inpCodigo = document.getElementById('prod-codigo');
const inpNombre = document.getElementById('prod-nombre');
const inpPrecio = document.getElementById('prod-precio');
const inpCategoria = document.getElementById('prod-categoria');
const inpStock = document.getElementById('prod-stock');
const inpImagen = document.getElementById('prod-imagen');
const inpDescripcion = document.getElementById('prod-descripcion');

const btnGuardar = document.getElementById('btn-guardar');
const btnCancelarEdicion = document.getElementById('btn-cancelar-edicion');

let productos = [];
let indiceEdicion = null;  // null = creando, número = editando

// Cargar productos almacenados en localStorage al iniciar
document.addEventListener('DOMContentLoaded', () => {
    const data = localStorage.getItem('productosAdmin');
    if (data) {
        try {
            productos = JSON.parse(data) || [];
        } catch {
            productos = [];
        }
    }
    renderProductos();

    // También cargamos lista de bloqueados
    cargarBloqueadosDeStorage();
    renderBloqueados();
});

// Guardar en localStorage
function guardarEnStorage() {
    localStorage.setItem('productosAdmin', JSON.stringify(productos));
}

// Renderizar tabla de inventario (con botón ELIMINAR)
function renderProductos() {
    tablaProductosBody.innerHTML = "";

    productos.forEach((prod, index) => {
        const tr = document.createElement('tr');

        const tdIndex = document.createElement('td');
        tdIndex.textContent = index + 1;

        const tdNombre = document.createElement('td');
        tdNombre.textContent = prod.nombre;

        const tdCategoria = document.createElement('td');
        const spanCat = document.createElement('span');

        // Texto bonito de la categoría
        spanCat.textContent = prod.categoriaTexto || prod.categoria || "";
        spanCat.classList.add('badge-categoria');

        // Clase para color según nombre interno de categoría
        const catKey = (prod.categoria || "").toLowerCase();
        switch (catKey) {
            case 'motosierra':
                spanCat.classList.add('cat-motosierra');
                break;
            case 'desbrozadora':
            case 'chapeadora':
                spanCat.classList.add('cat-desbrozadora');
                break;
            case 'gx':
                spanCat.classList.add('cat-gx');
                break;
            default:
                spanCat.classList.add('cat-otros');
                break;
        }

        tdCategoria.appendChild(spanCat);

        const tdPrecio = document.createElement('td');
        tdPrecio.textContent = `Lps ${Number(prod.precio || 0).toFixed(2)}`;

        const tdStock = document.createElement('td');
        tdStock.textContent = prod.stock != null ? prod.stock : "-";

        const tdEstado = document.createElement('td');
        if (prod.enInventario === false || prod.stock === 0) {
            tdEstado.textContent = "No está en el inventario";
            tdEstado.classList.add('estado-off');
        } else {
            tdEstado.textContent = "En inventario";
            tdEstado.classList.add('estado-ok');
        }

        // ====== ACCIONES (ELIMINAR) ======
        const tdAcciones = document.createElement('td');
        tdAcciones.classList.add('admin-actions');

        const btnEliminar = document.createElement('button');
        btnEliminar.textContent = "Eliminar";
        btnEliminar.classList.add('btn-admin');
        btnEliminar.style.backgroundColor = "#e74c3c";

        btnEliminar.addEventListener('click', () => {
            eliminarProducto(index);
        });

        tdAcciones.appendChild(btnEliminar);

        // Agregamos las celdas a la fila
        tr.appendChild(tdIndex);
        tr.appendChild(tdNombre);
        tr.appendChild(tdCategoria);
        tr.appendChild(tdPrecio);
        tr.appendChild(tdStock);
        tr.appendChild(tdEstado);
        tr.appendChild(tdAcciones);

        tablaProductosBody.appendChild(tr);
    });
}

// Manejo del formulario para agregar/editar
formProducto.addEventListener('submit', (e) => {
    e.preventDefault();

    const nombre = inpNombre.value.trim();
    const precio = parseFloat(inpPrecio.value) || 0;
    const categoria = inpCategoria.value; // valor del option (interno)
    const stock = parseInt(inpStock.value) || 0;
    const imagen = inpImagen.value.trim();
    const descripcion = inpDescripcion.value.trim();

    if (!nombre || !categoria) {
        alert("Por favor, complete al menos nombre y categoría.");
        return;
    }

    // 🔹 Texto visible de la categoría (lo que se ve en el <select>)
    const categoriaTexto = inpCategoria.options[inpCategoria.selectedIndex].textContent;

    const enInventario = stock > 0; // si stock > 0 -> está en inventario

    const prod = {
        nombre,
        precio,
        categoria,      // clave interna (ej: "motosierra", "gx", "chapeadora")
        categoriaTexto, // texto que ve el usuario (ej: "Motosierra")
        stock,
        imagen,
        descripcion,
        enInventario
    };

    if (indiceEdicion === null) {
        productos.push(prod);
    } else {
        productos[indiceEdicion] = prod;
    }

    guardarEnStorage();
    renderProductos();
    limpiarFormulario();
});

function limpiarFormulario() {
    formProducto.reset();
    indiceEdicion = null;
    btnGuardar.textContent = "Guardar repuesto";
    btnCancelarEdicion.style.display = "none";
}

btnCancelarEdicion.addEventListener('click', () => {
    limpiarFormulario();
});

// ======================
// ELIMINAR PRODUCTO
// ======================
function eliminarProducto(indice) {
    const prod = productos[indice];
    const confirmar = confirm(`¿Eliminar el repuesto "${prod.nombre}"?`);
    if (!confirmar) return;

    productos.splice(indice, 1);
    guardarEnStorage();
    renderProductos();
    alert("Repuesto eliminado correctamente.");
}

// ======================
// CAMBIAR ESTADO INVENTARIO (en inventario / no en inventario)
// ======================
const inputBuscar = document.getElementById('buscar-repuesto');
const resultadoBusqueda = document.getElementById('resultado-busqueda');

if (inputBuscar) {
    inputBuscar.addEventListener('input', () => {
        const texto = inputBuscar.value.toLowerCase();
        resultadoBusqueda.innerHTML = "";

        if (texto.length < 2) return;

        const encontrados = productos.filter(p =>
            p.nombre.toLowerCase().includes(texto)
        );

        if (encontrados.length === 0) {
            resultadoBusqueda.innerHTML = "<p>No se encontraron resultados.</p>";
            return;
        }

        encontrados.forEach((prod) => {
            const div = document.createElement('div');
            div.style.padding = "10px";
            div.style.border = "1px solid #ccc";
            div.style.marginBottom = "10px";
            div.style.borderRadius = "5px";

            const estadoTxt = prod.enInventario === false
                ? "No está en el inventario"
                : "En inventario";

            div.innerHTML = `
                <strong>${prod.nombre}</strong><br>
                Categoría: ${prod.categoriaTexto || prod.categoria || "-"}<br>
                Stock: ${prod.stock != null ? prod.stock : "-"}<br>
                Estado: <b>${estadoTxt}</b><br><br>
                <button class="btn-admin" data-nombre="${prod.nombre}">
                    ${prod.enInventario === false ? "Marcar como En inventario" : "Marcar como No está en inventario"}
                </button>
            `;

            div.querySelector("button").addEventListener("click", (e) => {
                const nombreProd = e.target.getAttribute("data-nombre");

                const i = productos.findIndex(p => p.nombre === nombreProd);
                if (i !== -1) {
                    productos[i].enInventario = !productos[i].enInventario;
                    guardarEnStorage();
                    renderProductos();
                    inputBuscar.dispatchEvent(new Event("input"));
                    alert("Estado de inventario actualizado.");
                }
            });

            resultadoBusqueda.appendChild(div);
        });
    });
}

// ======================
// BLOQUEAR PRODUCTOS EN LA TIENDA (INDEX.HTML)
// ======================
const inputNombreBloquear = document.getElementById('nombre-bloquear');
const btnBloquear = document.getElementById('btn-bloquear');
const listaBloqueadosDiv = document.getElementById('lista-bloqueados');

let productosBloqueados = [];

function cargarBloqueadosDeStorage() {
    productosBloqueados = JSON.parse(localStorage.getItem('productosBloqueados')) || [];
}

function guardarBloqueados() {
    localStorage.setItem('productosBloqueados', JSON.stringify(productosBloqueados));
}

function renderBloqueados() {
    if (!listaBloqueadosDiv) return;

    listaBloqueadosDiv.innerHTML = "";

    if (productosBloqueados.length === 0) {
        listaBloqueadosDiv.innerHTML = "<p>No hay productos bloqueados.</p>";
        return;
    }

    const ul = document.createElement('ul');

    productosBloqueados.forEach((nombre, index) => {
        const li = document.createElement('li');

        const span = document.createElement('span');
        span.textContent = nombre;

        const btnQuitar = document.createElement('button');
        btnQuitar.textContent = "Quitar bloqueo";
        btnQuitar.classList.add('btn-admin');
        btnQuitar.style.backgroundColor = "#e74c3c";

        btnQuitar.addEventListener('click', () => {
            productosBloqueados.splice(index, 1);
            guardarBloqueados();
            renderBloqueados();
        });

        li.appendChild(span);
        li.appendChild(btnQuitar);
        ul.appendChild(li);
    });

    listaBloqueadosDiv.appendChild(ul);
}

if (btnBloquear) {
    btnBloquear.addEventListener('click', () => {
        const nombre = (inputNombreBloquear.value || "").trim();
        if (!nombre) {
            alert("Escribe el nombre del repuesto exactamente como aparece en la página.");
            return;
        }

        const index = productosBloqueados.indexOf(nombre);

        if (index === -1) {
            productosBloqueados.push(nombre);
            alert(`"${nombre}" ahora está BLOQUEADO en la página del cliente.`);
        } else {
            productosBloqueados.splice(index, 1);
            alert(`"${nombre}" ahora está DESBLOQUEADO en la página del cliente.`);
        }

        guardarBloqueados();
        renderBloqueados();
        inputNombreBloquear.value = "";
    });
}