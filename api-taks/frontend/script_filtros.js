const filtroCategoria = document.getElementById("filtroCategoria");
const resultadoFiltro = document.getElementById("resultadoFiltro");

async function cargarCategorias() {
  const res = await fetch("http://127.0.0.1:5000/api/categorias");
  const categorias = await res.json();
  filtroCategoria.innerHTML = "<option value=''>Seleccione una categoría</option>";
  categorias.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.nombre;
    filtroCategoria.appendChild(opt);
  });
}

async function filtrarProductos() {
  const categoriaId = filtroCategoria.value;
  const res = await fetch("http://127.0.0.1:5000/api/productos");
  const productos = await res.json();

  const filtrados = categoriaId ? productos.filter(p => p.categoria_id == categoriaId) : productos;

  resultadoFiltro.innerHTML = "";
  filtrados.forEach(p => {
    const div = document.createElement("div");
    div.className = "tarea";
    div.innerHTML = `<strong>${p.nombre}</strong><br>Precio: $${p.precio} | Stock: ${p.stock}`;
    resultadoFiltro.appendChild(div);
  });
}

filtroCategoria.addEventListener("change", filtrarProductos);
cargarCategorias();
filtrarProductos();
