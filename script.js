let loadMoreBtn = document.querySelector('#load-more');
let currentItem = 8;

if (loadMoreBtn) {
    loadMoreBtn.onclick = () => {
        let boxes = [...document.querySelectorAll('#lista-1 .box')];

        // Mostrar 4 productos más sin romper si ya no hay
        for (let i = currentItem; i < currentItem + 4 && i < boxes.length; i++) {
            boxes[i].style.display = 'inline-block';
        }

        currentItem += 4;

        if (currentItem >= boxes.length) {
            loadMoreBtn.style.display = 'none';
        }
    };
}

// ======================
// CARRITO
// ======================
const carrito = document.getElementById('carrito');
const elementos1 = document.getElementById('lista-1');
const lista = document.querySelector('#lista-carrito tbody');
const vaciarCarritoBtn = document.getElementById('vaciar-carrito');
const comprarCarritoBtn = document.getElementById('comprar-carrito');

// Activar eventos
cargarEventListeners();

function cargarEventListeners() {
    if (elementos1) {
        elementos1.addEventListener('click', comprarElemento);
    }
    if (carrito) {
        carrito.addEventListener('click', eliminarElemento);
    }
    if (vaciarCarritoBtn) {
        vaciarCarritoBtn.addEventListener('click', vaciarCarrito);
    }
    if (comprarCarritoBtn) {
        comprarCarritoBtn.addEventListener('click', comprarCarrito);
    }
}

function comprarElemento(e) {
    e.preventDefault();

    if (e.target.classList.contains('agregar-carrito')) {
        const elemento = e.target.closest('.box');
        if (elemento) {
            leerDatosElemento(elemento);
        }
    }
}

function leerDatosElemento(elemento) {
    const infoElemento = {
        imagen: elemento.querySelector('img').src,
        titulo: elemento.querySelector('h3').textContent,
        precio: elemento.querySelector('.precio').textContent,
        id: elemento.querySelector('.agregar-carrito').getAttribute('data-id')
    };

    insertarCarrito(infoElemento);
}

function insertarCarrito(elemento) {
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>
            <img src="${elemento.imagen}" width="80" height="80">
        </td>
        <td>${elemento.titulo}</td>
        <td>${elemento.precio}</td>
        <td>
            <a href="#" class="borrar" data-id="${elemento.id}">X</a>
        </td>
    `;
    lista.appendChild(row);
}

function eliminarElemento(e) {
    e.preventDefault();

    if (e.target.classList.contains('borrar')) {
        const fila = e.target.closest('tr');
        if (fila) {
            fila.remove();
        }
    }
}

function vaciarCarrito(e) {
    e.preventDefault();
    while (lista.firstChild) {
        lista.removeChild(lista.firstChild);
    }
}

// ======================
// COMPRAR SIMPLE (WHATSAPP)
// ======================
function comprarCarrito(e) {
    e.preventDefault();

    if (!lista.firstChild) {
        alert("El carrito está vacío.");
        return;
    }

    const url = "https://wa.link/yeq7s8";
    window.open(url, "_blank");
}

// ======================
// FILTRO POR CATEGORÍA
// ======================
const filtroCategoria = document.getElementById('filtro-categoria');

if (filtroCategoria) {
    filtroCategoria.addEventListener('change', filtrarPorCategoria);
}

function filtrarPorCategoria() {
    const categoria = filtroCategoria.value;
    const boxes = document.querySelectorAll('#lista-1 .box');

    if (categoria === 'todos') {
        // Volver al comportamiento normal de "Cargar más"
        boxes.forEach(box => box.style.display = 'none');

        currentItem = 8;
        for (let i = 0; i < currentItem && i < boxes.length; i++) {
            boxes[i].style.display = 'inline-block';
        }

        if (loadMoreBtn && boxes.length > currentItem) {
            loadMoreBtn.style.display = 'inline-block';
        }

    } else {
        boxes.forEach(box => {
            if (box.dataset.category === categoria) {
                box.style.display = 'inline-block';
            } else {
                box.style.display = 'none';
            }
        });

        if (loadMoreBtn) {
            loadMoreBtn.style.display = 'none';
        }
    }
}

// ======================
// LEER MÁS EN OFERTAS → FILTRAR POR CATEGORÍA
// ======================
const botonesLeerMas = document.querySelectorAll('.ofert-1 .leer-mas');

botonesLeerMas.forEach(boton => {
    boton.addEventListener('click', function(e) {
        e.preventDefault();

        const tarjeta = boton.closest('.ofert-1');
        if (!tarjeta) return;

        const categoria = tarjeta.dataset.category;
        const filtroCategoria = document.getElementById('filtro-categoria');

        if (categoria && filtroCategoria) {
            filtroCategoria.value = categoria;

            if (typeof filtrarPorCategoria === "function") {
                filtrarPorCategoria();
            }

            const seccionProductos = document.getElementById('productos');
            if (seccionProductos) {
                seccionProductos.scrollIntoView({ behavior: 'smooth' });
            }
        }
    });
});

// ======================
// AGREGAR AL INDEX LOS REPUESTOS NUEVOS DEL ADMIN
// ======================
function renderProductosDesdeAdmin() {
    const contenedor = document.getElementById('lista-1');
    if (!contenedor) return;

    const productosAdmin = JSON.parse(localStorage.getItem('productosAdmin')) || [];
    if (!productosAdmin.length) return;

    productosAdmin.forEach((p, index) => {
        const box = document.createElement('div');
        box.classList.add('box');

        // categoría (para el filtro)
        if (p.categoria) {
            box.dataset.category = p.categoria;
        } else {
            box.dataset.category = 'otros';
        }

        const imgSrc = p.imagen && p.imagen.trim() !== "" ? p.imagen : "Imagenes/bag.png";

        box.innerHTML = `
            <img src="${imgSrc}" alt="${p.nombre || 'Repuesto'}">
            <div class="product-txt">
                <h3>${p.nombre || 'Repuesto sin nombre'}</h3>
                <p>${p.descripcion || ''}</p>
                <p class="precio">${Number(p.precio || 0).toFixed(2)} lps</p>
                <a href="#" class="agregar-carrito btn-3" data-id="admin-${index}">
                    Agregar al carrito
                </a>
            </div>
        `;

        contenedor.appendChild(box);
    });
}

// ======================
// APLICAR BLOQUEO EN LA TIENDA SEGÚN LO QUE MARCA EL ADMIN
// ======================
function aplicarBloqueoEnTienda() {
    const productosBloqueados = JSON.parse(localStorage.getItem('productosBloqueados')) || [];
    if (!productosBloqueados.length) return;

    const titulos = document.querySelectorAll(".product-txt h3");

    titulos.forEach(titulo => {
        const nombreProd = titulo.textContent.trim();

        if (productosBloqueados.includes(nombreProd)) {
            const contenedor = titulo.parentElement;

            // Agregar texto "NO DISPONIBLE" si no existe
            if (!contenedor.querySelector('.tag-no-inventario')) {
                const tag = document.createElement('p');
                tag.textContent = "NO DISPONIBLE";
                tag.classList.add('tag-no-inventario');
                tag.style.color = "red";
                tag.style.fontWeight = "bold";
                tag.style.fontSize = "18px";
                contenedor.appendChild(tag);
            }

            // Desactivar el botón de agregar al carrito
            const btn = contenedor.querySelector(".agregar-carrito");
            if (btn) {
                btn.style.pointerEvents = "none";
                btn.style.background = "#777";
                btn.style.opacity = "0.6";
                btn.textContent = "No disponible";
            }
        }
    });
}

// ======================
// AL CARGAR LA PÁGINA
// ======================
document.addEventListener("DOMContentLoaded", () => {
    // 1) Agregamos al index los productos creados en el admin
    renderProductosDesdeAdmin();

    // 2) Aplicamos los bloqueos configurados en el admin
    aplicarBloqueoEnTienda();
});