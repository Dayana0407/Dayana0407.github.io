const API = "http://127.0.0.1:5000/api/carrito";

// ======================
//  Cargar carrito
// ======================
async function cargarCarrito() {
  const res = await fetch(API);
  const carrito = await res.json();

  const cont = document.getElementById("carritoLista");
  cont.innerHTML = "";

  let totalGeneral = 0;

  carrito.forEach(item => {

    // Asegurar que precio exista
    const precio = item.precio ? item.precio : item.producto?.precio;

    totalGeneral += precio * item.cantidad;

    cont.innerHTML += `
      <div class="item-carrito">
        
        <div class="item-info">
          <h3>${item.nombre}</h3>
          <p>Precio: $${precio}</p>
          <p>Cantidad: ${item.cantidad}</p>
        </div>

        <div class="controles">
          <button onclick="cambiarCantidad(${item.id}, ${item.cantidad - 1})">-</button>
          <button onclick="cambiarCantidad(${item.id}, ${item.cantidad + 1})">+</button>
          <button class="btn-eliminar" onclick="eliminarItem(${item.id})">Eliminar</button>
        </div>
      </div>
    `;
  });

  document.getElementById("totalCarrito").textContent = totalGeneral.toFixed(2);
}

// ======================
//  Cambiar cantidad
// ======================
async function cambiarCantidad(id, nuevaCantidad) {
  if (nuevaCantidad < 1) return;

  await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cantidad: nuevaCantidad })
  });

  cargarCarrito();
}

// ======================
//  Eliminar item
// ======================
async function eliminarItem(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  cargarCarrito();
}

cargarCarrito();
