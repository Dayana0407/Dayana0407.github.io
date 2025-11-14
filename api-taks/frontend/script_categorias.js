// frontend/script_categorias.js

const listaCategorias = document.getElementById("listaCategorias");
const btnGuardarCategoria = document.getElementById("btnGuardarCategoria");
const nombreCategoria = document.getElementById("nombreCategoria");

let categoriaEditando = null;
const API = "http://127.0.0.1:5000/api/categorias";

// Carga todas las categorías y renderiza
async function cargarCategorias() {
  try {
    const res = await fetch(API);
    if (!res.ok) throw new Error("Error al obtener categorías");
    const categorias = await res.json();

    listaCategorias.innerHTML = "";
    categorias.forEach(c => {
      const div = document.createElement("div");
      div.className = "tarea";

      const info = document.createElement("div");
      info.innerHTML = `<strong>${escapeHtml(c.nombre)}</strong>`;

      const acciones = document.createElement("div");
      acciones.className = "acciones";

      const btnEditar = document.createElement("button");
      btnEditar.textContent = "Editar";
      btnEditar.addEventListener("click", () => editarCategoria(c.id, c.nombre));

      const btnEliminar = document.createElement("button");
      btnEliminar.textContent = "Eliminar";
      btnEliminar.className = "eliminar";
      btnEliminar.addEventListener("click", () => eliminarCategoria(c.id));

      acciones.appendChild(btnEditar);
      acciones.appendChild(btnEliminar);

      div.appendChild(info);
      div.appendChild(acciones);
      listaCategorias.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    alert("No se pudo cargar las categorías. Revisa la consola.");
  }
}

// Guardar o actualizar categoría
btnGuardarCategoria.addEventListener("click", async () => {
  const nombre = nombreCategoria.value.trim();
  if (!nombre) {
    alert("Ingresa un nombre de categoría");
    return;
  }

  try {
    if (categoriaEditando) {
      // actualizar
      const res = await fetch(`${API}/${categoriaEditando}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre })
      });
      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "Error al actualizar");
      }
      categoriaEditando = null;
      btnGuardarCategoria.textContent = "Guardar Categoría";
    } else {
      // crear
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre })
      });
      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.error || "Error al crear");
      }
    }

    nombreCategoria.value = "";
    await cargarCategorias();
  } catch (err) {
    console.error(err);
    alert(err.message || "Error en la operación");
  }
});

// Preparar formulario para editar
function editarCategoria(id, nombre) {
  nombreCategoria.value = nombre;
  categoriaEditando = id;
  btnGuardarCategoria.textContent = "Actualizar Categoría";
}

// Eliminar categoría
async function eliminarCategoria(id) {
  if (!confirm("¿Deseas eliminar esta categoría?")) return;
  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const e = await res.json();
      throw new Error(e.error || "Error al eliminar");
    }
    // si se elimina correctamente, recargar
    await cargarCategorias();
  } catch (err) {
    console.error(err);
    alert(err.message || "No se pudo eliminar la categoría");
  }
}

// Helper para escapar texto y evitar problemas con HTML
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return String(text).replace(/[&<>"']/g, m => map[m]);
}

// Cargar al inicio
cargarCategorias();
