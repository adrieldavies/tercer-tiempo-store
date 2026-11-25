// =========================================================
// CONFIGURACIÓN PRINCIPAL (GOOGLE SHEETS Y WHATSAPP)
// =========================================================
const URL_GOOGLE_SHEETS = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTIwmbDMkhRFPsTum2iMnN2vjeOsMb9SrJwNCoODF5vx9_K6I7qsLlYwwF-IcSsHWbgQoIsopSw3vey/pub?gid=0&single=true&output=csv';
const TELEFONO_TIENDA = '5493482599517'; // REEMPLAZÁ POR TU NÚMERO 

// =========================================================
// 1. CARRITO COMPARTIDO ENTRE PÁGINAS (localStorage)
// =========================================================
let carrito = JSON.parse(localStorage.getItem('carritoTercerTiempo')) || [];

const panelCarrito = document.getElementById('panel-carrito');
const btnAbrirCarrito = document.getElementById('btn-abrir-carrito');
const btnCerrarCarrito = document.getElementById('btn-cerrar-carrito');
const itemsCarrito = document.getElementById('items-carrito');
const contadorCarrito = document.getElementById('contador-carrito');
const totalCarrito = document.getElementById('total-carrito');
const btnWhatsapp = document.getElementById('btn-whatsapp');

function guardarYActualizarCarrito() {
    localStorage.setItem('carritoTercerTiempo', JSON.stringify(carrito));
    actualizarCarrito();
}

if (btnAbrirCarrito && panelCarrito) {
    btnAbrirCarrito.addEventListener('click', () => {
        panelCarrito.classList.remove('carrito-oculto');
        panelCarrito.classList.add('carrito-activo');
    });
}

if (btnCerrarCarrito && panelCarrito) {
    btnCerrarCarrito.addEventListener('click', () => {
        panelCarrito.classList.remove('carrito-activo');
        panelCarrito.classList.add('carrito-oculto');
    });
}

function actualizarCarrito() {
    if (!itemsCarrito || !contadorCarrito || !totalCarrito) return;
    itemsCarrito.innerHTML = '';

    if (carrito.length === 0) {
        itemsCarrito.innerHTML = '<p class="carrito-vacio">Todavía no agregaste camisetas.</p>';
        contadorCarrito.textContent = '0';
        totalCarrito.textContent = '0';
        return;
    }

    let total = 0;
    let cantidadTotal = 0;

    carrito.forEach((item, index) => {
        total += item.precio * item.cantidad;
        cantidadTotal += item.cantidad;

        const div = document.createElement('div');
        div.classList.add('item-carrito');
        div.innerHTML = `
            <div>
                <strong>${item.nombre}</strong> (Talle ${item.talle})<br>
                <small>$${item.precio.toLocaleString('es-AR')} x ${item.cantidad}</small>
            </div>
            <button class="btn-eliminar" data-index="${index}">🗑️</button>
        `;
        itemsCarrito.appendChild(div);
    });

    contadorCarrito.textContent = cantidadTotal;
    totalCarrito.textContent = total.toLocaleString('es-AR');

    document.querySelectorAll('.btn-eliminar').forEach((btn) => {
        btn.addEventListener('click', () => {
            const index = Number(btn.dataset.index);
            carrito.splice(index, 1);
            guardarYActualizarCarrito();
        });
    });
}

actualizarCarrito();

// =========================================================
// 2. ALERTAS PERSONALIZADAS Y ENVIAR PEDIDO A WHATSAPP
// =========================================================
let temporizadorAlerta;

function mostrarAlerta(mensaje) {
    let cartel = document.getElementById('alerta-tienda');

    if (!cartel) {
        cartel = document.createElement('div');
        cartel.id = 'alerta-tienda';
        cartel.className = 'alerta-tienda';
        cartel.innerHTML = `
            <span class="alerta-tienda-icono">!</span>
            <span id="alerta-tienda-texto"></span>
        `;
        cartel.addEventListener('click', () => cartel.classList.remove('visible'));
        document.body.appendChild(cartel);
    }

    document.getElementById('alerta-tienda-texto').textContent = mensaje;
    cartel.classList.add('visible');

    clearTimeout(temporizadorAlerta);
    temporizadorAlerta = setTimeout(() => {
        cartel.classList.remove('visible');
    }, 4000);
}

if (btnWhatsapp) {
    btnWhatsapp.addEventListener('click', () => {
        if (carrito.length === 0) {
            mostrarAlerta('Tu carrito está vacío. Agregá al menos una camiseta.');
            return;
        }

        const provincia = document.getElementById('input-provincia').value.trim();
        const ciudad = document.getElementById('input-ciudad').value.trim();
        const cp = document.getElementById('input-cp').value.trim();
        const direccion = document.getElementById('input-direccion').value.trim();

        if (!provincia || !ciudad || !cp || !direccion) {
            mostrarAlerta('Completá provincia, ciudad, código postal y dirección para el envío.');
            return;
        }

        let mensaje = '¡Hola Tercer Tiempo! Quiero hacer el siguiente pedido:\n\n';

        carrito.forEach((item) => {
            const subtotal = (item.precio * item.cantidad).toLocaleString('es-AR');
            mensaje += `• ${item.cantidad}x ${item.nombre} - Talle ${item.talle} ($${subtotal})\n`;
        });

        mensaje += `\n*Total: $${totalCarrito.textContent}*`;
        mensaje += `\n\n📍 *Datos de envío:*`;
        mensaje += `\n• Provincia: ${provincia}`;
        mensaje += `\n• Ciudad: ${ciudad}`;
        mensaje += `\n• Código Postal: ${cp}`;
        mensaje += `\n• Dirección: ${direccion}`;

        window.open(`https://wa.me/${TELEFONO_TIENDA}?text=${encodeURIComponent(mensaje)}`, '_blank');
    });
}

// =========================================================
// 3. LECTURA COMPLETA DE PRODUCTOS DESDE GOOGLE SHEETS
// =========================================================
function normalizarTexto(texto) {
    return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function parsearCSV(texto) {
    const filas = [];
    let filaActual = [];
    let celdaActual = '';
    let dentroDeComillas = false;

    for (let i = 0; i < texto.length; i++) {
        const char = texto[i];
        const siguiente = texto[i + 1];

        if (char === '"' && dentroDeComillas && siguiente === '"') {
            celdaActual += '"';
            i++;
        } else if (char === '"') {
            dentroDeComillas = !dentroDeComillas;
        } else if (char === ',' && !dentroDeComillas) {
            filaActual.push(celdaActual.trim());
            celdaActual = '';
        } else if ((char === '\n' || (char === '\r' && siguiente === '\n')) && !dentroDeComillas) {
            if (char === '\r') i++;
            filaActual.push(celdaActual.trim());
            filas.push(filaActual);
            filaActual = [];
            celdaActual = '';
        } else {
            celdaActual += char;
        }
    }

    if (celdaActual || filaActual.length > 0) {
        filaActual.push(celdaActual.trim());
        filas.push(filaActual);
    }

    return filas;
}

async function obtenerProductosSheets() {
    if (!URL_GOOGLE_SHEETS) return [];

    try {
        const separador = URL_GOOGLE_SHEETS.includes('?') ? '&' : '?';
        const respuesta = await fetch(`${URL_GOOGLE_SHEETS}${separador}t=${Date.now()}`);
        const textoCSV = await respuesta.text();
        const filas = parsearCSV(textoCSV);
        const productos = [];

        // 8 columnas: id, nombre, precio, talles, categoria, subcategoria, imagen, descripcion
        for (let i = 1; i < filas.length; i++) {
            const [id, nombre, precio, talles, categoria, subcategoria, imagen, descripcion] = filas[i];
            if (!id || !nombre) continue;

            const tallesTexto = talles || '';
            const tallesArray = tallesTexto.split(',').map((t) => t.trim()).filter((t) => t !== '');

            productos.push({
                id: id.trim(),
                nombre: nombre.trim(),
                precio: precio ? Number(precio.replace(/[^0-9]/g, '')) : 0,
                tallesArray,
                categoria: normalizarTexto((categoria || '').trim()),
                subcategoria: normalizarTexto((subcategoria || '').trim()),
                img: (imagen || 'img/logo.png').trim(),
                descripcion: (descripcion || '').trim()
            });
        }
        return productos;
    } catch (error) {
        console.warn('Error al leer los productos desde Google Sheets:', error);
        return [];
    }
}

// =========================================================
// 4. MODAL DE VISTA RÁPIDA DE PRODUCTO
// =========================================================
const modalProducto = document.getElementById('modal-producto');
const btnCerrarModal = document.getElementById('btn-cerrar-modal');
const modalImg = document.getElementById('modal-img');
const modalTitulo = document.getElementById('modal-titulo');
const modalPrecio = document.getElementById('modal-precio');
const modalDescripcion = document.getElementById('modal-descripcion');
const modalTalle = document.getElementById('modal-talle');
const modalBtnAgregar = document.getElementById('modal-btn-agregar');
const modalBtnConsultar = document.getElementById('modal-btn-consultar');

let productoSeleccionadoModal = null;

function abrirModalConDatos({ id, nombre, precio, img, descripcion, tallesArray, talleSeleccionado }) {
    if (!modalProducto) return;
    productoSeleccionadoModal = { id, nombre, precio };

    modalImg.src = img;
    modalImg.alt = nombre;
    modalTitulo.textContent = nombre;
    modalPrecio.textContent = `$${precio.toLocaleString('es-AR')}`;
    modalDescripcion.textContent = descripcion || 'Tela respirable de primera calidad, escudos bordados/termosellados y detalles fieles a la original.';

    modalTalle.innerHTML = '';
    if (tallesArray.length === 0) {
        const opt = document.createElement('option');
        opt.textContent = 'Sin stock inmediato';
        modalTalle.appendChild(opt);
        modalTalle.disabled = true;
        modalBtnAgregar.disabled = true;
        modalBtnAgregar.textContent = 'Agotado';
        if (modalBtnConsultar) {
            modalBtnConsultar.classList.add('destacado');
            modalBtnConsultar.textContent = 'Encargar / Consultar por WhatsApp';
        }
    } else {
        modalTalle.disabled = false;
        modalBtnAgregar.disabled = false;
        modalBtnAgregar.textContent = 'Agregar al carrito';
        if (modalBtnConsultar) {
            modalBtnConsultar.classList.remove('destacado');
            modalBtnConsultar.textContent = '¿Buscás otro talle? Consultanos por WhatsApp';
        }
        tallesArray.forEach((t) => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = t;
            modalTalle.appendChild(opt);
        });
        if (talleSeleccionado) modalTalle.value = talleSeleccionado;
    }

    modalProducto.classList.remove('modal-oculto');
    modalProducto.classList.add('modal-activo');
}

if (modalBtnConsultar) {
    modalBtnConsultar.addEventListener('click', () => {
        if (!productoSeleccionadoModal) return;
        const mensaje = `¡Hola Tercer Tiempo! Quería consultar disponibilidad de talle para la camiseta: *${productoSeleccionadoModal.nombre}*`;
        window.open(`https://wa.me/${TELEFONO_TIENDA}?text=${encodeURIComponent(mensaje)}`, '_blank');
    });
}

if (btnCerrarModal && modalProducto) {
    btnCerrarModal.addEventListener('click', () => {
        modalProducto.classList.remove('modal-activo');
        modalProducto.classList.add('modal-oculto');
    });

    modalProducto.addEventListener('click', (e) => {
        if (e.target === modalProducto) {
            modalProducto.classList.remove('modal-activo');
            modalProducto.classList.add('modal-oculto');
        }
    });
}

if (modalBtnAgregar) {
    modalBtnAgregar.addEventListener('click', () => {
        if (!productoSeleccionadoModal) return;
        const { id, nombre, precio } = productoSeleccionadoModal;
        const talle = modalTalle.value;

        const existente = carrito.find((item) => item.id === id && item.talle === talle);
        if (existente) {
            existente.cantidad++;
        } else {
            carrito.push({ id, nombre, precio, talle, cantidad: 1 });
        }
        guardarYActualizarCarrito();
        mostrarAlerta('¡Camiseta agregada al carrito!');
        modalProducto.classList.remove('modal-activo');
        modalProducto.classList.add('modal-oculto');
    });
}

// =========================================================
// 5. DIBUJAR CATÁLOGO Y VITRINA AUTOMÁTICAMENTE
// =========================================================
const listaProductosContenedor = document.getElementById('lista-productos');
const vitrinaPares = document.getElementById('vitrina-pares');
const btnVitrinaPrev = document.getElementById('vitrina-prev');
const btnVitrinaNext = document.getElementById('vitrina-next');

async function inicializarTienda() {
    const productos = await obtenerProductosSheets();

    // A) Dibujar tarjetas en catalogo.html (solo foto, nombre y precio)
    if (listaProductosContenedor) {
        listaProductosContenedor.innerHTML = '';

        productos.forEach((prod, index) => {
            const sinStock = prod.tallesArray.length === 0;
            const tallesMayus = prod.tallesArray.map((t) => t.toUpperCase());

            const tarjeta = document.createElement('article');
            tarjeta.classList.add('tarjeta-producto');
            if (sinStock) tarjeta.classList.add('tarjeta-agotada');
            tarjeta.dataset.categoria = prod.categoria;
            if (prod.subcategoria) tarjeta.dataset.subcategoria = prod.subcategoria;
            tarjeta.dataset.talles = tallesMayus.join(',');
            tarjeta.dataset.precio = prod.precio;
            tarjeta.dataset.orden = index;

            tarjeta.innerHTML = `
                <div class="tarjeta-img-contenedor">
                    <img src="${prod.img}" alt="${prod.nombre}">
                    ${sinStock ? '<span class="badge-agotado">Sin stock</span>' : ''}
                </div>
                <div class="tarjeta-info">
                    <h3>${prod.nombre}</h3>
                    <p class="precio">$${prod.precio.toLocaleString('es-AR')}</p>
                </div>
            `;

            tarjeta.addEventListener('click', () => {
                const talleInicial = (talleActual !== 'todos' && tallesMayus.includes(talleActual))
                    ? prod.tallesArray[tallesMayus.indexOf(talleActual)]
                    : (prod.tallesArray[0] || '');

                abrirModalConDatos({
                    id: prod.id,
                    nombre: prod.nombre,
                    precio: prod.precio,
                    img: prod.img,
                    descripcion: prod.descripcion,
                    tallesArray: prod.tallesArray,
                    talleSeleccionado: talleInicial
                });
            });

            listaProductosContenedor.appendChild(tarjeta);
        });

        ordenarProductos();
        aplicarFiltros();
    }

    // B) Alimentar la vitrina rotativa de index.html (siempre 2 camisetas a la par)
    if (vitrinaPares) {
        const disponibles = productos.filter((p) => p.tallesArray.length > 0);
        if (disponibles.length === 0) return;

        let indiceVitrina = 0;
        let intervaloVitrina;

        function renderizarVitrina() {
            vitrinaPares.style.animation = 'none';
            vitrinaPares.offsetHeight;
            vitrinaPares.style.animation = 'aparecerVitrina 0.45s ease';
            vitrinaPares.innerHTML = '';

            const cantidadMostrar = Math.min(2, disponibles.length);

            for (let i = 0; i < cantidadMostrar; i++) {
                const item = disponibles[(indiceVitrina + i) % disponibles.length];
                const card = document.createElement('div');
                card.classList.add('vitrina-card');
                card.innerHTML = `
                    <img src="${item.img}" alt="${item.nombre}">
                    <h3>${item.nombre}</h3>
                    <p class="vitrina-precio">$${item.precio.toLocaleString('es-AR')}</p>
                `;
                card.addEventListener('click', () => abrirModalConDatos(item));
                vitrinaPares.appendChild(card);
            }
        }

        function avanzar() {
            indiceVitrina = (indiceVitrina + 2) % disponibles.length;
            renderizarVitrina();
        }

        function retroceder() {
            indiceVitrina = (indiceVitrina - 2 + disponibles.length) % disponibles.length;
            renderizarVitrina();
        }

        function iniciarAuto() {
            clearInterval(intervaloVitrina);
            intervaloVitrina = setInterval(avanzar, 4000);
        }

        if (btnVitrinaNext) btnVitrinaNext.addEventListener('click', () => { avanzar(); iniciarAuto(); });
        if (btnVitrinaPrev) btnVitrinaPrev.addEventListener('click', () => { retroceder(); iniciarAuto(); });

        renderizarVitrina();
        iniciarAuto();
    }
}

inicializarTienda();

// =========================================================
// 6. FILTROS (CATEGORÍA, DESPLEGABLES, TALLE, BUSCADOR) Y ORDEN
// =========================================================
const botonesFiltro = document.querySelectorAll('.btn-filtro');
const dropdownsFiltro = document.querySelectorAll('.filtro-dropdown');
const botonesSubfiltro = document.querySelectorAll('.dropdown-menu .btn-subfiltro');
const selectTalle = document.getElementById('select-talle');
const inputBuscador = document.getElementById('input-buscador');
const selectOrden = document.getElementById('select-orden');
const contadorResultados = document.getElementById('contador-resultados');
const avisoSinResultados = document.getElementById('sin-resultados');
const btnLimpiarFiltros = document.getElementById('btn-limpiar-filtros');

let categoriaActual = 'todas';
let subcategoriaActual = 'todas';
let talleActual = 'todos';
let textoBusqueda = '';

function aplicarFiltros() {
    const tarjetasActuales = document.querySelectorAll('.tarjeta-producto');
    let visibles = 0;

    tarjetasActuales.forEach((tarjeta) => {
        const catTarjeta = tarjeta.dataset.categoria;
        const subcatTarjeta = tarjeta.dataset.subcategoria;
        const tallesTarjeta = tarjeta.dataset.talles ? tarjeta.dataset.talles.split(',') : [];
        const tituloCamiseta = normalizarTexto(tarjeta.querySelector('h3').textContent);

        const coincideCategoria = categoriaActual === 'todas' || catTarjeta === categoriaActual;
        const coincideSubcategoria = subcategoriaActual === 'todas' || subcatTarjeta === subcategoriaActual;
        const coincideTalle = talleActual === 'todos' || tallesTarjeta.includes(talleActual);
        const coincideTexto = tituloCamiseta.includes(textoBusqueda);

        if (coincideCategoria && coincideSubcategoria && coincideTalle && coincideTexto) {
            tarjeta.classList.remove('tarjeta-oculta');
            visibles++;
        } else {
            tarjeta.classList.add('tarjeta-oculta');
        }
    });

    if (contadorResultados) {
        contadorResultados.textContent = visibles === 1 ? '1 camiseta' : `${visibles} camisetas`;
    }

    if (avisoSinResultados) {
        avisoSinResultados.classList.toggle('oculto', visibles > 0);
    }
}

function ordenarProductos() {
    if (!listaProductosContenedor || !selectOrden) return;

    const criterio = selectOrden.value;
    const tarjetas = Array.from(listaProductosContenedor.querySelectorAll('.tarjeta-producto'));

    tarjetas.sort((a, b) => {
        const precioA = Number(a.dataset.precio);
        const precioB = Number(b.dataset.precio);
        const nombreA = normalizarTexto(a.querySelector('h3').textContent);
        const nombreB = normalizarTexto(b.querySelector('h3').textContent);
        const ordenA = Number(a.dataset.orden);
        const ordenB = Number(b.dataset.orden);

        if (criterio === 'precio-asc') return precioA - precioB;
        if (criterio === 'precio-desc') return precioB - precioA;
        if (criterio === 'nombre-asc') return nombreA.localeCompare(nombreB);
        if (criterio === 'nombre-desc') return nombreB.localeCompare(nombreA);
        return ordenA - ordenB;
    });

    tarjetas.forEach((tarjeta) => listaProductosContenedor.appendChild(tarjeta));
}

if (selectOrden) {
    selectOrden.addEventListener('change', ordenarProductos);
}

if (selectTalle) {
    selectTalle.addEventListener('change', () => {
        talleActual = selectTalle.value;
        aplicarFiltros();
    });
}

if (inputBuscador) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('buscar')) {
        inputBuscador.value = params.get('buscar');
        textoBusqueda = normalizarTexto(inputBuscador.value);
    }

    inputBuscador.addEventListener('input', (e) => {
        if (!listaProductosContenedor) return;
        textoBusqueda = normalizarTexto(e.target.value.trim());
        aplicarFiltros();
    });

    inputBuscador.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !listaProductosContenedor) {
            window.location.href = `catalogo.html?buscar=${encodeURIComponent(inputBuscador.value.trim())}`;
        }
    });
}

function resetearTextosDropdown() {
    document.querySelectorAll('.btn-dropdown-toggle').forEach((btn) => {
        btn.querySelector('.texto-filtro').textContent = btn.dataset.textoBase;
    });
}

botonesFiltro.forEach((boton) => {
    boton.addEventListener('click', (e) => {
        e.stopPropagation();
        const contenedorDropdown = boton.closest('.filtro-dropdown');

        if (contenedorDropdown) {
            const estabaAbierto = contenedorDropdown.classList.contains('abierto');
            dropdownsFiltro.forEach((d) => d.classList.remove('abierto'));
            if (!estabaAbierto) contenedorDropdown.classList.add('abierto');
        } else {
            dropdownsFiltro.forEach((d) => d.classList.remove('abierto'));
        }

        botonesFiltro.forEach((btn) => btn.classList.remove('activo'));
        boton.classList.add('activo');

        categoriaActual = boton.dataset.categoria;
        subcategoriaActual = 'todas';
        resetearTextosDropdown();

        dropdownsFiltro.forEach((d) => {
            d.querySelectorAll('.btn-subfiltro').forEach((b, i) => b.classList.toggle('activo', i === 0));
        });

        aplicarFiltros();
    });
});

botonesSubfiltro.forEach((boton) => {
    boton.addEventListener('click', (e) => {
        e.stopPropagation();
        const contenedorDropdown = boton.closest('.filtro-dropdown');
        const botonPrincipal = contenedorDropdown.querySelector('.btn-dropdown-toggle');

        botonesFiltro.forEach((btn) => btn.classList.remove('activo'));
        botonPrincipal.classList.add('activo');

        contenedorDropdown.querySelectorAll('.btn-subfiltro').forEach((b) => b.classList.remove('activo'));
        boton.classList.add('activo');

        categoriaActual = boton.dataset.categoria;
        subcategoriaActual = boton.dataset.subcategoria;

        resetearTextosDropdown();
        if (subcategoriaActual !== 'todas') {
            botonPrincipal.querySelector('.texto-filtro').textContent = `${botonPrincipal.dataset.textoBase}: ${boton.textContent}`;
        }

        contenedorDropdown.classList.remove('abierto');
        aplicarFiltros();
    });
});

if (btnLimpiarFiltros) {
    btnLimpiarFiltros.addEventListener('click', () => {
        categoriaActual = 'todas';
        subcategoriaActual = 'todas';
        talleActual = 'todos';
        textoBusqueda = '';

        if (inputBuscador) inputBuscador.value = '';
        if (selectOrden) {
            selectOrden.value = 'defecto';
            ordenarProductos();
        }

        botonesFiltro.forEach((btn, i) => btn.classList.toggle('activo', i === 0));
        if (selectTalle) selectTalle.value = 'todos';
        resetearTextosDropdown();
        dropdownsFiltro.forEach((d) => {
            d.querySelectorAll('.btn-subfiltro').forEach((b, i) => b.classList.toggle('activo', i === 0));
        });

        aplicarFiltros();
    });
}

document.addEventListener('click', () => {
    dropdownsFiltro.forEach((d) => d.classList.remove('abierto'));
});

// =========================================================
// 7. MENÚ HAMBURGUESA (HOVER + CLIC) Y BARRA AUTO-OCULTABLE
// =========================================================
const btnMenuHamburguesa = document.getElementById('btn-menu-hamburguesa');
const menuLateral = document.getElementById('menu-lateral');
const menuLateralContenido = document.querySelector('.menu-lateral-contenido');
const btnCerrarMenu = document.getElementById('btn-cerrar-menu');

let temporizadorMenu;

function abrirMenuLateral() {
    if (!menuLateral) return;
    clearTimeout(temporizadorMenu);
    menuLateral.classList.remove('menu-lateral-oculto');
    menuLateral.classList.add('menu-lateral-activo');
}

function cerrarMenuLateral() {
    if (!menuLateral) return;
    menuLateral.classList.remove('menu-lateral-activo');
    menuLateral.classList.add('menu-lateral-oculto');
}

if (btnMenuHamburguesa && menuLateral) {
    // Abrir al pasar el puntero o hacer clic
    btnMenuHamburguesa.addEventListener('mouseenter', abrirMenuLateral);
    btnMenuHamburguesa.addEventListener('click', abrirMenuLateral);

    // Si salís del botón sin entrar al menú, espera 250ms antes de cerrar
    btnMenuHamburguesa.addEventListener('mouseleave', () => {
        temporizadorMenu = setTimeout(cerrarMenuLateral, 250);
    });

    if (menuLateralContenido) {
        menuLateralContenido.addEventListener('mouseenter', () => {
            clearTimeout(temporizadorMenu);
        });
        menuLateralContenido.addEventListener('mouseleave', () => {
            temporizadorMenu = setTimeout(cerrarMenuLateral, 200);
        });
    }

    if (btnCerrarMenu) {
        btnCerrarMenu.addEventListener('click', cerrarMenuLateral);
    }

    menuLateral.addEventListener('click', (e) => {
        if (e.target === menuLateral) cerrarMenuLateral();
    });
}

let ultimoScroll = 0;
const headerPrincipal = document.querySelector('.header');

if (headerPrincipal) {
    window.addEventListener('scroll', () => {
        const scrollActual = window.pageYOffset;
        if (scrollActual <= 0) {
            headerPrincipal.classList.remove('header-oculto');
            return;
        }
        if (scrollActual > ultimoScroll && !headerPrincipal.classList.contains('header-oculto')) {
            headerPrincipal.classList.add('header-oculto');
        } else if (scrollActual < ultimoScroll && headerPrincipal.classList.contains('header-oculto')) {
            headerPrincipal.classList.remove('header-oculto');
        }
        ultimoScroll = scrollActual;
    });
}