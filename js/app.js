/* Simplicity Records — tienda (catálogo, carrito y consentimiento de cookies)
 *
 * Para cambiar datos de contacto o productos, edita solo los bloques
 * TIENDA y PRODUCTOS de abajo.
 */

const TIENDA = {
  email: "pedidos@simplicityrecords.es", // ← cambia por el correo real de pedidos
  moneda: "EUR",
};

/* tipo: "vinilo" | "cd" | "merch"
 * stock: unidades disponibles (0 = agotado)
 * tallas: solo para merch textil
 * color: color de la etiqueta / portada generada
 * preventa: texto con la fecha prevista de envío, o null */
const PRODUCTOS = [
  { id: "lp-islas",    tipo: "vinilo", artista: "Marea Alta",     titulo: "Islas de Sal",        formato: "LP vinilo 180 g · edición limitada", precio: 27.0, stock: 40, color: "#c8a765", preventa: null },
  { id: "lp-noche",    tipo: "vinilo", artista: "Lúa Verde",      titulo: "Noche Atlántica",     formato: "LP vinilo color + descarga digital", precio: 29.0, stock: 0,  color: "#5f8f7a", preventa: null },
  { id: "lp-calima",   tipo: "vinilo", artista: "Los del Risco",  titulo: "Calima",              formato: "LP vinilo 140 g",                    precio: 24.0, stock: 25, color: "#b5653d", preventa: "Envío previsto: marzo 2027" },
  { id: "cd-islas",    tipo: "cd",     artista: "Marea Alta",     titulo: "Islas de Sal",        formato: "CD digipack",                        precio: 12.0, stock: 60, color: "#c8a765", preventa: null },
  { id: "cd-volcan",   tipo: "cd",     artista: "Daniela Roque",  titulo: "Volcán",              formato: "CD + libreto 16 páginas",            precio: 13.5, stock: 35, color: "#8a3b3b", preventa: null },
  { id: "tee-logo",    tipo: "merch",  artista: "Simplicity Records", titulo: "Camiseta Logo",   formato: "Algodón orgánico · negra",           precio: 22.0, stock: 50, color: "#c8a765", tallas: ["S", "M", "L", "XL"], preventa: null },
  { id: "tee-marea",   tipo: "merch",  artista: "Marea Alta",     titulo: "Camiseta Tour 2026",  formato: "Algodón · arena",                    precio: 24.0, stock: 30, color: "#d9c7a3", tallas: ["S", "M", "L", "XL"], preventa: null },
  { id: "tote",        tipo: "merch",  artista: "Simplicity Records", titulo: "Tote bag",        formato: "Lona natural 38×42 cm",              precio: 14.0, stock: 45, color: "#e8dfcc", preventa: null },
];

const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: TIENDA.moneda });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- Catálogo ---------- */
function portada(p) {
  if (p.tipo === "merch") {
    return `<div class="cover" style="background:${p.color}"><div class="tee">${p.titulo}</div></div>`;
  }
  const cd = p.tipo === "cd" ? " cd" : "";
  return `<div class="cover" style="background:linear-gradient(135deg, ${p.color}33, #0d0d0d 70%)">
      <div class="disc${cd}" style="--label:${p.color}"></div></div>`;
}

function tarjeta(p) {
  const agotado = p.stock <= 0;
  const badge = agotado ? "Agotado" : p.preventa ? "Preventa" : p.tipo === "cd" ? "CD" : p.tipo === "vinilo" ? "Vinilo" : "Merch";
  const tallas = p.tallas
    ? `<label class="sr-only" for="talla-${p.id}">Talla</label>
       <select id="talla-${p.id}" aria-label="Talla">${p.tallas.map((t) => `<option>${t}</option>`).join("")}</select>`
    : "";
  return `<article class="card" data-tipo="${p.tipo}">
    <div style="position:relative">${portada(p)}<span class="badge">${badge}</span></div>
    <div class="card-body">
      <div class="card-artist">${p.artista}</div>
      <h3 class="card-title">${p.titulo}</h3>
      <div class="card-meta">${p.formato}</div>
      ${p.preventa ? `<div class="card-meta" style="color:var(--gold)">${p.preventa}</div>` : ""}
      <div class="card-foot">
        <span class="price">${eur.format(p.precio)}</span>
        ${tallas}
        <button class="btn add" data-id="${p.id}" ${agotado ? "disabled" : ""}>${agotado ? "Agotado" : "Añadir"}</button>
      </div>
    </div>
  </article>`;
}

function pintarCatalogo() {
  const grid = $("#grid");
  if (!grid) return;
  grid.innerHTML = PRODUCTOS.map(tarjeta).join("");

  $$(".filter").forEach((b) =>
    b.addEventListener("click", () => {
      $$(".filter").forEach((x) => x.setAttribute("aria-pressed", "false"));
      b.setAttribute("aria-pressed", "true");
      const f = b.dataset.filter;
      $$(".card", grid).forEach((c) => (c.hidden = f !== "todo" && c.dataset.tipo !== f));
    })
  );

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".add");
    if (!btn) return;
    const p = PRODUCTOS.find((x) => x.id === btn.dataset.id);
    const talla = p.tallas ? $(`#talla-${p.id}`).value : null;
    anadir(p, talla);
  });
}

/* ---------- Carrito (localStorage: técnico, no requiere consentimiento) ---------- */
const CLAVE_CARRITO = "sr_carrito";
let carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO) || "[]");

function guardar() {
  localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  pintarCarrito();
}

function anadir(p, talla) {
  const key = talla ? `${p.id}:${talla}` : p.id;
  const linea = carrito.find((l) => l.key === key);
  const enCarrito = linea ? linea.qty : 0;
  if (enCarrito >= p.stock) return aviso("No hay más unidades disponibles");
  if (linea) linea.qty++;
  else carrito.push({ key, id: p.id, talla, qty: 1 });
  guardar();
  aviso(`${p.titulo} añadido al carrito`);
}

function lineasValidas() {
  return carrito
    .map((l) => ({ ...l, p: PRODUCTOS.find((x) => x.id === l.id) }))
    .filter((l) => l.p);
}

function pintarCarrito() {
  const lineas = lineasValidas();
  const n = lineas.reduce((s, l) => s + l.qty, 0);
  $$(".cart-count").forEach((el) => (el.textContent = n));

  const lista = $("#cart-items");
  if (!lista) return;
  if (!lineas.length) {
    lista.innerHTML = `<p class="cart-empty">Tu carrito está vacío.</p>`;
  } else {
    lista.innerHTML = lineas
      .map(
        (l) => `<div class="line">
        <div>
          <div class="line-title">${l.p.titulo}${l.talla ? ` · Talla ${l.talla}` : ""}</div>
          <div class="line-sub">${l.p.artista} · ${l.p.formato}</div>
        </div>
        <div class="price">${eur.format(l.p.precio * l.qty)}</div>
        <div class="qty" role="group" aria-label="Cantidad">
          <button data-op="-" data-key="${l.key}" aria-label="Quitar uno">−</button>
          <span>${l.qty}</span>
          <button data-op="+" data-key="${l.key}" aria-label="Añadir uno">+</button>
        </div>
        <button class="remove" data-op="x" data-key="${l.key}">Eliminar</button>
      </div>`
      )
      .join("");
  }
  const subtotal = lineas.reduce((s, l) => s + l.p.precio * l.qty, 0);
  $("#subtotal").textContent = eur.format(subtotal);
  $("#checkout").disabled = !lineas.length;
}

function abrirCarrito(abrir = true) {
  $("#drawer").classList.toggle("open", abrir);
  $("#overlay").classList.toggle("open", abrir);
  $("#drawer").setAttribute("aria-hidden", String(!abrir));
  if (abrir) $("#cerrar-carrito").focus();
}

function initCarrito() {
  $$(".cart-btn").forEach((b) => b.addEventListener("click", () => abrirCarrito(true)));
  $("#cerrar-carrito").addEventListener("click", () => abrirCarrito(false));
  $("#overlay").addEventListener("click", () => abrirCarrito(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && abrirCarrito(false));

  $("#cart-items").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-op]");
    if (!b) return;
    const l = carrito.find((x) => x.key === b.dataset.key);
    const p = PRODUCTOS.find((x) => x.id === l.id);
    if (b.dataset.op === "+") {
      if (l.qty >= p.stock) return aviso("No hay más unidades disponibles");
      l.qty++;
    }
    if (b.dataset.op === "-") l.qty--;
    if (b.dataset.op === "x" || l.qty <= 0) carrito = carrito.filter((x) => x !== l);
    guardar();
  });

  $("#checkout").addEventListener("click", () => {
    if (!$("#acepto").checked) {
      aviso("Acepta las condiciones de venta para continuar");
      $("#acepto").focus();
      return;
    }
    const lineas = lineasValidas();
    const subtotal = lineas.reduce((s, l) => s + l.p.precio * l.qty, 0);
    const cuerpo = [
      "Hola, quiero hacer este pedido:",
      "",
      ...lineas.map((l) => `- ${l.qty} × ${l.p.artista} – ${l.p.titulo} (${l.p.formato}${l.talla ? `, talla ${l.talla}` : ""}) — ${eur.format(l.p.precio * l.qty)}`),
      "",
      `Subtotal: ${eur.format(subtotal)} (sin gastos de envío)`,
      "",
      "Nombre:",
      "Dirección de envío completa:",
      "Teléfono:",
      "",
      "He leído y acepto las Condiciones de venta y la Política de privacidad.",
    ].join("\n");
    location.href = `mailto:${TIENDA.email}?subject=${encodeURIComponent("Pedido web Simplicity Records")}&body=${encodeURIComponent(cuerpo)}`;
  });

  pintarCarrito();
}

/* ---------- Aviso breve ---------- */
let tAviso;
function aviso(txt) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = txt;
  t.classList.add("show");
  clearTimeout(tAviso);
  tAviso = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- Consentimiento de cookies ----------
 * La web solo usa almacenamiento técnico. Si en el futuro añades analítica
 * o píxeles publicitarios, cárgalos SOLO dentro de cargarOpcionales() y
 * únicamente con la categoría correspondiente aceptada. */
const CLAVE_CONSENT = "sr_consentimiento";
const VERSION_CONSENT = 1;

function leerConsentimiento() {
  try {
    const c = JSON.parse(localStorage.getItem(CLAVE_CONSENT));
    return c && c.v === VERSION_CONSENT ? c : null;
  } catch {
    return null;
  }
}

function guardarConsentimiento(analitica, marketing) {
  const c = { v: VERSION_CONSENT, analitica, marketing, fecha: new Date().toISOString() };
  localStorage.setItem(CLAVE_CONSENT, JSON.stringify(c));
  $("#cookie-banner").classList.remove("show");
  cargarOpcionales(c);
}

function cargarOpcionales(c) {
  if (c.analitica) {
    /* Aquí iría el script de analítica (p. ej. GA4) cuando se configure. */
  }
  if (c.marketing) {
    /* Aquí irían píxeles publicitarios (Meta, TikTok…) cuando se configuren. */
  }
}

function initCookies() {
  const banner = $("#cookie-banner");
  if (!banner) return;
  const actual = leerConsentimiento();
  if (actual) cargarOpcionales(actual);
  else banner.classList.add("show");

  $("#ck-aceptar").addEventListener("click", () => guardarConsentimiento(true, true));
  $("#ck-rechazar").addEventListener("click", () => guardarConsentimiento(false, false));
  $("#ck-config").addEventListener("click", () => $("#cookie-prefs").classList.toggle("show"));
  $("#ck-guardar").addEventListener("click", () =>
    guardarConsentimiento($("#ck-analitica").checked, $("#ck-marketing").checked)
  );
  $$(".abrir-cookies").forEach((b) =>
    b.addEventListener("click", () => {
      const c = leerConsentimiento();
      $("#ck-analitica").checked = !!(c && c.analitica);
      $("#ck-marketing").checked = !!(c && c.marketing);
      $("#cookie-prefs").classList.add("show");
      banner.classList.add("show");
    })
  );
}

/* ---------- Arranque ---------- */
document.addEventListener("DOMContentLoaded", () => {
  pintarCatalogo();
  initCarrito();
  initCookies();
  const y = $("#year");
  if (y) y.textContent = new Date().getFullYear();
});
