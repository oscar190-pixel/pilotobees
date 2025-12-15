// ===== DATOS SIMULADOS =====

const demoUsers = [
  { email: "demo.padre@littlebees.com", password: "1234", role: "padre", name: "Padre Demo", active: true },
  { email: "demo.docente@littlebees.com", password: "1234", role: "docente", name: "Docente Demo", active: true },
  { email: "demo.admin@littlebees.com", password: "1234", role: "admin", name: "Admin Demo", active: true },
  { email: "demo.cafeteria@littlebees.com", password: "1234", role: "cafeteria", name: "Cafetería Demo", active: true },
  { email: "demo.finanzas@littlebees.com", password: "1234", role: "finanzas", name: "Finanzas Demo", active: true },
  { email: "demo.controlescolar@littlebees.com", password: "1234", role: "controlescolar", name: "Control Escolar Demo", active: true },
  { email: "demo.salud@littlebees.com", password: "1234", role: "salud", name: "Salud escolar Demo", active: true }
];

const registeredUsers = []; // se llenará con "Crear cuenta"

let currentUser = null;
let currentRole = null;

// docentes
const docentes = [
  { id: "doc1", nombre: "Docente Demo", gruposAsignados: ["Maternal A"] }
];

// alumnos
let alumnos = [
  {
    id: 1,
    nombre: "Ana",
    apellido: "Lopez",
    grado: "Maternal",
    grupo: "A",
    fechaIngreso: "2025-08-01",
    tutorEmail: "demo.padre@littlebees.com",
    docenteId: "doc1"
  },
  {
    id: 2,
    nombre: "Luis",
    apellido: "Martinez",
    grado: "Maternal",
    grupo: "A",
    fechaIngreso: "2025-08-01",
    tutorEmail: "demo.padre@littlebees.com",
    docenteId: "doc1"
  }
];

// registros
let eventos = [
  {
    id: 1,
    titulo: "Festival de otoño",
    fecha: "2025-11-30",
    hora: "10:00",
    descripcion: "Presentaciones y convivencia familiar.",
    creadoPor: "admin"
  }
];

let avisosUrgentes = [];

let asistencia = []; // {alumnoId, tipo:"entrada"/"salida", fechaHora, docenteId}
let suenoReg = [];   // {alumnoId, inicio, fin, calidad, fecha}
let foodReg = [];    // {alumnoId, tipo, cantidad, obs, fecha}
let calificaciones = []; // {alumnoId, materia, valor}
let faltas = [];         // {alumnoId, fecha}
let notasDocente = [];   // {alumnoId, nota}

let incidenciasSalud = []; // {id, alumnoId, tipo, desc, fechaHora}
let menus = [];            // {fecha, desayuno, comida, colacion}

let pagos = []; // {alumnoId, concepto:"colegiatura"/"cafeteria", monto, estado:"pagado"/"pendiente", fecha}

// Notificaciones para padres: se llenan al registrar incidencias de salud
// {id, tutorEmail, alumnoId, titulo, mensaje, fechaHora, leido}
let parentNotifications = [];

// ===== UTILIDADES =====

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function horaActual() {
  return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" });
}

function findAlumno(id) {
  return alumnos.find(a => a.id === id);
}

function getGradoGrupo(alumno) {
  return alumno.grado + " " + alumno.grupo;
}

// ===== LOGIN / REGISTRO =====

function switchAuthTab(tab) {
  const tabs = document.querySelectorAll(".auth-tab");
  const panels = {
    login: document.getElementById("loginPanel"),
    register: document.getElementById("registerPanel")
  };
  tabs.forEach(btn => {
    if (btn.dataset.tab === tab) btn.classList.add("active");
    else btn.classList.remove("active");
  });
  Object.keys(panels).forEach(key => {
    panels[key].classList.toggle("hidden", key !== tab);
  });
}

function handleLogin() {
  const email = document.getElementById("loginEmail").value.trim();
  const pass = document.getElementById("loginPassword").value.trim();
  const msg = document.getElementById("loginMessage");

  const allUsers = [...demoUsers, ...registeredUsers];
  const user = allUsers.find(u => u.email === email && u.password === pass && u.active !== false);

  if (!user) {
    msg.textContent = "Usuario o contraseña incorrectos, o usuario inactivo.";
    msg.className = "alert alert-error";
    msg.style.display = "block";
    return;
  }

  msg.style.display = "none";
  enterApp(user);
}

function handleRegister() {
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim();
  const pass = document.getElementById("regPassword").value.trim();
  const pass2 = document.getElementById("regPassword2").value.trim();
  const code = document.getElementById("regCode").value.trim();
  const role = document.getElementById("regRole").value;
  const msg = document.getElementById("registerMessage");

  if (!name || !email || !pass || !pass2 || !code) {
    msg.textContent = "Completa todos los campos.";
    msg.className = "alert alert-error";
    msg.style.display = "block";
    return;
  }
  if (pass !== pass2) {
    msg.textContent = "Las contraseñas no coinciden.";
    msg.className = "alert alert-error";
    msg.style.display = "block";
    return;
  }
  if (code !== "LITTLE2025") {
    msg.textContent = "Código de institución inválido.";
    msg.className = "alert alert-error";
    msg.style.display = "block";
    return;
  }

  registeredUsers.push({ email, password: pass, role, name, active: true });
  msg.textContent = "Registro exitoso (simulado). Ahora puedes iniciar sesión.";
  msg.className = "alert alert-success";
  msg.style.display = "block";
}

// ===== ENTRAR / SALIR DE LA APP =====

function enterApp(user) {
  currentUser = user;
  currentRole = user.role;

  document.getElementById("currentRoleLabel").textContent =
    "Rol: " + roleToLabel(currentRole);
  document.getElementById("currentUserLabel").textContent = user.name;

  document.getElementById("mainHeader").classList.add("hidden");
  document.getElementById("appHeader").classList.remove("hidden");
  document.getElementById("authWrapper").classList.add("hidden");
  document.getElementById("appWrapper").classList.remove("hidden");

  showRoleView(currentRole);
  updateNotificationBell();
}

function logout() {
  currentUser = null;
  currentRole = null;
  document.getElementById("mainHeader").classList.remove("hidden");
  document.getElementById("appHeader").classList.add("hidden");
  document.getElementById("authWrapper").classList.remove("hidden");
  document.getElementById("appWrapper").classList.add("hidden");

  const panel = document.getElementById("notifPanel");
  if (panel) panel.classList.add("hidden");
  updateNotificationBell();
}

function roleToLabel(role) {
  switch (role) {
    case "padre":
      return "Padre / Tutor";
    case "docente":
      return "Docente / Cuidador";
    case "salud":
      return "Salud escolar";
    case "admin":
      return "Administración";
    case "controlescolar":
      return "Control escolar";
    case "finanzas":
      return "Finanzas";
    case "cafeteria":
      return "Cafetería";
    default:
      return role;
  }
}

function showRoleView(role) {
  document.querySelectorAll(".role-view").forEach(v => v.classList.add("hidden"));

  if (role === "padre") {
    document.getElementById("view-padre").classList.remove("hidden");
    initPadre();
  } else if (role === "docente") {
    document.getElementById("view-docente").classList.remove("hidden");
    initDocente();
  } else if (role === "salud") {
    document.getElementById("view-salud").classList.remove("hidden");
    initSalud();
  } else if (role === "controlescolar") {
    document.getElementById("view-controlescolar").classList.remove("hidden");
    initControlEscolar();
  } else if (role === "cafeteria") {
    document.getElementById("view-cafeteria").classList.remove("hidden");
    initCafeteria();
  } else if (role === "finanzas") {
    document.getElementById("view-finanzas").classList.remove("hidden");
    initFinanzas();
  } else if (role === "admin") {
    document.getElementById("view-admin").classList.remove("hidden");
    initAdmin();
  }
}

// ===== PADRE / TUTOR =====

let padreAlumnoSeleccionadoId = null;

function initPadre() {
  // hijos asignados al correo del padre
  const hijos = alumnos.filter(a => a.tutorEmail === currentUser.email);
  const list = document.getElementById("padreChildList");
  list.innerHTML = "";

  hijos.forEach((h, idx) => {
    const div = document.createElement("div");
    div.className = "child-card" + (idx === 0 ? " active" : "");
    div.dataset.id = h.id;

    div.innerHTML = `
      <div class="child-info">
        <div class="child-avatar">${h.nombre[0]}</div>
        <div>
          <div>${h.nombre} ${h.apellido}</div>
          <div class="card-subtitle">${getGradoGrupo(h)}</div>
        </div>
      </div>
      <div>›</div>
    `;
    div.addEventListener("click", () => {
      padreAlumnoSeleccionadoId = h.id;
      document.querySelectorAll("#padreChildList .child-card").forEach(c =>
        c.classList.remove("active")
      );
      div.classList.add("active");
      renderPadreAlumno();
    });
    list.appendChild(div);
  });

  padreAlumnoSeleccionadoId = hijos[0] ? hijos[0].id : null;
  renderPadreAlumno();
  initPadreTabs();
}

function initPadreTabs() {
  const tabs = document.querySelectorAll("[data-padre-tab]");
  tabs.forEach(t => {
    t.addEventListener("click", () => {
      const tab = t.dataset.padreTab;
      tabs.forEach(x => x.classList.toggle("active", x === t));
      document.getElementById("padreTabBienestar").classList.toggle("hidden", tab !== "bienestar");
      document.getElementById("padreTabSalud").classList.toggle("hidden", tab !== "salud");
      document.getElementById("padreTabResumen").classList.toggle("hidden", tab !== "resumen");
      document.getElementById("padreTabPagos").classList.toggle("hidden", tab !== "pagos");
    });
  });

  document
    .getElementById("btnPadreEnviarSalud")
    .addEventListener("click", () => {
      if (!padreAlumnoSeleccionadoId) return;
      if (!confirm("¿Estás seguro de enviar este reporte a salud escolar?")) return;
      alert("Reporte enviado a salud escolar (simulado).");
      document.getElementById("padreSaludObs").value = "";
      document.querySelectorAll(".padre-sintoma").forEach(c => (c.checked = false));
    });

  renderPadreUrgentBanner();
}

function renderPadreUrgentBanner() {
  const cont = document.getElementById("padreUrgentBannerContainer");
  const avisos = avisosUrgentes.filter(a => a.destino === "padres" || a.destino === "todos");
  if (avisos.length === 0) {
    cont.innerHTML = "";
    return;
  }
  const ultimo = avisos[avisos.length - 1];
  cont.innerHTML = `
    <div class="urgent-banner">
      <div class="urgent-banner-icon">🚨</div>
      <div class="urgent-banner-body">
        <div class="urgent-banner-title">${ultimo.titulo}</div>
        <div>${ultimo.mensaje}</div>
      </div>
    </div>
  `;
}

function renderPadreAlumno() {
  const alumno = findAlumno(padreAlumnoSeleccionadoId);
  if (!alumno) return;

  document.getElementById("padreAlumnoTitulo").textContent =
    alumno.nombre + " " + alumno.apellido;
  document.getElementById("padreAlumnoGrupo").textContent = getGradoGrupo(alumno);

  // Bienestar
  const bienList = document.getElementById("padreBienestarLista");
  bienList.innerHTML = "";

  const hoy = hoyISO();
  const eventosAlumno = [];

  asistencia
    .filter(r => r.alumnoId === alumno.id && r.fechaHora.startsWith(hoy))
    .forEach(r =>
      eventosAlumno.push({
        tipo: r.tipo === "entrada" ? "Llegada" : "Salida",
        detalle: r.fechaHora.slice(11),
        meta: "Registrado por docente."
      })
    );

  suenoReg
    .filter(r => r.alumnoId === alumno.id && r.fecha === hoy)
    .forEach(r =>
      eventosAlumno.push({
        tipo: "Sueño",
        detalle: `${r.inicio} - ${r.fin} (${r.calidad})`,
        meta: "Registrado por docente."
      })
    );

  foodReg
    .filter(r => r.alumnoId === alumno.id && r.fecha === hoy)
    .forEach(r =>
      eventosAlumno.push({
        tipo: "Alimentación",
        detalle: `${r.tipo} · ${r.cantidad}`,
        meta: r.obs || ""
      })
    );

  if (eventosAlumno.length === 0) {
    bienList.innerHTML =
      '<div class="list-item"><div class="list-description">No hay registros para hoy.</div></div>';
  } else {
    eventosAlumno.forEach(e => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `
        <div class="list-title">${e.tipo}</div>
        <div class="list-description">${e.detalle}</div>
        <div class="list-meta">${e.meta}</div>
      `;
      bienList.appendChild(li);
    });
  }

  // Calificaciones
  const calDiv = document.getElementById("padreCalificaciones");
  calDiv.innerHTML = "";
  calificaciones
    .filter(c => c.alumnoId === alumno.id)
    .forEach(c => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `<div class="list-title">${c.materia}</div>
        <div class="list-description">Calificación: ${c.valor}</div>`;
      calDiv.appendChild(li);
    });
  if (!calDiv.innerHTML) {
    calDiv.innerHTML =
      '<div class="list-item"><div class="list-description">Sin calificaciones registradas.</div></div>';
  }

  // Faltas
  const faltDiv = document.getElementById("padreFaltas");
  faltDiv.innerHTML = "";
  faltas
    .filter(f => f.alumnoId === alumno.id)
    .forEach(f => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `<div class="list-title">Falta</div>
        <div class="list-description">Fecha: ${f.fecha}</div>`;
      faltDiv.appendChild(li);
    });
  if (!faltDiv.innerHTML) {
    faltDiv.innerHTML =
      '<div class="list-item"><div class="list-description">Sin faltas registradas.</div></div>';
  }

  // Notas (simples, placeholder)
  const notasDiv = document.getElementById("padreNotas");
  notasDiv.innerHTML =
    '<div class="list-item"><div class="list-description">Sin notas adicionales.</div></div>';

  // Pagos, menú y alertas de salud
  renderPadrePagos(alumno.id);
  renderPadreMenu();
  renderPadreHealthAlerts(alumno.id);
}

function renderPadrePagos(alumnoId) {
  const coleDiv = document.getElementById("padrePagosCole");
  const cafeDiv = document.getElementById("padrePagosCafe");
  coleDiv.innerHTML = "";
  cafeDiv.innerHTML = "";

  pagos
    .filter(p => p.alumnoId === alumnoId && p.concepto === "colegiatura")
    .forEach(p => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `<div class="list-title">Colegiatura</div>
        <div class="list-description">$${p.monto} · ${p.estado} · ${p.fecha}</div>`;
      coleDiv.appendChild(li);
    });

  pagos
    .filter(p => p.alumnoId === alumnoId && p.concepto === "cafeteria")
    .forEach(p => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `<div class="list-title">Cafetería</div>
        <div class="list-description">$${p.monto} · ${p.estado} · ${p.fecha}</div>`;
      cafeDiv.appendChild(li);
    });

  if (!coleDiv.innerHTML)
    coleDiv.innerHTML =
      '<div class="list-item"><div class="list-description">Sin registros.</div></div>';
  if (!cafeDiv.innerHTML)
    cafeDiv.innerHTML =
      '<div class="list-item"><div class="list-description">Sin registros.</div></div>';
}

function renderPadreMenu() {
  const div = document.getElementById("padreMenuDia");
  div.innerHTML = "";
  const hoyMenu = menus.find(m => m.fecha === hoyISO());
  if (!hoyMenu) {
    div.innerHTML =
      '<div class="list-item"><div class="list-description">Aún no se publica el menú de hoy.</div></div>';
    return;
  }
  const li = document.createElement("div");
  li.className = "list-item";
  li.innerHTML = `<div class="list-title">Menú ${hoyMenu.fecha}</div>
    <div class="list-description">Desayuno: ${hoyMenu.desayuno}</div>
    <div class="list-description">Comida: ${hoyMenu.comida}</div>
    <div class="list-description">Colación: ${hoyMenu.colacion}</div>`;
  div.appendChild(li);
}

function renderPadreHealthAlerts(alumnoId) {
  const cont = document.getElementById("padreHealthAlerts");
  cont.innerHTML = "";
  const incs = incidenciasSalud.filter(i => i.alumnoId === alumnoId);
  if (incs.length === 0) return;

  const wrap = document.createElement("div");
  wrap.className = "health-alert";
  wrap.innerHTML = `<div class="health-alert-title">Alertas de salud registradas</div>`;
  incs.slice(-3).forEach(i => {
    const p = document.createElement("div");
    p.className = "health-alert-item";
    p.textContent = `${i.tipo} · ${i.fechaHora}`;
    wrap.appendChild(p);
  });
  cont.appendChild(wrap);
}

// ===== NOTIFICACIONES PADRES (campanita) =====

function updateNotificationBell() {
  const bell = document.getElementById("btnNotifBell");
  const badge = document.getElementById("notifCount");
  if (!bell || !badge) return;

  const isPadre = currentRole === "padre";
  bell.classList.toggle("hidden", !isPadre);

  if (!isPadre || !currentUser) {
    badge.classList.add("hidden");
    return;
  }

  const myNotifs = parentNotifications.filter(
    n => n.tutorEmail === currentUser.email && !n.leido
  );

  if (myNotifs.length > 0) {
    badge.textContent = myNotifs.length > 9 ? "9+" : String(myNotifs.length);
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

function openNotifPanel() {
  const panel = document.getElementById("notifPanel");
  if (!panel || !currentUser) return;

  const myNotifs = parentNotifications
    .filter(n => n.tutorEmail === currentUser.email)
    .slice()
    .sort((a, b) => (a.fechaHora < b.fechaHora ? 1 : -1));

  let inner = `
    <div class="notif-panel-header">
      <div class="notif-panel-title">Notificaciones importantes</div>
      <button id="btnNotifMarkRead" class="btn btn-soft btn-sm">
        Marcar como leídas
      </button>
    </div>
  `;

  if (myNotifs.length === 0) {
    inner += `<div class="notif-panel-empty">
      Por ahora no tienes notificaciones.
    </div>`;
  } else {
    myNotifs.forEach(n => {
      const alumno = findAlumno(n.alumnoId);
      const nombreAlumno = alumno ? `${alumno.nombre} ${alumno.apellido}` : "";
      inner += `
        <div class="notif-item">
          <div class="notif-item-title">${n.titulo}</div>
          <div class="notif-item-meta">${n.fechaHora} · ${nombreAlumno}</div>
          <div class="notif-item-body">${n.mensaje}</div>
        </div>
      `;
    });
  }

  panel.innerHTML = inner;
  panel.classList.remove("hidden");

  const markBtn = document.getElementById("btnNotifMarkRead");
  if (markBtn) {
    markBtn.onclick = () => {
      parentNotifications
        .filter(n => n.tutorEmail === currentUser.email)
        .forEach(n => (n.leido = true));
      panel.classList.add("hidden");
      updateNotificationBell();
    };
  }
}

function initNotifications() {
  const bell = document.getElementById("btnNotifBell");
  const panel = document.getElementById("notifPanel");
  if (!bell || !panel) return;

  bell.addEventListener("click", e => {
    e.stopPropagation();
    if (panel.classList.contains("hidden")) {
      openNotifPanel();
    } else {
      panel.classList.add("hidden");
    }
  });

  // Cerrar panel al hacer click fuera
  document.addEventListener("click", () => {
    panel.classList.add("hidden");
  });

  panel.addEventListener("click", e => e.stopPropagation());
}

// ===== DOCENTE =====

let docenteAlumnoIds = [];

function initDocente() {
  const docente = docentes[0]; // único demo
  const grupos = docente.gruposAsignados;

  const selGrupo = document.getElementById("docenteGrupoFiltro");
  selGrupo.innerHTML = "";
  grupos.forEach(g => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    selGrupo.appendChild(opt);
  });

  selGrupo.addEventListener("change", () => renderDocenteGrupo());
  renderDocenteGrupo();

  document
    .getElementById("btnDocenteEntrada")
    .addEventListener("click", () => registrarAsistencia("entrada"));
  document
    .getElementById("btnDocenteSalida")
    .addEventListener("click", () => registrarAsistencia("salida"));
  document.getElementById("btnDocenteSueno").addEventListener("click", registrarSueno);
  document.getElementById("btnDocenteFood").addEventListener("click", registrarFood);
  document.getElementById("btnDocenteGrade").addEventListener("click", registrarGrade);
  document.getElementById("btnDocenteFalta").addEventListener("click", registrarFalta);
  document.getElementById("btnDocenteEvento").addEventListener("click", registrarEventoDocente);

  document
    .getElementById("docenteTimelineAlumno")
    .addEventListener("change", renderDocenteTimeline);
}

function renderDocenteGrupo() {
  const grupoSel = document.getElementById("docenteGrupoFiltro").value;
  document.getElementById("docenteGrupoActual").textContent = grupoSel;

  docenteAlumnoIds = alumnos
    .filter(a => getGradoGrupo(a) === grupoSel)
    .map(a => a.id);

  const lista = document.getElementById("docenteAlumnosLista");
  lista.innerHTML = "";
  docenteAlumnoIds.forEach(id => {
    const a = findAlumno(id);
    const li = document.createElement("div");
    li.className = "list-item";
    li.innerHTML = `<div class="list-title">${a.nombre} ${a.apellido}</div>
      <div class="list-description">${getGradoGrupo(a)}</div>`;
    lista.appendChild(li);
  });

  const selects = [
    "docenteAsAlumno",
    "docenteSuenoAlumno",
    "docenteFoodAlumno",
    "docenteGradeAlumno",
    "docenteFaltaAlumno",
    "docenteTimelineAlumno"
  ];
  selects.forEach(id => {
    const s = document.getElementById(id);
    s.innerHTML = "";
    docenteAlumnoIds.forEach(aid => {
      const a = findAlumno(aid);
      const opt = document.createElement("option");
      opt.value = aid;
      opt.textContent = `${a.nombre} ${a.apellido}`;
      s.appendChild(opt);
    });
  });

  renderDocenteTimeline();
  renderDocenteEventos();
}

function getSelectAlumnoValue(id) {
  const val = document.getElementById(id).value;
  return parseInt(val, 10);
}

function registrarAsistencia(tipo) {
  const alumnoId = getSelectAlumnoValue("docenteAsAlumno");
  if (!confirm(`¿Estás seguro de registrar ${tipo} para este alumno?`)) return;
  asistencia.push({
    alumnoId,
    tipo,
    fechaHora: `${hoyISO()} ${horaActual()}`,
    docenteId: "doc1"
  });
  alert("Registro guardado.");
  renderPadreAlumno(); // por si el padre está viendo
  renderDocenteTimeline();
}

function registrarSueno() {
  const alumnoId = getSelectAlumnoValue("docenteSuenoAlumno");
  const inicio = document.getElementById("docenteSuenoInicio").value;
  const fin = document.getElementById("docenteSuenoFin").value;
  const calidad = document.getElementById("docenteSuenoCalidad").value;
  if (!inicio || !fin) {
    alert("Completa las horas de inicio y fin.");
    return;
  }
  if (!confirm("¿Estás seguro de registrar el sueño?")) return;
  suenoReg.push({ alumnoId, inicio, fin, calidad, fecha: hoyISO() });
  alert("Sueño registrado.");
  renderPadreAlumno();
  renderDocenteTimeline();
}

function registrarFood() {
  const alumnoId = getSelectAlumnoValue("docenteFoodAlumno");
  const tipo = document.getElementById("docenteFoodTipo").value;
  const cantidad = document.getElementById("docenteFoodCantidad").value;
  const obs = document.getElementById("docenteFoodObs").value;
  if (!confirm("¿Estás seguro de registrar la alimentación?")) return;
  foodReg.push({ alumnoId, tipo, cantidad, obs, fecha: hoyISO() });
  alert("Alimentación registrada.");
  document.getElementById("docenteFoodObs").value = "";
  renderPadreAlumno();
  renderDocenteTimeline();
}

function registrarGrade() {
  const alumnoId = getSelectAlumnoValue("docenteGradeAlumno");
  const materia = document.getElementById("docenteGradeMateria").value.trim();
  const valor = parseFloat(document.getElementById("docenteGradeValor").value);
  if (!materia || isNaN(valor)) {
    alert("Completa materia y calificación.");
    return;
  }
  if (!confirm("¿Estás seguro de registrar la calificación?")) return;
  calificaciones.push({ alumnoId, materia, valor });
  alert("Calificación registrada.");
  document.getElementById("docenteGradeMateria").value = "";
  document.getElementById("docenteGradeValor").value = "";
  renderPadreAlumno();
}

function registrarFalta() {
  const alumnoId = getSelectAlumnoValue("docenteFaltaAlumno");
  const fecha = document.getElementById("docenteFaltaFecha").value || hoyISO();
  if (!confirm("¿Estás seguro de registrar la falta?")) return;
  faltas.push({ alumnoId, fecha });
  alert("Falta registrada.");
  renderPadreAlumno();
  renderDocenteTimeline();
}

function registrarEventoDocente() {
  const titulo = document.getElementById("docenteEventoTitulo").value.trim();
  const fecha = document.getElementById("docenteEventoFecha").value;
  const hora = document.getElementById("docenteEventoHora").value;
  const desc = document.getElementById("docenteEventoDesc").value.trim();
  if (!titulo || !fecha) {
    alert("Título y fecha son obligatorios.");
    return;
  }
  if (!confirm("¿Estás seguro de crear este evento?")) return;
  eventos.push({
    id: Date.now(),
    titulo,
    fecha,
    hora,
    descripcion: desc,
    creadoPor: "docente"
  });
  alert("Evento creado.");
  document.getElementById("docenteEventoTitulo").value = "";
  document.getElementById("docenteEventoFecha").value = "";
  document.getElementById("docenteEventoHora").value = "";
  document.getElementById("docenteEventoDesc").value = "";
  renderDocenteEventos();
  renderAdminEventos();
}

function renderDocenteTimeline() {
  const alumnoId = getSelectAlumnoValue("docenteTimelineAlumno");
  const cont = document.getElementById("docenteTimeline");
  cont.innerHTML = "";
  if (!alumnoId) return;

  const items = [];

  asistencia
    .filter(a => a.alumnoId === alumnoId)
    .forEach(a =>
      items.push({
        fechaHora: a.fechaHora,
        titulo: a.tipo === "entrada" ? "Entrada" : "Salida",
        detalle: ""
      })
    );
  suenoReg
    .filter(s => s.alumnoId === alumnoId)
    .forEach(s =>
      items.push({
        fechaHora: `${s.fecha} ${s.inicio}`,
        titulo: "Sueño",
        detalle: `${s.inicio} - ${s.fin} (${s.calidad})`
      })
    );
  foodReg
    .filter(f => f.alumnoId === alumnoId)
    .forEach(f =>
      items.push({
        fechaHora: `${f.fecha} 00:00`,
        titulo: "Alimentación",
        detalle: `${f.tipo} · ${f.cantidad}`
      })
    );
  faltas
    .filter(f => f.alumnoId === alumnoId)
    .forEach(f =>
      items.push({
        fechaHora: `${f.fecha} 00:00`,
        titulo: "Falta",
        detalle: ""
      })
    );

  items.sort((a, b) => (a.fechaHora > b.fechaHora ? 1 : -1));
  if (items.length === 0) {
    cont.innerHTML = '<div class="timeline-item">Sin registros.</div>';
    return;
  }

  items.forEach(it => {
    const div = document.createElement("div");
    div.className = "timeline-item";
    div.innerHTML = `
      <div class="timeline-dot"></div>
      <div class="timeline-title">${it.titulo}</div>
      <div class="timeline-meta">${it.fechaHora}</div>
      <div class="list-description">${it.detalle}</div>
    `;
    cont.appendChild(div);
  });
}

function renderDocenteEventos() {
  const cont = document.getElementById("docenteEventosLista");
  cont.innerHTML = "";
  eventos
    .filter(e => e.creadoPor === "docente")
    .forEach(e => {
      const div = document.createElement("div");
      div.className = "list-item";
      div.innerHTML = `
        <div class="list-title">${e.titulo}</div>
        <div class="list-meta">${e.fecha} ${e.hora || ""}</div>
        <div class="list-description">${e.descripcion || ""}</div>
        <button class="btn btn-soft btn-sm" data-id="${e.id}">Eliminar</button>
      `;
      div.querySelector("button").addEventListener("click", () => {
        if (!confirm("¿Eliminar este evento?")) return;
        eventos = eventos.filter(ev => ev.id !== e.id);
        renderDocenteEventos();
        renderAdminEventos();
      });
      cont.appendChild(div);
    });
  if (!cont.innerHTML) {
    cont.innerHTML =
      '<div class="list-item"><div class="list-description">Sin eventos creados.</div></div>';
  }
}

// ===== CONTROL ESCOLAR =====

function initControlEscolar() {
  renderCeAlumnos();
  renderCeSelects();
  document.getElementById("btnCeAlumno").onclick = ceRegistrarAlumno;
  document.getElementById("btnCeAsignPadre").onclick = ceAsignarPadre;
  document.getElementById("btnCeAsignDocente").onclick = ceAsignarDocente;
}

function ceRegistrarAlumno() {
  const nombre = document.getElementById("ceAlumnoNombre").value.trim();
  const apellido = document.getElementById("ceAlumnoApellido").value.trim();
  const grado = document.getElementById("ceAlumnoGrado").value.trim();
  const grupo = document.getElementById("ceAlumnoGrupo").value.trim();
  const fecha = document.getElementById("ceAlumnoFecha").value || hoyISO();
  if (!nombre || !apellido || !grado || !grupo) {
    alert("Completa todos los campos del alumno.");
    return;
  }
  if (!confirm("¿Registrar nuevo alumno?")) return;
  const id = alumnos.length ? Math.max(...alumnos.map(a => a.id)) + 1 : 1;
  alumnos.push({
    id,
    nombre,
    apellido,
    grado,
    grupo,
    fechaIngreso: fecha,
    tutorEmail: "",
    docenteId: ""
  });
  alert("Alumno registrado.");
  renderCeAlumnos();
  renderCeSelects();
}

function ceAsignarPadre() {
  const alumnoId = parseInt(document.getElementById("ceAsignAlumno").value, 10);
  const email = document.getElementById("ceAsignPadre").value;
  const a = findAlumno(alumnoId);
  if (!a) return;
  if (!confirm("¿Asignar este alumno al padre seleccionado?")) return;
  a.tutorEmail = email;
  alert("Asignación guardada.");
  renderCeAlumnos();
}

function ceAsignarDocente() {
  const grupo = document.getElementById("ceGrupoDocente").value;
  const docenteId = document.getElementById("ceDocente").value;
  const d = docentes.find(x => x.id === docenteId);
  if (!d) return;
  if (!confirm("¿Asignar este grupo al docente?")) return;
  if (!d.gruposAsignados.includes(grupo)) d.gruposAsignados.push(grupo);
  alumnos
    .filter(a => getGradoGrupo(a) === grupo)
    .forEach(a => (a.docenteId = docenteId));
  alert("Grupo asignado al docente.");
  renderCeAsignacionesDocentes();
}

function renderCeAlumnos() {
  const cont = document.getElementById("ceAlumnosLista");
  cont.innerHTML = "";
  alumnos.forEach(a => {
    const li = document.createElement("div");
    li.className = "list-item";
    li.innerHTML = `
      <div class="list-title">${a.nombre} ${a.apellido}</div>
      <div class="list-meta">${getGradoGrupo(a)} · Ing: ${a.fechaIngreso}</div>
      <div class="list-description">
        Padre: ${a.tutorEmail || "Sin asignar"} · Docente: ${
      a.docenteId || "Sin asignar"
    }
      </div>`;
    cont.appendChild(li);
  });
}

function renderCeSelects() {
  const selAlumno = document.getElementById("ceAsignAlumno");
  const selPadre = document.getElementById("ceAsignPadre");
  const selGrupoDoc = document.getElementById("ceGrupoDocente");
  const selDocente = document.getElementById("ceDocente");

  selAlumno.innerHTML = "";
  alumnos.forEach(a => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.nombre} ${a.apellido}`;
    selAlumno.appendChild(opt);
  });

  selPadre.innerHTML = "";
  [...demoUsers, ...registeredUsers]
    .filter(u => u.role === "padre")
    .forEach(u => {
      const opt = document.createElement("option");
      opt.value = u.email;
      opt.textContent = `${u.name} (${u.email})`;
      selPadre.appendChild(opt);
    });

  const gruposUnicos = [...new Set(alumnos.map(a => getGradoGrupo(a)))];
  selGrupoDoc.innerHTML = "";
  gruposUnicos.forEach(g => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    selGrupoDoc.appendChild(opt);
  });

  selDocente.innerHTML = "";
  docentes.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d.id;
    opt.textContent = d.nombre;
    selDocente.appendChild(opt);
  });

  renderCeAsignacionesDocentes();
}

function renderCeAsignacionesDocentes() {
  const cont = document.getElementById("ceAsignacionesDocentes");
  cont.innerHTML = "";
  docentes.forEach(d => {
    const li = document.createElement("div");
    li.className = "list-item";
    li.innerHTML = `<div class="list-title">${d.nombre}</div>
      <div class="list-description">Grupos: ${d.gruposAsignados.join(", ") || "Ninguno"}</div>`;
    cont.appendChild(li);
  });
}

// ===== SALUD =====

function initSalud() {
  const sel = document.getElementById("saludAlumno");
  sel.innerHTML = "";
  alumnos.forEach(a => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.nombre} ${a.apellido}`;
    sel.appendChild(opt);
  });
  document.getElementById("btnSaludRegistrar").onclick = registrarIncidenciaSalud;
  renderSaludIncidencias();
}

function registrarIncidenciaSalud() {
  const alumnoId = parseInt(document.getElementById("saludAlumno").value, 10);
  const tipo = document.getElementById("saludTipo").value;
  const desc = document.getElementById("saludDesc").value.trim();
  if (!confirm("¿Registrar esta incidencia de salud?")) return;

  const fechaHora = `${hoyISO()} ${horaActual()}`;

  incidenciasSalud.push({
    id: Date.now(),
    alumnoId,
    tipo,
    desc,
    fechaHora
  });

  // Crear notificación para el padre/tutor del alumno
  const alumno = findAlumno(alumnoId);
  if (alumno && alumno.tutorEmail) {
    parentNotifications.push({
      id: Date.now(),
      tutorEmail: alumno.tutorEmail,
      alumnoId,
      titulo: `Incidencia de salud: ${tipo}`,
      mensaje:
        desc ||
        `Se ha registrado una incidencia de tipo ${tipo.toLowerCase()}. Salud escolar ya está atendiendo.`,
      fechaHora,
      leido: false
    });
  }

  alert("Incidencia registrado.");
  document.getElementById("saludDesc").value = "";
  renderSaludIncidencias();
  renderPadreAlumno();
  renderAdminResumen();
  updateNotificationBell();
}

function renderSaludIncidencias() {
  const cont = document.getElementById("saludIncidenciasLista");
  if (!cont) return;
  cont.innerHTML = "";
  incidenciasSalud
    .slice()
    .reverse()
    .forEach(i => {
      const a = findAlumno(i.alumnoId);
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `
        <div class="list-title">${i.tipo}</div>
        <div class="list-meta">${i.fechaHora} · Alumno: ${a.nombre} ${a.apellido}</div>
        <div class="list-description">${i.desc}</div>
      `;
      cont.appendChild(li);
    });
  if (!cont.innerHTML) {
    cont.innerHTML =
      '<div class="list-item"><div class="list-description">Sin incidencias registradas.</div></div>';
  }
}

// ===== CAFETERÍA =====

function initCafeteria() {
  document.getElementById("menuFecha").value = hoyISO();
  document.getElementById("btnMenuGuardar").onclick = guardarMenu;
  renderMenuLista();
}

function guardarMenu() {
  const fecha = document.getElementById("menuFecha").value;
  const des = document.getElementById("menuDesayuno").value.trim();
  const com = document.getElementById("menuComida").value.trim();
  const col = document.getElementById("menuColacion").value.trim();
  if (!fecha) {
    alert("Selecciona una fecha.");
    return;
  }
  if (!confirm("¿Guardar menú para esta fecha?")) return;
  const existente = menus.find(m => m.fecha === fecha);
  if (existente) {
    existente.desayuno = des;
    existente.comida = com;
    existente.colacion = col;
  } else {
    menus.push({ fecha, desayuno: des, comida: com, colacion: col });
  }
  alert("Menú guardado.");
  renderMenuLista();
  renderPadreMenu();
}

function renderMenuLista() {
  const cont = document.getElementById("menuLista");
  if (!cont) return;
  cont.innerHTML = "";
  menus
    .slice()
    .sort((a, b) => (a.fecha > b.fecha ? -1 : 1))
    .forEach(m => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `<div class="list-title">${m.fecha}</div>
        <div class="list-description">Desayuno: ${m.desayuno || "-"}</div>
        <div class="list-description">Comida: ${m.comida || "-"}</div>
        <div class="list-description">Colación: ${m.colacion || "-"}</div>`;
      cont.appendChild(li);
    });
  if (!cont.innerHTML) {
    cont.innerHTML =
      '<div class="list-item"><div class="list-description">Sin menús registrados.</div></div>';
  }
}

// ===== FINANZAS =====

function initFinanzas() {
  const sel = document.getElementById("finAlumno");
  sel.innerHTML = "";
  alumnos.forEach(a => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = `${a.nombre} ${a.apellido}`;
    sel.appendChild(opt);
  });
  document.getElementById("btnFinRegistrar").onclick = registrarMovimientoFin;
  renderFinResumen();
}

function registrarMovimientoFin() {
  const alumnoId = parseInt(document.getElementById("finAlumno").value, 10);
  const concepto = document.getElementById("finConcepto").value;
  const monto = parseFloat(document.getElementById("finMonto").value);
  const accion = document.getElementById("finAccion").value;
  if (isNaN(monto)) {
    alert("Ingresa un monto.");
    return;
  }
  if (!confirm("¿Registrar este movimiento financiero?")) return;
  pagos.push({
    alumnoId,
    concepto,
    monto,
    estado: accion === "pago" ? "pagado" : "pendiente",
    fecha: hoyISO()
  });
  alert("Movimiento registrado.");
  document.getElementById("finMonto").value = "";
  renderFinResumen();
  renderPadrePagos(alumnoId);
  renderAdminResumen();
}

function renderFinResumen() {
  const cont = document.getElementById("finResumen");
  if (!cont) return;
  cont.innerHTML = "";
  alumnos.forEach(a => {
    const pagosAlumno = pagos.filter(p => p.alumnoId === a.id);
    const deudaCole = pagosAlumno
      .filter(p => p.concepto === "colegiatura" && p.estado === "pendiente")
      .reduce((acc, p) => acc + p.monto, 0);
    const deudaCafe = pagosAlumno
      .filter(p => p.concepto === "cafeteria" && p.estado === "pendiente")
      .reduce((acc, p) => acc + p.monto, 0);
    const li = document.createElement("div");
    li.className = "list-item";
    li.innerHTML = `<div class="list-title">${a.nombre} ${a.apellido}</div>
      <div class="list-description">Deuda colegiatura: $${deudaCole}</div>
      <div class="list-description">Deuda cafetería: $${deudaCafe}</div>`;
    cont.appendChild(li);
  });
}

// ===== ADMINISTRACIÓN =====

function initAdmin() {
  document.querySelectorAll("[data-admin-section]").forEach(item => {
    item.onclick = () => {
      document
        .querySelectorAll(".sidebar-item")
        .forEach(i => i.classList.toggle("active", i === item));
      const sec = item.dataset.adminSection;
      ["resumen", "eventos", "avisos", "usuarios"].forEach(id => {
        document
          .getElementById("adminSection-" + id)
          .classList.toggle("hidden", id !== sec);
      });
    };
  });

  document.getElementById("btnAdminEvento").onclick = registrarEventoAdmin;
  document.getElementById("btnAdminAviso").onclick = registrarAvisoAdmin;
  renderAdminResumen();
  renderAdminEventos();
  renderAdminAvisos();
  renderAdminUsuarios();
}

function renderAdminResumen() {
  const countAlumnos = alumnos.length;
  const countDoc = docentes.length;
  const hoy = hoyISO();
  const countFaltas = faltas.filter(f => f.fecha === hoy).length;
  const countSalud = incidenciasSalud.filter(i => i.fechaHora.startsWith(hoy)).length;
  const deuda = pagos.filter(p => p.concepto === "colegiatura" && p.estado === "pendiente");
  document.getElementById("adminCountAlumnos").textContent = countAlumnos + " alumnos.";
  document.getElementById("adminCountDocentes").textContent = countDoc + " docentes.";
  document.getElementById("adminCountFaltas").textContent =
    countFaltas + " faltas registradas hoy.";
  document.getElementById("adminCountSalud").textContent =
    countSalud + " incidencias de salud hoy.";
  document.getElementById("adminCountDeuda").textContent =
    deuda.length + " alumnos con adeudo de colegiatura.";
}

function registrarEventoAdmin() {
  const titulo = document.getElementById("adminEventoTitulo").value.trim();
  const fecha = document.getElementById("adminEventoFecha").value;
  const hora = document.getElementById("adminEventoHora").value;
  const desc = document.getElementById("adminEventoDesc").value.trim();
  if (!titulo || !fecha) {
    alert("Título y fecha son obligatorios.");
    return;
  }
  if (!confirm("¿Crear evento general?")) return;
  eventos.push({
    id: Date.now(),
    titulo,
    fecha,
    hora,
    descripcion: desc,
    creadoPor: "admin"
  });
  alert("Evento creado.");
  document.getElementById("adminEventoTitulo").value = "";
  document.getElementById("adminEventoFecha").value = "";
  document.getElementById("adminEventoHora").value = "";
  document.getElementById("adminEventoDesc").value = "";
  renderAdminEventos();
}

function renderAdminEventos() {
  const cont = document.getElementById("adminEventosLista");
  if (!cont) return;
  cont.innerHTML = "";
  eventos.forEach(e => {
    const li = document.createElement("div");
    li.className = "list-item";
    li.innerHTML = `
      <div class="list-title">${e.titulo}</div>
      <div class="list-meta">${e.fecha} ${e.hora || ""} · Creado por ${e.creadoPor}</div>
      <div class="list-description">${e.descripcion || ""}</div>
    `;
    cont.appendChild(li);
  });
  if (!cont.innerHTML) {
    cont.innerHTML =
      '<div class="list-item"><div class="list-description">Sin eventos.</div></div>';
  }
}

function registrarAvisoAdmin() {
  const titulo = document.getElementById("adminAvisoTitulo").value.trim();
  const mensaje = document.getElementById("adminAvisoMensaje").value.trim();
  const destino = document.getElementById("adminAvisoDestino").value;
  if (!titulo || !mensaje) {
    alert("Completa título y mensaje.");
    return;
  }
  if (!confirm("¿Publicar aviso urgente?")) return;
  avisosUrgentes.push({ id: Date.now(), titulo, mensaje, destino });
  alert("Aviso publicado.");
  document.getElementById("adminAvisoTitulo").value = "";
  document.getElementById("adminAvisoMensaje").value = "";
  renderAdminAvisos();
  renderPadreUrgentBanner();
}

function renderAdminAvisos() {
  const cont = document.getElementById("adminAvisosLista");
  if (!cont) return;
  cont.innerHTML = "";
  avisosUrgentes
    .slice()
    .reverse()
    .forEach(a => {
      const li = document.createElement("div");
      li.className = "list-item";
      li.innerHTML = `
        <div class="list-title">${a.titulo}</div>
        <div class="list-meta">Destino: ${a.destino}</div>
        <div class="list-description">${a.mensaje}</div>
      `;
      cont.appendChild(li);
    });
  if (!cont.innerHTML) {
    cont.innerHTML =
      '<div class="list-item"><div class="list-description">Sin avisos activos.</div></div>';
  }
}

function renderAdminUsuarios() {
  const cont = document.getElementById("adminUsuariosLista");
  if (!cont) return;
  cont.innerHTML = "";
  const all = [...demoUsers, ...registeredUsers];
  all.forEach(u => {
    const li = document.createElement("div");
    li.className = "list-item";
    li.innerHTML = `
      <div class="list-title">${u.name || u.email}</div>
      <div class="list-meta">${u.email} · Rol: ${roleToLabel(u.role)}</div>
      <div class="list-description">Estado: ${u.active === false ? "Inactivo" : "Activo"}</div>
    `;
    cont.appendChild(li);
  });
}

// ===== INIT GLOBAL =====

function initAuth() {
  document.querySelectorAll(".auth-tab").forEach(btn => {
    btn.addEventListener("click", () => switchAuthTab(btn.dataset.tab));
  });
  document.getElementById("btnLogin").onclick = handleLogin;
  document.getElementById("btnRegister").onclick = handleRegister;
  document.getElementById("btnLogout").onclick = logout;
}

document.addEventListener("DOMContentLoaded", () => {
  initAuth();
  initNotifications();

  // Pre-cargar un menú y algunos pagos de ejemplo
  menus.push({
    fecha: hoyISO(),
    desayuno: "Fruta picada y yogurt",
    comida: "Pasta con pollo y verduras",
    colacion: "Galletas integrales y agua"
  });
  pagos.push({
    alumnoId: 1,
    concepto: "colegiatura",
    monto: 2000,
    estado: "pendiente",
    fecha: hoyISO()
  });
  renderMenuLista();
});
