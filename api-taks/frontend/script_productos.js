const listaProductos = document.getElementById("listaProductos");
const btnGuardarProd = document.getElementById("btnGuardarProd");
const nombreProd = document.getElementById("nombreProd");
const precioProd = document.getElementById("precioProd");
const stockProd = document.getElementById("stockProd");
const categoriaProd = document.getElementById("categoriaProd");

let productoEditando = null;

async function cargarCategorias() {
  const res = await fetch("http://127.0.0.1:5000/api/categorias");
  const categorias = await res.json();
  categoriaProd.innerHTML = "";
  categorias.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.nombre;
    categoriaProd.appendChild(opt);
  });
}

async function cargarProductos() {
  const res = await fetch("http://127.0.0.1:5000/api/productos");
  const productos = await res.json();

  listaProductos.innerHTML = "";
  productos.forEach(p => {
    const div = document.createElement("div");
    div.className = "tarea";
    div.innerHTML = `
      <div>
        <strong>${p.nombre}</strong><br>
        <small>Precio: $${p.precio}</small><br>
        <small>Stock: ${p.stock}</small><br>
        <small>Categoría ID: ${p.categoria_id}</small>
      </div>
      <div class="acciones">
        <button onclick="editarProducto(${p.id}, '${p.nombre}', ${p.precio}, ${p.stock}, ${p.categoria_id})">Editar</button>
        <button class="eliminar" onclick="eliminarProducto(${p.id})">Eliminar</button>
      </div>
    `;
    listaProductos.appendChild(div);
  });
}

btnGuardarProd.addEventListener("click", async () => {
  const data = {
    nombre: nombreProd.value.trim(),
    precio: parseFloat(precioProd.value),
    stock: parseInt(stockProd.value),
    categoria_id: parseInt(categoriaProd.value)
  };

  if (!data.nombre || !data.precio || !data.stock || !data.categoria_id) {
    alert("Completa todos los campos");
    return;
  }

  if (productoEditando) {
    await fetch(`http://127.0.0.1:5000/api/productos/${productoEditando}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    productoEditando = null;
    btnGuardarProd.textContent = "Guardar Producto";
  } else {
    await fetch("http://127.0.0.1:5000/api/productos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
  }

  nombreProd.value = "";
  precioProd.value = "";
  stockProd.value = "";
  cargarProductos();
});

function editarProducto(id, nombre, precio, stock, categoria) {
  nombreProd.value = nombre;
  precioProd.value = precio;
  stockProd.value = stock;
  categoriaProd.value = categoria;
  productoEditando = id;
  btnGuardarProd.textContent = "Actualizar Producto";
}

async function eliminarProducto(id) {
  if (confirm("¿Eliminar producto?")) {
    await fetch(`http://127.0.0.1:5000/api/productos/${id}`, { method: "DELETE" });
    cargarProductos();
  }
}

cargarCategorias();
cargarProductos();
