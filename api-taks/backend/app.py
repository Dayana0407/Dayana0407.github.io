from flask import Flask, jsonify, request
from flask_cors import CORS
import json, os

app = Flask(__name__)
CORS(app)

# ======================================================
#   FUNCIONES PARA LEER / GUARDAR JSON
# ======================================================

def leer_json(ruta):
    if not os.path.exists(ruta):
        with open(ruta, "w") as f:
            json.dump([], f, indent=4)
    with open(ruta, "r") as f:
        return json.load(f)

def guardar_json(ruta, data):
    with open(ruta, "w") as f:
        json.dump(data, f, indent=4)

# ======================================================
#   RUTAS DE ARCHIVOS
# ======================================================

CATEGORIAS_PATH = "E:/garcia_baicue/api-taks/backend/db_categorias.json"
PRODUCTOS_PATH = "E:/garcia_baicue/api-taks/backend/db_productos.json"      # ARREGLADO
VENTAS_PATH = "E:/garcia_baicue/api-taks/backend/db_ventas.json"
CARRITO_PATH = "E:/garcia_baicue/api-taks/backend/db_carrito.json"



# ======================================================
#   CATEGORÍAS
# ======================================================

@app.route("/api/categorias", methods=["GET"])
def get_categorias():
    return jsonify(leer_json(CATEGORIAS_PATH)), 200

@app.route("/api/categorias", methods=["POST"])
def post_categoria():
    datos = request.get_json()
    if not datos or "nombre" not in datos:
        return jsonify({"error": "Falta el campo nombre"}), 400

    categorias = leer_json(CATEGORIAS_PATH)
    nueva = {"id": len(categorias) + 1, "nombre": datos["nombre"]}
    categorias.append(nueva)
    guardar_json(CATEGORIAS_PATH, categorias)
    return jsonify(nueva), 201

@app.route("/api/categorias/<int:id_cat>", methods=["PUT"])
def put_categoria(id_cat):
    categorias = leer_json(CATEGORIAS_PATH)
    cat = next((c for c in categorias if c["id"] == id_cat), None)
    if not cat:
        return jsonify({"error": "Categoría no encontrada"}), 404

    datos = request.get_json()
    cat["nombre"] = datos.get("nombre", cat["nombre"])
    guardar_json(CATEGORIAS_PATH, categorias)
    return jsonify(cat), 200

@app.route("/api/categorias/<int:id_cat>", methods=["DELETE"])
def delete_categoria(id_cat):
    categorias = leer_json(CATEGORIAS_PATH)
    categorias = [c for c in categorias if c["id"] != id_cat]

    for i, c in enumerate(categorias, start=1):
        c["id"] = i

    guardar_json(CATEGORIAS_PATH, categorias)
    return jsonify({"mensaje": "Categoría eliminada"}), 200



# ======================================================
#   PRODUCTOS
# ======================================================

@app.route("/api/productos", methods=["GET"])
def get_productos():
    return jsonify(leer_json(PRODUCTOS_PATH)), 200

@app.route("/api/productos", methods=["POST"])
def post_producto():
    datos = request.get_json()
    if not datos or "nombre" not in datos or "precio" not in datos or "stock" not in datos or "categoria_id" not in datos:
        return jsonify({"error": "Campos incompletos"}), 400

    productos = leer_json(PRODUCTOS_PATH)
    nuevo = {
        "id": len(productos) + 1,
        "nombre": datos["nombre"],
        "precio": float(datos["precio"]),
        "stock": int(datos["stock"]),
        "categoria_id": int(datos["categoria_id"])
    }
    productos.append(nuevo)
    guardar_json(PRODUCTOS_PATH, productos)
    return jsonify(nuevo), 201

@app.route("/api/productos/<int:id_prod>", methods=["PUT"])
def put_producto(id_prod):
    productos = leer_json(PRODUCTOS_PATH)
    prod = next((p for p in productos if p["id"] == id_prod), None)

    if not prod:
        return jsonify({"error": "Producto no encontrado"}), 404

    datos = request.get_json()
    prod["nombre"] = datos.get("nombre", prod["nombre"])
    prod["precio"] = float(datos.get("precio", prod["precio"]))
    prod["stock"] = int(datos.get("stock", prod["stock"]))
    prod["categoria_id"] = int(datos.get("categoria_id", prod["categoria_id"]))

    guardar_json(PRODUCTOS_PATH, productos)
    return jsonify(prod), 200

@app.route("/api/productos/<int:id_prod>", methods=["DELETE"])
def delete_producto(id_prod):
    productos = leer_json(PRODUCTOS_PATH)
    productos = [p for p in productos if p["id"] != id_prod]

    for i, p in enumerate(productos, start=1):
        p["id"] = i

    guardar_json(PRODUCTOS_PATH, productos)
    return jsonify({"mensaje": "Producto eliminado"}), 200



# ======================================================
#   VENTAS
# ======================================================

@app.route("/api/ventas", methods=["GET"])
def get_ventas():
    return jsonify(leer_json(VENTAS_PATH)), 200

@app.route("/api/ventas", methods=["POST"])
def post_venta():
    datos = request.get_json()
    if not datos or "producto_id" not in datos or "cantidad" not in datos:
        return jsonify({"error": "Faltan datos"}), 400

    productos = leer_json(PRODUCTOS_PATH)
    producto = next((p for p in productos if p["id"] == datos["producto_id"]), None)

    if not producto:
        return jsonify({"error": "Producto no encontrado"}), 404

    if producto["stock"] < datos["cantidad"]:
        return jsonify({"error": "Stock insuficiente"}), 400

    producto["stock"] -= datos["cantidad"]
    guardar_json(PRODUCTOS_PATH, productos)

    ventas = leer_json(VENTAS_PATH)
    total = datos["cantidad"] * producto["precio"]

    nueva = {
        "id": len(ventas) + 1,
        "producto_id": producto["id"],
        "cantidad": datos["cantidad"],
        "total": total
    }

    ventas.append(nueva)
    guardar_json(VENTAS_PATH, ventas)
    return jsonify(nueva), 201



# ======================================================
#   CARRITO COMPLETO (GET - POST - PUT - DELETE)
# ======================================================

@app.route("/api/carrito", methods=["GET"])
def obtener_carrito():
    carrito = leer_json(CARRITO_PATH)
    productos = leer_json(PRODUCTOS_PATH)

    resultado = []

    for item in carrito:
        prod = next((p for p in productos if p["id"] == item["producto_id"]), None)
        if prod:
            resultado.append({
            "id": item["id"],
            "producto_id": item["producto_id"],
            "nombre": prod["nombre"],
            "precio": prod["precio"],
            "cantidad": item["cantidad"]
})


    return jsonify(resultado), 200



@app.route("/api/carrito", methods=["POST"])
def agregar_carrito():
    datos = request.get_json()
    if not datos or "producto_id" not in datos or "cantidad" not in datos:
        return jsonify({"error": "Faltan datos"}), 400

    carrito = leer_json(CARRITO_PATH)

    existente = next((item for item in carrito if item["producto_id"] == datos["producto_id"]), None)

    if existente:
        existente["cantidad"] += datos["cantidad"]
    else:
        nuevo = {
            "id": len(carrito) + 1,
            "producto_id": datos["producto_id"],
            "cantidad": datos["cantidad"]
        }
        carrito.append(nuevo)

    guardar_json(CARRITO_PATH, carrito)
    return jsonify({"mensaje": "Producto agregado al carrito"}), 201



@app.route("/api/carrito/<int:item_id>", methods=["PUT"])
def actualizar_carrito(item_id):
    datos = request.get_json()
    if "cantidad" not in datos:
        return jsonify({"error": "Falta campo cantidad"}), 400

    carrito = leer_json(CARRITO_PATH)
    item = next((i for i in carrito if i["id"] == item_id), None)

    if not item:
        return jsonify({"error": "Item no encontrado"}), 404

    item["cantidad"] = datos["cantidad"]

    guardar_json(CARRITO_PATH, carrito)
    return jsonify({"mensaje": "Cantidad actualizada"}), 200



@app.route("/api/carrito/<int:item_id>", methods=["DELETE"])
def eliminar_carrito(item_id):
    carrito = leer_json(CARRITO_PATH)
    carrito = [item for item in carrito if item["id"] != item_id]

    for i, item in enumerate(carrito, start=1):
        item["id"] = i

    guardar_json(CARRITO_PATH, carrito)
    return jsonify({"mensaje": "Producto eliminado del carrito"}), 200



# ======================================================
#   INICIO
# ======================================================

if __name__ == "__main__":
    app.run(debug=True)
