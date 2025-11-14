const productoVenta = document.getElementById("productoVenta");
const cantidadVenta = document.getElementById("cantidadVenta");
const btnRegistrarVenta = document.getElementById("btnRegistrarVenta");
const listaVentas = document.getElementById("listaVentas");

async function cargarProductos() {
  const res = await fetch("http://127.0.0.1:5000/api/productos");
  const productos = await res.json();
  productoVenta.innerHTML = "";
  productos.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.nombre} (Stock: ${p.stock})`;
    productoVenta.appendChild(opt);
  });
}

async function cargarVentas() {
  const res = await fetch("http://127.0.0.1:5000/api/ventas");
  const ventas = await res.json();

  listaVentas.innerHTML = "";
  ventas.forEach(v => {
    const div = document.createElement("div");
    div.className = "tarea";
    div.innerHTML = `
      <div>
        <strong>Venta #${v.id}</strong><br>
        Producto ID: ${v.producto_id}<br>
        Cantidad: ${v.cantidad}<br>
        Total: $${v.total.toFixed(2)}
      </div>
    `;
    listaVentas.appendChild(div);
  });
}

btnRegistrarVenta.addEventListener("click", async () => {
  const data = {
    producto_id: parseInt(productoVenta.value),
    cantidad: parseInt(cantidadVenta.value)
  };

  if (!data.producto_id || !data.cantidad) {
    alert("Completa todos los campos");
    return;
  }

  const res = await fetch("http://127.0.0.1:5000/api/ventas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!res.ok) {
    const error = await res.json();
    alert(error.error || "Error al registrar venta");
    return;
  }

  cantidadVenta.value = "";
  await cargarProductos();
  await cargarVentas();
});

cargarProductos();
cargarVentas();
