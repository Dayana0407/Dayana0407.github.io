const API_URL = "http://127.0.0.1:5000/api";

// ───────── OBTENER Y MOSTRAR PRODUCTOS ─────────
async function cargarProductos() {
  const resp = await fetch(`${API_URL}/productos`);
  const productos = await resp.json();

  const cont = document.getElementById("productosContainer");
  cont.innerHTML = "";

  productos.forEach(prod => {
  const card = document.createElement("div");
  card.classList.add("card");

  card.innerHTML = `
    <h3>${prod.nombre}</h3>
    <p class="precio">$${prod.precio}</p>
    <p class="stock">Stock: ${prod.stock}</p>

    <button onclick="agregarCarrito(${prod.id})">
      Agregar al carrito 🛒
    </button>
  `;

    cont.appendChild(card);
  });
}


// ───────── AGREGAR AL CARRITO ─────────
async function agregarCarrito(id) {
  const resp = await fetch(`${API_URL}/carrito`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      producto_id: id,
      cantidad: 1
    })
  });

  const result = await resp.json();
  alert("Producto agregado al carrito 👍");
}




cargarProductos();
