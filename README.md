# Directorio de Usuarios - CRUD con API REST

Aplicación web desarrollada en HTML5, CSS3 y JavaScript puro (*Vanilla JS*) que consume la API REST pública **JSONPlaceholder** mediante `fetch()` e implementa las cuatro operaciones fundamentales de un **CRUD** (**C**reate, **R**ead, **U**pdate, **D**elete) con actualización dinámica del DOM y persistencia local mediante `localStorage`.

---

## Actividad

El objetivo de esta práctica es implementar una interfaz cliente capaz de interactuar de forma asíncrona con un servicio RESTful sin recargar la página, verificando el tráfico HTTP (`GET`, `POST`, `PUT`, `DELETE`), códigos de estado (`200`, `201`, `204`) y manejo de errores mediante las herramientas de desarrollo del navegador (*DevTools: Console y Network*).

### Funcionalidades implementadas
* **Consultar registros (`GET`):** Carga del listado general de usuarios al presionar **Cargar usuarios** y búsqueda individual por `ID`.
* **Crear registros (`POST`):** Formulario para registrar nuevos usuarios, enviando la petición en formato JSON y añadiéndolos ordenados por `ID`.
* **Actualizar registros (`PUT`):** Precarga de datos existentes en el formulario para editar y actualizar la información en tiempo real.
* **Eliminar registros (`DELETE`):** Eliminación de registros previa confirmación, actualizando el contador y la vista inmediatamente.
* **Persistencia local (`localStorage`):** Conserva los cambios realizados en la sesión aunque se limpie la vista o se vuelva a cargar.

---

## 📁 Estructura del proyecto

```text
api-crud/
├── css/
│   └── estilos.css      # Estilos responsivos (Grid/Flexbox) y alertas visuales
├── js/
│   └── app.js           # Lógica CRUD con fetch(), async/await y localStorage
├── Dockerfile           # Configuración para empaquetar la aplicación en contenedor
├── index.html           # Estructura principal y formulario CRUD
└── README.md            # Documentación del proyecto
```

---

## 🐳 Despliegue con Docker y Docker Hub

Si aún no tienes tu `Dockerfile`, puedes usar esta configuración ligera basada en **Nginx** en la raíz del proyecto:

```dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/
COPY css/ /usr/share/nginx/html/css/
COPY js/ /usr/share/nginx/html/js/
EXPOSE 80
```

### 1. Construir la imagen Docker
Ubícate en la carpeta raíz donde se encuentra el `Dockerfile` y ejecuta:

```bash
docker build -t lacalderon7/crud-api-luis-calderon .
```

### 2. Iniciar sesión y subir la imagen a Docker Hub
Inicia sesión con tu cuenta de Docker Hub desde la terminal y sube la imagen generada:

```bash
docker login
docker push lacalderon7/crud-api-luis-calderon
```

### 3. Descargar la imagen desde Docker Hub y ejecutar el contenedor
Para descargar la imagen en cualquier equipo y levantar la aplicación en el puerto `8080`:
Link para descargar la imagen: **https://hub.docker.com/r/lacalderon7/crud-api-luis-calderon**
```bash
# Descargar la imagen
docker pull lacalderon7/crud-api-luis-calderon

# Ejecutar el contenedor en segundo plano
docker run -d -p 8080:80 lacalderon7/crud-api-luis-calderon
```

Una vez iniciado el contenedor, abre tu navegador en: **`http://localhost:8080`**
