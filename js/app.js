// Arreglo donde guardamos las solicitudes
const solicitudes = [];

// Tarifas de cada tipo de equipo
const equipos = {
    E01: { nombre: "Computador de escritorio", tarifa: 30000 },
    E02: { nombre: "Portátil", tarifa: 35000 },
    E03: { nombre: "Impresora", tarifa: 25000 },
    E04: { nombre: "Equipo de red", tarifa: 40000 },
    E05: { nombre: "Servidor", tarifa: 60000 }
};

// Esta función obtiene la prioridad según el impacto
function obtenerPrioridad(nivel) {
    if (nivel <= 2) {
        return "Baja";
    } else if (nivel == 3) {
        return "Media";
    } else {
        return "Alta";
    }
}

// Esta función calcula el costo
function calcularCosto(tipo, horas, prioridad) {
    let costo = equipos[tipo].tarifa * horas;

    if (prioridad == "Alta") {
        costo = costo * 1.15;
    }

    return costo;
}

// Esta función muestra el dinero en pesos colombianos
function formatoPesos(valor) {
    return valor.toLocaleString("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    });
}

// Registrar una solicitud
const formulario = document.getElementById("formularioSolicitud");

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const codigo = document.getElementById("codigo").value.trim();
    const nombre = document.getElementById("nombreEquipo").value.trim();
    const tipo = document.getElementById("tipoEquipo").value;
    const horas = Number(document.getElementById("horas").value);
    const nivel = Number(document.getElementById("nivel").value);
    const mensaje = document.getElementById("mensaje");

    // Revisar que no falten datos y que las horas sean un entero mayor que cero
    if (codigo == "" || nombre == "" || tipo == "" ||
        !Number.isInteger(horas) || horas <= 0) {
        mensaje.textContent = "Completa los campos. Las horas deben ser un número entero mayor que cero.";
        return;
    }

    // El nivel debe ser un número entero entre 1 y 5
    if (!Number.isInteger(nivel) || nivel < 1 || nivel > 5) {
        mensaje.textContent = "El nivel de impacto debe ser un número entero entre 1 y 5.";
        return;
    }

    // Revisar que el código no esté repetido
    for (let i = 0; i < solicitudes.length; i++) {
        if (solicitudes[i].codigo.toLowerCase() == codigo.toLowerCase()) {
            mensaje.textContent = "Ese código ya está registrado.";
            return;
        }
    }

    const prioridad = obtenerPrioridad(nivel);
    const costo = calcularCosto(tipo, horas, prioridad);

    // Crear el objeto con los datos de la solicitud
    const solicitud = {
        codigo: codigo,
        nombre: nombre,
        tipo: tipo,
        horas: horas,
        nivel: nivel,
        prioridad: prioridad,
        costo: costo
    };

    solicitudes.push(solicitud);

    mensaje.textContent = "Solicitud registrada correctamente.";
    formulario.reset();

    mostrarSolicitudes();
    mostrarEquipos();
    actualizarResumen();
});

// Mostrar las solicitudes en la tabla usando filter()
function mostrarSolicitudes() {
    const tabla = document.getElementById("tablaSolicitudes");
    const filtro = document.getElementById("filtroPrioridad").value;

    tabla.innerHTML = "";

    // filter() crea un arreglo nuevo con las solicitudes que cumplen la condición
    const solicitudesFiltradas = solicitudes.filter(function(solicitud) {
        return filtro == "todas" || solicitud.prioridad == filtro;
    });

    for (let i = 0; i < solicitudesFiltradas.length; i++) {
        const solicitud = solicitudesFiltradas[i];
        const fila = document.createElement("tr");

        fila.innerHTML =
            "<td>" + solicitud.codigo + "</td>" +
            "<td>" + solicitud.nombre + "</td>" +
            "<td>" + equipos[solicitud.tipo].nombre + "</td>" +
            "<td>" + solicitud.horas + "</td>" +
            "<td>" + solicitud.prioridad + "</td>" +
            "<td>" + formatoPesos(solicitud.costo) + "</td>";

        tabla.appendChild(fila);
    }
}

// Aplicar el filtro cuando cambie
document.getElementById("filtroPrioridad").addEventListener("change", function() {
    mostrarSolicitudes();
});

// Buscar una solicitud por su código usando find()
document.getElementById("btnBuscar").addEventListener("click", function() {
    const codigo = document.getElementById("buscarCodigo").value.trim();
    const resultado = document.getElementById("resultadoBusqueda");

    if (codigo == "") {
        resultado.textContent = "Escribe un código para buscar.";
        return;
    }

    // find() devuelve la primera solicitud que cumple la condición
    const solicitudEncontrada = solicitudes.find(function(solicitud) {
        return solicitud.codigo.toLowerCase() == codigo.toLowerCase();
    });

    if (solicitudEncontrada != undefined) {
        resultado.textContent = "Encontrada: " + solicitudEncontrada.codigo +
            " | Equipo: " + solicitudEncontrada.nombre +
            " | Tipo: " + equipos[solicitudEncontrada.tipo].nombre +
            " | Horas: " + solicitudEncontrada.horas +
            " | Nivel: " + solicitudEncontrada.nivel +
            " | Prioridad: " + solicitudEncontrada.prioridad +
            " | Costo: " + formatoPesos(solicitudEncontrada.costo);
    } else {
        resultado.textContent = "No se encontró esa solicitud.";
    }
});

// Mostrar los nombres de los equipos registrados usando map()
function mostrarEquipos() {
    const lista = document.getElementById("listaEquipos");
    lista.innerHTML = "";

    // map() crea un arreglo nuevo que contiene solamente los nombres
    const nombresEquipos = solicitudes.map(function(solicitud) {
        return solicitud.nombre;
    });

    const ul = document.createElement("ul");

    for (let i = 0; i < nombresEquipos.length; i++) {
        const li = document.createElement("li");
        li.textContent = nombresEquipos[i];
        ul.appendChild(li);
    }

    lista.appendChild(ul);
}

// Actualizar los datos del resumen
function actualizarResumen() {
    let altas = 0;
    let horas = 0;
    let costo = 0;

    for (let i = 0; i < solicitudes.length; i++) {
        if (solicitudes[i].prioridad == "Alta") {
            altas++;
        }

        horas = horas + solicitudes[i].horas;
        costo = costo + solicitudes[i].costo;
    }

    document.getElementById("totalSolicitudes").textContent = solicitudes.length;
    document.getElementById("solicitudesAltas").textContent = altas;
    document.getElementById("totalHoras").textContent = horas;
    document.getElementById("costoTotal").textContent = formatoPesos(costo);
}

// Eliminar todos los registros
document.getElementById("btnLimpiar").addEventListener("click", function() {
    solicitudes.length = 0;

    mostrarSolicitudes();
    mostrarEquipos();
    actualizarResumen();

    document.getElementById("buscarCodigo").value = "";
    document.getElementById("filtroPrioridad").value = "todas";
    document.getElementById("resultadoBusqueda").textContent = "";
    document.getElementById("mensaje").textContent = "Se eliminaron todos los registros.";
});
