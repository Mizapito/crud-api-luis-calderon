const url = "https://jsonplaceholder.typicode.com/users";
const CLAVE_STORAGE = "crud_usuarios_locales_v1";

// Estado local sincronizado con localStorage
let usuariosLocales = [];

// Referencias DOM - Controles y listado
const botonCargar = document.querySelector("#btnCargar");
const botonLimpiar = document.querySelector("#btnLimpiar");
const botonBuscar = document.querySelector("#btnBuscar");
const inputId = document.querySelector("#idUsuario");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const mensajeEstado = document.querySelector("#mensajeEstado");

// Referencias DOM - Formulario CRUD
const formUsuario = document.querySelector("#formUsuario");
const tituloFormulario = document.querySelector("#tituloFormulario");
const inputIdEditar = document.querySelector("#usuarioIdEditar");
const inputNombre = document.querySelector("#nombre");
const inputUsername = document.querySelector("#username");
const inputEmail = document.querySelector("#email");
const inputTelefono = document.querySelector("#telefono");
const inputCiudad = document.querySelector("#ciudad");
const inputWebsite = document.querySelector("#website");
const btnGuardar = document.querySelector("#btnGuardar");
const btnCancelarEdicion = document.querySelector("#btnCancelarEdicion");

// Eventos (solo carga cuando se hace clic en #btnCargar)
botonCargar.addEventListener("click", cargarUsuarios);
botonLimpiar.addEventListener("click", limpiarResultados);
botonBuscar.addEventListener("click", buscarUsuarioPorId);
formUsuario.addEventListener("submit", manejarEnvioFormulario);
btnCancelarEdicion.addEventListener("click", resetearFormulario);

/**
 * Guarda el estado actual en localStorage
 */
function guardarEnStorage() {
  localStorage.setItem(CLAVE_STORAGE, JSON.stringify(usuariosLocales));
}

/**
 * Lee el estado guardado en localStorage
 */
function leerDesdeStorage() {
  const guardado = localStorage.getItem(CLAVE_STORAGE);
  return guardado ? JSON.parse(guardado) : null;
}

/**
 * Muestra alertas temporales de éxito o error
 */
function mostrarMensaje(texto, tipo = "exito") {
  mensajeEstado.textContent = texto;
  mensajeEstado.className = `mensaje ${tipo}`;

  clearTimeout(mensajeEstado.temporizador);
  mensajeEstado.temporizador = setTimeout(() => {
    mensajeEstado.classList.add("oculto");
  }, 4500);
}

/**
 * Renderiza dinámicamente las tarjetas de usuarios ordenadas por ID (ascendente)
 */
function mostrarUsuarios(datos) {
  contenedor.innerHTML = "";

  const ordenados = [...datos].sort((a, b) => Number(a.id) - Number(b.id));
  totalUsuarios.textContent = `Total de usuarios: ${ordenados.length}`;

  if (ordenados.length === 0) {
    contenedor.innerHTML = "<p>No hay usuarios para mostrar.</p>";
    return;
  }

  ordenados.forEach((usuario) => {
    const tarjeta = document.createElement("article");
    const ciudad = usuario.address?.city || "No especificada";
    const sitio = usuario.website || "ejemplo.com";

    tarjeta.innerHTML = `
      <div>
        <h2>${usuario.name}</h2>
        <p><strong>ID:</strong> ${usuario.id}</p>
        <p><strong>Usuario:</strong> ${usuario.username}</p>
        <p><strong>Email:</strong> ${usuario.email}</p>
        <p><strong>Teléfono:</strong> ${usuario.phone}</p>
        <p><strong>Ciudad:</strong> ${ciudad}</p>
        <a href="https://${sitio.replace(/^https?:\/\//, "")}" target="_blank" rel="noopener noreferrer">
          Visitar sitio
        </a>
      </div>
      <div class="acciones-tarjeta">
        <button type="button" class="btn-editar" data-id="${usuario.id}">Editar</button>
        <button type="button" class="btn-eliminar" data-id="${usuario.id}">Eliminar</button>
      </div>
    `;

    tarjeta.querySelector(".btn-editar").addEventListener("click", () => cargarUsuarioEnFormulario(usuario));
    tarjeta.querySelector(".btn-eliminar").addEventListener("click", () => eliminarUsuario(usuario.id));

    contenedor.appendChild(tarjeta);
  });
}

/**
 * READ: Carga usuarios desde localStorage si ya existen; si no, los trae de la API (GET)
 */
async function cargarUsuarios() {
  const existentes = leerDesdeStorage();
  if (existentes && existentes.length > 0) {
    usuariosLocales = existentes;
    console.log("[STORAGE] Usuarios cargados desde localStorage:", usuariosLocales);
    mostrarUsuarios(usuariosLocales);
    mostrarMensaje("Usuarios cargados con tus cambios guardados.", "exito");
    return;
  }

  totalUsuarios.textContent = "Cargando usuarios...";
  contenedor.innerHTML = "";

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    console.log("[GET] Usuarios obtenidos:", datos);

    usuariosLocales = datos;
    guardarEnStorage();
    mostrarUsuarios(usuariosLocales);
    mostrarMensaje("Usuarios cargados correctamente desde la API.", "exito");
  } catch (error) {
    console.error("[GET] Error al consumir la API:", error);
    totalUsuarios.textContent = "";
    contenedor.innerHTML = "<p>No fue posible cargar los usuarios.</p>";
    mostrarMensaje(`Error al cargar usuarios: ${error.message}`, "error");
  }
}

/**
 * READ: Buscar un usuario específico por ID
 */
async function buscarUsuarioPorId() {
  const id = Number(inputId.value.trim());

  if (!id || id < 1) {
    mostrarMensaje("Ingrese un ID numérico válido.", "error");
    return;
  }

  if (usuariosLocales.length === 0) {
    const existentes = leerDesdeStorage();
    if (existentes) usuariosLocales = existentes;
  }

  const local = usuariosLocales.find((u) => Number(u.id) === id);
  if (local) {
    mostrarUsuarios([local]);
    mostrarMensaje(`Usuario #${id} encontrado.`, "exito");
    return;
  }

  totalUsuarios.textContent = "Buscando usuario...";
  contenedor.innerHTML = "";

  try {
    const respuesta = await fetch(`${url}/${id}`);
    if (!respuesta.ok) {
      throw new Error(`Usuario no encontrado (HTTP ${respuesta.status})`);
    }

    const usuario = await respuesta.json();
    console.log(`[GET] Usuario #${id}:`, usuario);

    mostrarUsuarios([usuario]);
    mostrarMensaje(`Usuario #${id} encontrado correctamente.`, "exito");
  } catch (error) {
    console.error("[GET] Error en búsqueda:", error);
    totalUsuarios.textContent = "Total de usuarios: 0";
    contenedor.innerHTML = "<p>No se encontró ningún usuario con ese ID.</p>";
    mostrarMensaje(error.message, "error");
  }
}

/**
 * Controlador del formulario: decide entre CREATE (POST) o UPDATE (PUT)
 */
async function manejarEnvioFormulario(evento) {
  evento.preventDefault();

  const idEditar = inputIdEditar.value;
  const datosUsuario = {
    name: inputNombre.value.trim(),
    username: inputUsername.value.trim(),
    email: inputEmail.value.trim(),
    phone: inputTelefono.value.trim(),
    address: {
      city: inputCiudad.value.trim()
    },
    website: inputWebsite.value.trim() || "ejemplo.com"
  };

  if (idEditar) {
    await actualizarUsuario(Number(idEditar), datosUsuario);
  } else {
    await crearUsuario(datosUsuario);
  }
}

/**
 * CREATE: Crear nuevo registro (POST), agregar al final según su ID y guardar en localStorage
 */
async function crearUsuario(nuevoUsuario) {
  btnGuardar.disabled = true;
  btnGuardar.textContent = "Guardando...";

  try {
    const respuesta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=UTF-8"
      },
      body: JSON.stringify(nuevoUsuario)
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP al crear: ${respuesta.status}`);
    }

    const usuarioCreado = await respuesta.json();
    console.log("[POST] Respuesta de la API:", usuarioCreado);

    if (usuariosLocales.length === 0) {
      const existentes = leerDesdeStorage();
      if (existentes && existentes.length > 0) {
        usuariosLocales = existentes;
      } else {
        const resBase = await fetch(url);
        if (resBase.ok) {
          usuariosLocales = await resBase.json();
        }
      }
    }

    const maxId = usuariosLocales.reduce((max, u) => Math.max(max, Number(u.id) || 0), 10);
    usuarioCreado.id = maxId + 1;

    usuariosLocales.push(usuarioCreado);
    guardarEnStorage();
    mostrarUsuarios(usuariosLocales);
    resetearFormulario();
    mostrarMensaje(`Usuario "${usuarioCreado.name}" creado con ID #${usuarioCreado.id} al final.`, "exito");
  } catch (error) {
    console.error("[POST] Error al crear usuario:", error);
    mostrarMensaje(`No se pudo crear el usuario: ${error.message}`, "error");
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = "Guardar usuario";
  }
}

/**
 * Precarga los datos de un usuario en el formulario para editarlo
 */
function cargarUsuarioEnFormulario(usuario) {
  inputIdEditar.value = usuario.id;
  inputNombre.value = usuario.name;
  inputUsername.value = usuario.username;
  inputEmail.value = usuario.email;
  inputTelefono.value = usuario.phone;
  inputCiudad.value = usuario.address?.city || "";
  inputWebsite.value = usuario.website || "";

  tituloFormulario.textContent = `Editando usuario #${usuario.id}`;
  btnGuardar.textContent = "Actualizar usuario";
  btnCancelarEdicion.classList.remove("oculto");

  formUsuario.scrollIntoView({ behavior: "smooth" });
}

/**
 * UPDATE: Actualizar registro existente (PUT) y guardar en localStorage
 */
async function actualizarUsuario(id, datosActualizados) {
  btnGuardar.disabled = true;
  btnGuardar.textContent = "Actualizando...";

  try {
    const endpoint = id <= 10 ? `${url}/${id}` : `${url}/1`;

    const respuesta = await fetch(endpoint, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json; charset=UTF-8"
      },
      body: JSON.stringify({ id, ...datosActualizados })
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP al actualizar: ${respuesta.status}`);
    }

    const resultado = await respuesta.json();
    const usuarioActualizado = { ...resultado, id };
    console.log(`[PUT] Usuario #${id} actualizado:`, usuarioActualizado);

    usuariosLocales = usuariosLocales.map((u) =>
      Number(u.id) === id ? { ...u, ...datosActualizados, id } : u
    );

    guardarEnStorage();
    mostrarUsuarios(usuariosLocales);
    resetearFormulario();
    mostrarMensaje(`Usuario #${id} actualizado correctamente.`, "exito");
  } catch (error) {
    console.error("[PUT] Error al actualizar usuario:", error);
    mostrarMensaje(`No se pudo actualizar el usuario: ${error.message}`, "error");
  } finally {
    btnGuardar.disabled = false;
    btnGuardar.textContent = "Guardar usuario";
  }
}

/**
 * DELETE: Eliminar registro (DELETE) y guardar en localStorage
 */
async function eliminarUsuario(id) {
  const confirmar = confirm(`¿Seguro que deseas eliminar al usuario con ID #${id}?`);
  if (!confirmar) return;

  try {
    const respuesta = await fetch(`${url}/${id}`, {
      method: "DELETE"
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP al eliminar: ${respuesta.status}`);
    }

    console.log(`[DELETE] Usuario #${id} eliminado. Status HTTP:`, respuesta.status);

    usuariosLocales = usuariosLocales.filter((u) => Number(u.id) !== Number(id));
    guardarEnStorage();
    mostrarUsuarios(usuariosLocales);

    if (Number(inputIdEditar.value) === Number(id)) {
      resetearFormulario();
    }

    mostrarMensaje(`Usuario #${id} eliminado correctamente.`, "exito");
  } catch (error) {
    console.error("[DELETE] Error al eliminar usuario:", error);
    mostrarMensaje(`No se pudo eliminar el usuario: ${error.message}`, "error");
  }
}

/**
 * Restaura el formulario al modo creación
 */
function resetearFormulario() {
  formUsuario.reset();
  inputIdEditar.value = "";
  tituloFormulario.textContent = "Registrar nuevo usuario";
  btnGuardar.textContent = "Guardar usuario";
  btnCancelarEdicion.classList.add("oculto");
}

/**
 * Solo limpia la pantalla sin borrar lo guardado en localStorage
 */
function limpiarResultados() {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "Total de usuarios: 0";
  inputId.value = "";
  mostrarMensaje("Vista limpiada. Tus cambios siguen guardados al pulsar Cargar.", "exito");
}