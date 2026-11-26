# ⚽ Tercer Tiempo — Tienda Online de Camisetas de Fútbol

Tienda e-commerce responsive desarrollada desde cero con tecnologías web estándar y autogestionable mediante **Google Sheets**, pensada para ofrecer una experiencia de compra rápida desde dispositivos móviles y cierre de pedidos directo por **WhatsApp**.

---

## ✨ Características Principales

- **Catálogo Autogestionable (Sin base de datos tradicional):** Todos los productos, precios, talles disponibles, categorías e imágenes se sincronizan automáticamente desde una planilla pública de Google Sheets en formato CSV.
- **Buscador y Filtros Combinados en Tiempo Real:** Filtrado instantáneo por categoría, subcategoría desplegable, talle disponible, búsqueda por nombre y ordenamiento por precio o alfabético.
- **Vista Rápida de Producto (Modal):** Visualización detallada de cada camiseta con selección de talle, control automático de stock y opción de consulta directa por WhatsApp para talles agotados.
- **Carrito de Compras Persistente:** Panel lateral deslizable que conserva los artículos seleccionados mediante `localStorage`, calculando cantidades y subtotales automáticamente.
- **Cierre de Pedido por WhatsApp:** Formulario integrado de datos de envío (provincia, ciudad, código postal y dirección) que genera y envía el resumen estructurado del pedido al WhatsApp de la tienda.
- **Diseño Responsive (Mobile-First):** Interfaz adaptada a pantallas móviles con grilla de productos a dos columnas, vitrina rotativa en portada y menú lateral deslizable.

---

## 🛠️ Tecnologías Utilizadas

- **HTML5:** Estructura semántica multipágina (`index.html`, `catalogo.html`, `como-comprar.html`, `contacto.html`).
- **CSS3:** Diseño moderno con variables CSS, Flexbox, CSS Grid, animaciones fluidas y adaptación responsive.
- **JavaScript (ES6+):** Lectura y parseo personalizado de CSV desde Google Sheets, manejo del DOM, filtrado dinámico, `localStorage` y generación de enlaces de WhatsApp.
- **Google Sheets API (CSV):** Backend ligero y gratuito para la gestión de inventario sin necesidad de servidor.

---

## 📁 Estructura del Proyecto

```text
tercer-tiempo-tienda/
├── index.html          # Página de inicio con vitrina rotativa de productos
├── catalogo.html       # Catálogo completo con buscador, filtros y ordenamiento
├── como-comprar.html   # Guía paso a paso del proceso de compra y envíos
├── contacto.html       # Canales de atención directa (WhatsApp e Instagram)
├── css/
│   └── estilos.css     # Estilos generales, animaciones y diseño responsive
├── js/
│   └── app.js          # Lógica del carrito, lectura de Google Sheets y filtros
└── img/                # Recursos gráficos, logos e imágenes de productos
