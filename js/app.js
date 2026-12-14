/**
 * CONTROLADOR PRINCIPAL DE INTERFAZ Y PERSISTENCIA LOCAL
 * ------------------------------------------------------
 * Gestiona la sesión simulada, navegación, renderizado de bandejas por carril BPMN,
 * ejecución de transiciones, tablero de seguimiento y persistencia en localStorage.
 */

import {
  DEMO_USERS,
  INITIAL_REQUESTS,
  INITIAL_SCHOOLS,
  NIVELES_EDUCATIVOS,
  PARROQUIAS_17D07,
} from './data.js';
import {
  STATUS_META,
  STATUS_ORDER,
  computeProcessIndicators,
  createTransferRequest,
  getAvailableSeats,
  issueCertificateAndNotify,
  processAlternativeAcceptance,
  processDirectorAudit,
  processPlanningEvaluation,
  processVentanillaReview,
  registerCarmentaAssignment,
  resubmitCorrectedDocs,
} from './workflow.js';

const STORAGE_KEYS = {
  REQUESTS: 'sig_17d07_requests_v1',
  SCHOOLS: 'sig_17d07_schools_v1',
  SESSION_USER_ID: 'sig_17d07_session_user_v1',
};

const state = {
  requests: [],
  schools: [],
  currentUser: null,
  activeTab: 'bandeja',
  selectedRequestId: null,
  filters: {
    search: '',
    status: '',
    parroquia: '',
  },
};

function loadStateFromStorage() {
  try {
    const rawRequests = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    const rawSchools = localStorage.getItem(STORAGE_KEYS.SCHOOLS);
    const savedUserId = localStorage.getItem(STORAGE_KEYS.SESSION_USER_ID);

    state.requests = rawRequests ? JSON.parse(rawRequests) : structuredClone(INITIAL_REQUESTS);
    state.schools = rawSchools ? JSON.parse(rawSchools) : structuredClone(INITIAL_SCHOOLS);

    if (!rawRequests) {
      localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(state.requests));
    }
    if (!rawSchools) {
      localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(state.schools));
    }

    if (savedUserId) {
      state.currentUser = DEMO_USERS.find((u) => u.id === savedUserId) || null;
    }
  } catch (err) {
    console.error('Error leyendo localStorage, se cargan datos base:', err);
    state.requests = structuredClone(INITIAL_REQUESTS);
    state.schools = structuredClone(INITIAL_SCHOOLS);
    state.currentUser = null;
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(state.requests));
  localStorage.setItem(STORAGE_KEYS.SCHOOLS, JSON.stringify(state.schools));
}

function saveSession(user) {
  state.currentUser = user;
  if (user) {
    localStorage.setItem(STORAGE_KEYS.SESSION_USER_ID, user.id);
  } else {
    localStorage.removeItem(STORAGE_KEYS.SESSION_USER_ID);
  }
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-EC', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getSchoolById(schoolId) {
  return state.schools.find((s) => s.id === schoolId) || null;
}

function getSchoolLabel(schoolId) {
  const s = getSchoolById(schoolId);
  if (!s) return '—';
  return `${s.nombre} (${s.parroquia} • AMIE ${s.amie})`;
}

function renderStatusBadge(status) {
  const meta = STATUS_META[status] || { label: status, badgeClass: 'badge-info' };
  return `<span class="badge ${meta.badgeClass}">${escapeHtml(meta.label)}</span>`;
}

function updateTabCounts() {
  const inboxBadge = document.getElementById('badge-inbox-count');
  const allBadge = document.getElementById('badge-all-count');
  if (!state.currentUser) return;

  const pendingForRole = state.requests.filter(
    (r) => STATUS_META[r.estado]?.ownerRole === state.currentUser.role
  ).length;

  inboxBadge.textContent = String(pendingForRole);
  allBadge.textContent = String(state.requests.length);
}

function populateStaticSelects() {
  const nivelSelect = document.getElementById('est-nivel');
  nivelSelect.innerHTML =
    '<option value="">Seleccione un nivel...</option>' +
    NIVELES_EDUCATIVOS.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');

  const parroquiaSelect = document.getElementById('rep-parroquia');
  parroquiaSelect.innerHTML =
    '<option value="">Seleccione parroquia...</option>' +
    PARROQUIAS_17D07.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');

  const filterStatus = document.getElementById('filter-status');
  filterStatus.innerHTML =
    '<option value="">Todos los estados</option>' +
    STATUS_ORDER.map(
      (st) => `<option value="${st}">${escapeHtml(STATUS_META[st].label)}</option>`
    ).join('');

  const filterParroquia = document.getElementById('filter-parroquia');
  filterParroquia.innerHTML =
    '<option value="">Todas las parroquias</option>' +
    PARROQUIAS_17D07.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');

  const roleSwitch = document.getElementById('quick-role-switch');
  roleSwitch.innerHTML =
    '<option value="">Cambiar perfil demo...</option>' +
    DEMO_USERS.map(
      (u) => `<option value="${u.id}">${escapeHtml(u.roleLabel)} (${escapeHtml(u.username)})</option>`
    ).join('');
}

function refreshSchoolSelectInNewForm() {
  const plantelSelect = document.getElementById('req-plantel');
  const currentValue = plantelSelect.value;
  plantelSelect.innerHTML =
    '<option value="">Seleccione institución fiscal...</option>' +
    state.schools
      .map((s) => {
        const free = getAvailableSeats(s);
        return `<option value="${s.id}">${escapeHtml(s.nombre)} — ${escapeHtml(s.parroquia)} (AMIE ${escapeHtml(s.amie)} • Cupos libres: ${free})</option>`;
      })
      .join('');
  if (currentValue) plantelSelect.value = currentValue;
}

function renderDemoProfilesOnLogin() {
  const container = document.getElementById('demo-profiles-list');
  container.innerHTML = DEMO_USERS.map(
    (u) => `
      <div class="demo-profile-item">
        <div>
          <strong>${escapeHtml(u.roleLabel)}</strong>
          <div class="small muted">Usuario: <code>${escapeHtml(u.username)}</code> • ${escapeHtml(u.area)}</div>
        </div>
        <button type="button" class="btn btn-outline btn-sm quick-login-btn" data-user-id="${u.id}">
          Entrar
        </button>
      </div>
    `
  ).join('');

  container.querySelectorAll('.quick-login-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const user = DEMO_USERS.find((u) => u.id === btn.dataset.userId);
      if (user) {
        saveSession(user);
        state.activeTab = 'bandeja';
        state.selectedRequestId = null;
        renderApp();
      }
    });
  });
}

function switchTab(tabName) {
  state.activeTab = tabName;
  state.selectedRequestId = null;

  document.querySelectorAll('.nav-tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.tab === tabName);
  });

  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
  const target = document.getElementById(`tab-${tabName}`);
  if (target) target.classList.remove('hidden');

  if (tabName === 'bandeja') renderInbox();
  if (tabName === 'nueva') renderNewRequestView();
  if (tabName === 'expedientes') renderRequestsTable();
  if (tabName === 'seguimiento') renderDashboard();
}

function renderInbox() {
  const user = state.currentUser;
  if (!user) return;

  document.getElementById('inbox-role-title').textContent = `Bandeja: ${user.roleLabel}`;
  document.getElementById('inbox-role-desc').textContent = `${user.area} — Competencias BPMN: ${user.permissionsSummary}`;

  const newBtn = document.getElementById('btn-go-new-from-inbox');
  if (user.role === 'REPRESENTANTE') {
    newBtn.classList.remove('hidden');
  } else {
    newBtn.classList.add('hidden');
  }

  const pending = state.requests.filter(
    (r) => STATUS_META[r.estado]?.ownerRole === user.role
  );

  const listEl = document.getElementById('inbox-list');
  if (pending.length === 0) {
    listEl.innerHTML = `
      <div class="alert alert-info">
        No hay trámites pendientes asignados a su carril en este momento.
        Puede consultar todos los registros en <strong>Expedientes y Trazabilidad</strong> o revisar los indicadores en <strong>Seguimiento</strong>.
      </div>
    `;
    return;
  }

  listEl.innerHTML = `
    <div class="table-responsive">
      <table>
        <thead>
          <tr>
            <th>Código Quipux</th>
            <th>Estudiante</th>
            <th>Parroquia</th>
            <th>Plantel Objetivo</th>
            <th>Estado Actual</th>
            <th>Siguiente Actividad BPM</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          ${pending
            .map((r) => {
              const targetSchoolId = r.plantelAsignadoId || r.plantelAlternativoId || r.plantelSolicitadoId;
              const targetSchool = getSchoolById(targetSchoolId);
              return `
                <tr>
                  <td><strong>${escapeHtml(r.id)}</strong></td>
                  <td>
                    ${escapeHtml(r.estudiante.nombres)}<br />
                    <span class="muted small">${escapeHtml(r.estudiante.nivel)}</span>
                  </td>
                  <td>${escapeHtml(r.representante.parroquia)}</td>
                  <td>${escapeHtml(targetSchool?.nombre || '—')}</td>
                  <td>${renderStatusBadge(r.estado)}</td>
                  <td class="small">${escapeHtml(STATUS_META[r.estado]?.bpmnStep || '')}</td>
                  <td>
                    <button type="button" class="btn btn-primary btn-sm open-detail-btn" data-id="${escapeHtml(r.id)}">
                      Gestionar
                    </button>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  listEl.querySelectorAll('.open-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => openRequestDetail(btn.dataset.id));
  });
}

function renderNewRequestView() {
  const user = state.currentUser;
  const restrictedBox = document.getElementById('new-request-restricted');
  const form = document.getElementById('new-request-form');

  if (user.role !== 'REPRESENTANTE') {
    document.getElementById('restricted-role-name').textContent = user.roleLabel;
    restrictedBox.classList.remove('hidden');
    form.classList.add('hidden');
    return;
  }

  restrictedBox.classList.add('hidden');
  form.classList.remove('hidden');
  refreshSchoolSelectInNewForm();
}

function renderRequestsTable() {
  const search = state.filters.search.trim().toLowerCase();
  const statusFilter = state.filters.status;
  const parroquiaFilter = state.filters.parroquia;

  const filtered = state.requests.filter((r) => {
    const requestedSchool = getSchoolById(r.plantelSolicitadoId)?.nombre || '';
    const assignedSchool = getSchoolById(r.plantelAsignadoId)?.nombre || '';
    const matchesSearch =
      !search ||
      r.id.toLowerCase().includes(search) ||
      r.estudiante.nombres.toLowerCase().includes(search) ||
      r.estudiante.cedula.toLowerCase().includes(search) ||
      r.representante.nombres.toLowerCase().includes(search) ||
      requestedSchool.toLowerCase().includes(search) ||
      assignedSchool.toLowerCase().includes(search);

    const matchesStatus = !statusFilter || r.estado === statusFilter;
    const matchesParroquia = !parroquiaFilter || r.representante.parroquia === parroquiaFilter;
    return matchesSearch && matchesStatus && matchesParroquia;
  });

  const container = document.getElementById('requests-table-container');
  if (filtered.length === 0) {
    container.innerHTML = '<div class="alert alert-info">No se encontraron expedientes con los filtros aplicados.</div>';
    return;
  }

  container.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Código</th>
          <th>Estudiante</th>
          <th>Parroquia</th>
          <th>Plantel Solicitado / Asignado</th>
          <th>Estado Actual</th>
          <th>Responsable Actual</th>
          <th>Devol.</th>
          <th>Actualizado</th>
          <th>Detalle</th>
        </tr>
      </thead>
      <tbody>
        ${filtered
          .map((r) => {
            const reqSchool = getSchoolById(r.plantelSolicitadoId);
            const asigSchool = getSchoolById(r.plantelAsignadoId);
            const meta = STATUS_META[r.estado];
            return `
              <tr>
                <td><strong>${escapeHtml(r.id)}</strong></td>
                <td>
                  ${escapeHtml(r.estudiante.nombres)}<br />
                  <span class="muted small">CI: ${escapeHtml(r.estudiante.cedula)} • ${escapeHtml(r.estudiante.nivel)}</span>
                </td>
                <td>${escapeHtml(r.representante.parroquia)}</td>
                <td class="small">
                  Solicitado: ${escapeHtml(reqSchool?.nombre || '—')}
                  ${asigSchool && asigSchool.id !== reqSchool?.id ? `<br /><strong>Asignado: ${escapeHtml(asigSchool.nombre)}</strong>` : ''}
                </td>
                <td>${renderStatusBadge(r.estado)}</td>
                <td class="small">${escapeHtml(meta?.ownerLabel || '—')}</td>
                <td>${r.devolucionesCount || 0}</td>
                <td class="small">${escapeHtml(formatDate(r.updatedAt))}</td>
                <td>
                  <button type="button" class="btn btn-outline btn-sm open-detail-btn" data-id="${escapeHtml(r.id)}">
                    Abrir
                  </button>
                </td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `;

  container.querySelectorAll('.open-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => openRequestDetail(btn.dataset.id));
  });
}

function renderDashboard() {
  const kpis = computeProcessIndicators(state.requests, state.schools);

  const kpiGrid = document.getElementById('kpi-grid');
  kpiGrid.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">Total de Expedientes Registrados</div>
      <div class="kpi-value">${kpis.total}</div>
      <div class="kpi-sub">Activos en flujo: <strong>${kpis.active}</strong> • Cerrados: <strong>${kpis.closed}</strong></div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Tasa de Traslados Ejecutados</div>
      <div class="kpi-value">${kpis.approvalRate}%</div>
      <div class="kpi-sub">${kpis.executed} aprobados de ${kpis.closed} trámites cerrados (${kpis.rejected} rechazados)</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Tasa de Devolución / Subsanación</div>
      <div class="kpi-value">${kpis.subsanacionRate}%</div>
      <div class="kpi-sub">${kpis.withSubsanacion} de ${kpis.total} trámites devueltos en Ventanilla</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Cobertura en Primera Opción</div>
      <div class="kpi-value">${kpis.firstChoiceRate}%</div>
      <div class="kpi-sub">${kpis.directFirstChoice} de ${kpis.evaluatedCapacityCount} evaluados en AMIE • ${kpis.freeSeats} cupos libres en 17D07</div>
    </div>
  `;

  const breakdownEl = document.getElementById('status-breakdown');
  const maxTotal = Math.max(1, kpis.total);
  breakdownEl.innerHTML = STATUS_ORDER.map((st) => {
    const count = kpis.byStatus[st] || 0;
    const pct = Math.round((count / maxTotal) * 100);
    return `
      <div class="bar-row">
        <div class="bar-meta">
          <span>${escapeHtml(STATUS_META[st].label)}</span>
          <strong>${count} (${pct}%)</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const amieContainer = document.getElementById('amie-table-container');
  amieContainer.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>AMIE</th>
          <th>Institución Educativa (Demo)</th>
          <th>Parroquia / Circuito</th>
          <th>Aforo</th>
          <th>Ocup.</th>
          <th>Libres</th>
        </tr>
      </thead>
      <tbody>
        ${state.schools
          .map((s) => {
            const free = getAvailableSeats(s);
            return `
              <tr>
                <td><code>${escapeHtml(s.amie)}</code></td>
                <td>${escapeHtml(s.nombre)}</td>
                <td class="small">${escapeHtml(s.parroquia)} (${escapeHtml(s.circuito)})</td>
                <td>${s.aforoMaximo}</td>
                <td>${s.matriculados}</td>
                <td>
                  <span class="badge ${free > 0 ? 'badge-success' : 'badge-danger'}">
                    ${free} ${free === 1 ? 'cupo' : 'cupos'}
                  </span>
                </td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `;
}

function buildBpmProgressSteps(req) {
  const steps = [
    { num: 1, title: '1. Solicitud' },
    { num: 2, title: '2. Ventanilla' },
    { num: 3, title: '3. Subsanar' },
    { num: 4, title: '4. Cupo AMIE' },
    { num: 5, title: '5/2B. Alternativa' },
    { num: 6, title: '6. Auditoría' },
    { num: 7, title: '7. Carmenta' },
    { num: 8, title: '8. Certificado' },
  ];

  const currentMap = {
    RECIBIDO_VENTANILLA: 2,
    EN_SUBSANACION: 3,
    VALIDADO_FORMAL: 4,
    PENDIENTE_ACEPTACION: 5,
    EN_AUDITORIA: 6,
    APROBADO_DIRECCION: 7,
    MATRICULA_ACTUALIZADA: 8,
    TRASLADO_EJECUTADO: 9,
    RECHAZADO: -1,
  };

  const currentIdx = currentMap[req.estado] ?? 1;

  return `
    <div class="bpm-steps" aria-label="Progreso del flujo BPM">
      ${steps
        .map((st) => {
          let cls = '';
          if (req.estado === 'RECHAZADO') {
            if (st.num <= 5 && req.propuestaAlternativa?.respuestaCiudadana === 'RECHAZA') {
              cls = st.num === 5 ? 'rejected' : st.num < 5 ? 'done' : '';
            } else if (req.auditoria && req.estado === 'RECHAZADO') {
              cls = st.num === 6 ? 'rejected' : st.num < 6 ? 'done' : '';
            }
          } else if (st.num < currentIdx) {
            if (st.num === 3 && (req.devolucionesCount || 0) === 0) cls = '';
            else if (st.num === 5 && !req.propuestaAlternativa) cls = '';
            else cls = 'done';
          } else if (st.num === currentIdx) {
            cls = 'current';
          }
          return `<div class="bpm-step ${cls}">${escapeHtml(st.title)}</div>`;
        })
        .join('')}
    </div>
  `;
}

function openRequestDetail(requestId) {
  state.selectedRequestId = requestId;
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
  document.getElementById('detail-panel').classList.remove('hidden');
  renderRequestDetail();
}

function renderRequestDetail() {
  const req = state.requests.find((r) => r.id === state.selectedRequestId);
  if (!req) {
    switchTab('expedientes');
    return;
  }

  const meta = STATUS_META[req.estado];
  const reqSchool = getSchoolById(req.plantelSolicitadoId);
  const altSchool = getSchoolById(req.plantelAlternativoId);
  const assignedSchool = getSchoolById(req.plantelAsignadoId);
  const isAuthorizedForStep = !meta.isFinal && meta.ownerRole === state.currentUser.role;

  const detailEl = document.getElementById('detail-content');
  detailEl.innerHTML = `
    <div class="stack-md">
      <div class="card">
        <div class="flex-between wrap gap-md">
          <div>
            <h2>Expediente ${escapeHtml(req.id)}</h2>
            <p class="muted small">
              Ingresado: ${escapeHtml(formatDate(req.createdAt))} • Última actualización: ${escapeHtml(formatDate(req.updatedAt))}
            </p>
          </div>
          <div class="flex-row gap-sm">
            ${renderStatusBadge(req.estado)}
          </div>
        </div>
        <p class="small mt-sm">
          <strong>Etapa actual del BPMN:</strong> ${escapeHtml(meta.bpmnStep)} •
          <strong>Responsable:</strong> ${escapeHtml(meta.ownerLabel)}
        </p>
        ${buildBpmProgressSteps(req)}
      </div>

      <div class="grid-2">
        <div class="card">
          <h3>Datos del Estudiante y Solicitante</h3>
          <p class="small"><strong>Estudiante:</strong> ${escapeHtml(req.estudiante.nombres)} (CI: ${escapeHtml(req.estudiante.cedula)})</p>
          <p class="small"><strong>Nivel / Grado:</strong> ${escapeHtml(req.estudiante.nivel)}</p>
          <p class="small"><strong>Plantel de origen:</strong> ${escapeHtml(req.estudiante.plantelOrigen)}</p>
          <hr />
          <p class="small"><strong>Representante:</strong> ${escapeHtml(req.representante.nombres)} (CI: ${escapeHtml(req.representante.cedula)})</p>
          <p class="small"><strong>Contacto:</strong> ${escapeHtml(req.representante.telefono)} • ${escapeHtml(req.representante.correo)}</p>
          <p class="small"><strong>Parroquia (17D07):</strong> ${escapeHtml(req.representante.parroquia)} — ${escapeHtml(req.representante.direccion)}</p>
          <p class="small"><strong>Motivo:</strong> ${escapeHtml(req.motivoTraslado)}</p>
        </div>

        <div class="card">
          <h3>Instituciones y Documentos Habilitantes</h3>
          <p class="small"><strong>Plantel solicitado:</strong> ${escapeHtml(getSchoolLabel(req.plantelSolicitadoId))}</p>
          ${altSchool ? `<p class="small"><strong>Alternativa propuesta:</strong> ${escapeHtml(getSchoolLabel(req.plantelAlternativoId))}</p>` : ''}
          ${assignedSchool ? `<p class="small"><strong>Plantel asignado:</strong> ${escapeHtml(getSchoolLabel(req.plantelAsignadoId))}</p>` : ''}
          <hr />
          <p class="small"><strong>Documentos adjuntos (referencia demo):</strong></p>
          <ul class="small">
            <li>Cédula estudiante y representante: <code>${escapeHtml(req.documentos.cedula.archivo)}</code></li>
            <li>Planilla servicio básico: <code>${escapeHtml(req.documentos.planilla.archivo)}</code></li>
            <li>Certificado matrícula / promoción: <code>${escapeHtml(req.documentos.certificadoPrevio.archivo)}</code></li>
          </ul>
          ${
            req.validacionVentanilla
              ? `<div class="alert alert-info small mt-sm">
                   <strong>Última revisión Ventanilla (${escapeHtml(req.validacionVentanilla.analista)}):</strong><br />
                   ${escapeHtml(req.validacionVentanilla.observacion)}
                 </div>`
              : ''
          }
        </div>
      </div>

      ${renderActionPanelHtml(req, reqSchool, altSchool, assignedSchool, isAuthorizedForStep)}

      ${req.estado === 'TRASLADO_EJECUTADO' ? renderCertificateHtml(req, assignedSchool) : ''}

      ${
        req.estado === 'RECHAZADO'
          ? `<div class="card">
               <div class="alert alert-danger">
                 <strong>Fin 1: Trámite Rechazado / Archivado en Quipux</strong><br />
                 ${escapeHtml(req.motivoCierre || 'Expediente cerrado sin asignación de cupo.')}
               </div>
             </div>`
          : ''
      }

      <div class="card">
        <h3>Bitácora de Trazabilidad del Flujo BPMN (Quipux Simulado)</h3>
        <ul class="timeline mt-sm">
          ${req.historial
            .map(
              (h) => `
              <li class="timeline-item">
                <div class="small">
                  <strong>${escapeHtml(h.actividad)}</strong> • ${renderStatusBadge(h.estadoNuevo)}
                </div>
                <div class="muted small">${escapeHtml(formatDate(h.fecha))} — ${escapeHtml(h.rol)}</div>
                <div class="small mt-sm">${escapeHtml(h.detalle)}</div>
              </li>
            `
            )
            .join('')}
        </ul>
      </div>
    </div>
  `;

  bindDetailActionHandlers(req, reqSchool);
}

function renderActionPanelHtml(req, reqSchool, altSchool, assignedSchool, isAuthorizedForStep) {
  const meta = STATUS_META[req.estado];
  if (meta.isFinal) return '';

  if (!isAuthorizedForStep) {
    return `
      <div class="card no-print">
        <h3>Gestión de la Etapa Actual</h3>
        <div class="alert alert-warning">
          <strong>Acción restringida por carril BPMN:</strong> La etapa actual (<em>${escapeHtml(meta.bpmnStep)}</em>)
          corresponde exclusivamente al perfil <strong>${escapeHtml(meta.ownerLabel)}</strong>.
          Su sesión actual (<strong>${escapeHtml(state.currentUser.roleLabel)}</strong>) solo tiene acceso de consulta.
        </div>
      </div>
    `;
  }

  if (req.estado === 'RECIBIDO_VENTANILLA') {
    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Actividad 2: Verificar Requisitos Formales y Expediente en Quipux (Decisión 1)</h3>
          <p class="muted small">Revise la integridad y legibilidad de los 3 documentos habilitantes antes de decidir.</p>
        </div>
        <div class="stack-sm">
          <label class="checkbox-label">
            <input type="checkbox" id="v-chk-cedula" />
            <span>Cédula vigente de estudiante y representante completa y legible</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="v-chk-planilla" />
            <span>Planilla de servicio básico válida (verifica zonificación en Distrito 17D07)</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="v-chk-certificado" />
            <span>Certificado de matrícula o promoción previa completo</span>
          </label>
        </div>
        <div class="form-group">
          <label for="v-observacion">Observación de Ventanilla (obligatoria si devuelve para subsanación)</label>
          <textarea id="v-observacion" rows="2" placeholder="Indique conformidad o detalle exacto de los documentos a corregir..."></textarea>
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div class="flex-row gap-sm">
          <button type="button" id="btn-vent-validar" class="btn btn-success">
            Decisión 1 (Sí): Validar y enviar a Planificación
          </button>
          <button type="button" id="btn-vent-devolver" class="btn btn-warning">
            Decisión 1 (No): Devolver para subsanación
          </button>
        </div>
      </div>
    `;
  }

  if (req.estado === 'EN_SUBSANACION') {
    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Actividad 3: Subsanar y Reenviar Documentación Corregida</h3>
          <p class="muted small">Corrija los datos o documentos señalados por Ventanilla Única para reingresar el expediente.</p>
        </div>
        <div class="alert alert-warning small">
          <strong>Observación recibida de Ventanilla:</strong> ${escapeHtml(req.validacionVentanilla?.observacion || '')}
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label for="sub-parroquia">Parroquia domiciliaria</label>
            <select id="sub-parroquia">
              ${PARROQUIAS_17D07.map(
                (p) => `<option value="${escapeHtml(p)}" ${p === req.representante.parroquia ? 'selected' : ''}>${escapeHtml(p)}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="sub-direccion">Dirección domiciliaria</label>
            <input type="text" id="sub-direccion" value="${escapeHtml(req.representante.direccion)}" />
          </div>
        </div>
        <div class="grid-3">
          <div class="doc-box">
            <label class="checkbox-label">
              <input type="checkbox" id="sub-doc-cedula" checked />
              <span>Cédula corregida/verificada</span>
            </label>
            <input type="file" id="sub-file-cedula" accept=".pdf,.png,.jpg,.jpeg" class="file-input" />
            <small id="sub-name-cedula" class="muted">${escapeHtml(req.documentos.cedula.archivo)}</small>
          </div>
          <div class="doc-box">
            <label class="checkbox-label">
              <input type="checkbox" id="sub-doc-planilla" checked />
              <span>Planilla servicio básico corregida</span>
            </label>
            <input type="file" id="sub-file-planilla" accept=".pdf,.png,.jpg,.jpeg" class="file-input" />
            <small id="sub-name-planilla" class="muted">${escapeHtml(req.documentos.planilla.archivo)}</small>
          </div>
          <div class="doc-box">
            <label class="checkbox-label">
              <input type="checkbox" id="sub-doc-cert" checked />
              <span>Certificado previo corregido</span>
            </label>
            <input type="file" id="sub-file-cert" accept=".pdf,.png,.jpg,.jpeg" class="file-input" />
            <small id="sub-name-cert" class="muted">${escapeHtml(req.documentos.certificadoPrevio.archivo)}</small>
          </div>
        </div>
        <div class="form-group">
          <label for="sub-nota">Detalle de subsanación realizada *</label>
          <textarea id="sub-nota" rows="2" placeholder="Ej. Se adjuntó planilla legible actualizada..."></textarea>
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div>
          <button type="button" id="btn-sub-reenviar" class="btn btn-primary">
            Reenviar documentación corregida (Reingreso a Act. 2)
          </button>
        </div>
      </div>
    `;
  }

  if (req.estado === 'VALIDADO_FORMAL') {
    const freeRequested = getAvailableSeats(reqSchool);
    const alternativeCandidates = state.schools.filter(
      (s) => s.id !== req.plantelSolicitadoId && getAvailableSeats(s) > 0
    );

    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Actividad 4 y 5: Consultar Disponibilidad AMIE / Carmenta (Decisión 2)</h3>
          <p class="muted small">Verifique el aforo máximo AMIE de la institución solicitada antes de enviar a Auditoría o proponer una alternativa.</p>
        </div>

        <div class="alert ${freeRequested > 0 ? 'alert-success' : 'alert-warning'}">
          <strong>Consulta Interoperable AMIE / Carmenta (Simulada):</strong><br />
          Plantel solicitado: <strong>${escapeHtml(reqSchool?.nombre || '—')}</strong> (AMIE ${escapeHtml(reqSchool?.amie || '')})<br />
          Aforo máximo: <strong>${reqSchool?.aforoMaximo ?? 0}</strong> •
          Matriculados: <strong>${reqSchool?.matriculados ?? 0}</strong> •
          Cupos disponibles: <strong>${freeRequested}</strong>
          ${
            freeRequested === 0
              ? '<br /><em>Sin cupo disponible: la regla BPMN bloquea el avance directo y exige ejecutar la Actividad 5 (Proponer institución alternativa).</em>'
              : ''
          }
        </div>

        <div class="flex-row gap-sm">
          <button type="button" id="btn-plan-confirmar" class="btn btn-success">
            Decisión 2 (Sí): Confirmar cupo disponible y enviar a Auditoría
          </button>
        </div>

        <hr />
        <div>
          <h4>Actividad 5: Proponer Institución Alternativa Cercana (Circuito 17D07)</h4>
          <p class="muted small">Si no existe cupo en la primera opción, seleccione un plantel cercano con disponibilidad.</p>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label for="plan-alt-school">Plantel alternativo disponible *</label>
            <select id="plan-alt-school">
              <option value="">Seleccione institución alternativa...</option>
              ${alternativeCandidates
                .map(
                  (s) =>
                    `<option value="${s.id}">${escapeHtml(s.nombre)} — ${escapeHtml(s.parroquia)} (${escapeHtml(s.circuito)} • ${getAvailableSeats(s)} cupos)</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="plan-alt-just">Justificación de cercanía / circuito *</label>
            <input type="text" id="plan-alt-just" placeholder="Ej. Plantel disponible dentro del mismo circuito educativo..." />
          </div>
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div>
          <button type="button" id="btn-plan-alternativa" class="btn btn-warning">
            Decisión 2 (No): Proponer alternativa al Representante
          </button>
        </div>
      </div>
    `;
  }

  if (req.estado === 'PENDIENTE_ACEPTACION') {
    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Decisión 2B: ¿Acepta la Institución Alternativa Propuesta?</h3>
          <p class="muted small">Ajuste normativo verificado: ningún traslado procede sin la conformidad expresa del Representante Legal.</p>
        </div>
        <div class="alert alert-info">
          <strong>Propuesta de Planificación Distrital:</strong><br />
          Plantel alternativo: <strong>${escapeHtml(altSchool?.nombre || '—')}</strong> (${escapeHtml(altSchool?.parroquia || '')} • Circuito ${escapeHtml(altSchool?.circuito || '')})<br />
          Cupos actuales disponibles: <strong>${getAvailableSeats(altSchool)}</strong><br />
          Justificación técnica: ${escapeHtml(req.propuestaAlternativa?.justificacion || '')}
        </div>
        <div class="form-group">
          <label for="rep-alt-comentario">Comentario o motivo de rechazo (obligatorio si rechaza)</label>
          <textarea id="rep-alt-comentario" rows="2" placeholder="Indique su conformidad o el motivo por el cual no acepta la opción propuesta..."></textarea>
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div class="flex-row gap-sm">
          <button type="button" id="btn-alt-aceptar" class="btn btn-success">
            Sí acepta: Aceptar alternativa y enviar a Auditoría
          </button>
          <button type="button" id="btn-alt-rechazar" class="btn btn-danger">
            No acepta: Rechazar y archivar trámite (Fin 1)
          </button>
        </div>
      </div>
    `;
  }

  if (req.estado === 'EN_AUDITORIA') {
    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Actividad 6: Auditar Expediente y Validar Normativa Ministerial (Decisión 3)</h3>
          <p class="muted small">
            Plantel a formalizar: <strong>${escapeHtml(assignedSchool?.nombre || reqSchool?.nombre || '—')}</strong>
            (${req.esPrimeraOpcion ? 'Primera opción solicitada' : 'Alternativa aceptada por representante'}).
          </p>
        </div>
        <div class="stack-sm">
          <label class="checkbox-label">
            <input type="checkbox" id="dir-chk-duplicidad" />
            <span>Verificada inexistencia de duplicidad de matrícula en Carmenta</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="dir-chk-loei" />
            <span>Cumple zonificación, criterios de prioridad de atención y normativa LOEI / MINEDUC</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="dir-chk-firma" />
            <span>Aplicar firma electrónica distrital simulada</span>
          </label>
        </div>
        <div class="form-group">
          <label for="dir-resolucion">Resolución motivada (obligatoria para aprobar o denegar) *</label>
          <textarea id="dir-resolucion" rows="2" placeholder="Fundamente la aprobación jurídica o el motivo legal de denegación..."></textarea>
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div class="flex-row gap-sm">
          <button type="button" id="btn-dir-aprobar" class="btn btn-success">
            Decisión 3 (Sí): Aprobar traslado
          </button>
          <button type="button" id="btn-dir-denegar" class="btn btn-danger">
            Decisión 3 (No): Denegar traslado (Fin 1)
          </button>
        </div>
      </div>
    `;
  }

  if (req.estado === 'APROBADO_DIRECCION') {
    const freeAssigned = getAvailableSeats(assignedSchool);
    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Actividad 7: Registrar Asignación y Actualizar Matrícula en Carmenta</h3>
          <p class="muted small">
            Resolución aprobatoria: <strong>${escapeHtml(req.auditoria?.codigoResolucion || '')}</strong> •
            Plantel asignado: <strong>${escapeHtml(assignedSchool?.nombre || '—')}</strong> (Cupos libres: ${freeAssigned})
          </p>
        </div>
        <div class="form-group">
          <label for="carmenta-codigo">Código de registro Carmenta (opcional, se autogenera si queda vacío)</label>
          <input type="text" id="carmenta-codigo" placeholder="Ej. CRM-2026-8806" />
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div>
          <button type="button" id="btn-carmenta-ejecutar" class="btn btn-primary">
            Registrar asignación y descontar cupo en Carmenta
          </button>
        </div>
      </div>
    `;
  }

  if (req.estado === 'MATRICULA_ACTUALIZADA') {
    return `
      <div class="card action-panel stack-md no-print">
        <div>
          <h3>Actividad 8: Notificar Resolución y Emitir Certificado de Cupo</h3>
          <p class="muted small">
            Matrícula actualizada en Carmenta: <strong>${escapeHtml(req.carmenta?.codigoRegistro || '')}</strong>.
            Emita el certificado oficial para finalizar el proceso.
          </p>
        </div>
        <div class="form-group">
          <label for="cert-observacion">Canal / nota de notificación ciudadana</label>
          <input type="text" id="cert-observacion" placeholder="Ej. Notificado vía correo ficticio y ventanilla..." />
        </div>
        <div id="detail-action-error" class="alert alert-danger hidden"></div>
        <div>
          <button type="button" id="btn-emitir-certificado" class="btn btn-success">
            Emitir certificado de cupo y finalizar (Fin 2)
          </button>
        </div>
      </div>
    `;
  }

  return '';
}

function renderCertificateHtml(req, assignedSchool) {
  return `
    <div class="card certificate-box">
      <div class="flex-between wrap gap-sm mb-sm">
        <div>
          <h3>Certificado de Asignación de Cupo y Traslado Estudiantil (Prototipo)</h3>
          <p class="muted small">Dirección Distrital 17D07 Quitumbe – Educación</p>
        </div>
        <button type="button" id="btn-print-cert" class="btn btn-outline btn-sm no-print">
          Imprimir / Guardar PDF
        </button>
      </div>
      <div class="grid-2 small">
        <div>
          <p><strong>Código Certificado:</strong> ${escapeHtml(req.certificado?.codigoCertificado || '—')}</p>
          <p><strong>Expediente Quipux:</strong> ${escapeHtml(req.id)}</p>
          <p><strong>Resolución Distrital:</strong> ${escapeHtml(req.auditoria?.codigoResolucion || '—')}</p>
          <p><strong>Registro Carmenta:</strong> ${escapeHtml(req.carmenta?.codigoRegistro || '—')}</p>
        </div>
        <div>
          <p><strong>Estudiante:</strong> ${escapeHtml(req.estudiante.nombres)} (CI ${escapeHtml(req.estudiante.cedula)})</p>
          <p><strong>Nivel / Grado:</strong> ${escapeHtml(req.estudiante.nivel)}</p>
          <p><strong>Institución Asignada:</strong> ${escapeHtml(assignedSchool?.nombre || '—')} (AMIE ${escapeHtml(assignedSchool?.amie || '')})</p>
          <p><strong>Fecha de Emisión:</strong> ${escapeHtml(formatDate(req.certificado?.fecha))}</p>
        </div>
      </div>
    </div>
  `;
}

function showDetailError(message) {
  const errBox = document.getElementById('detail-action-error');
  if (errBox) {
    errBox.textContent = message;
    errBox.classList.remove('hidden');
  }
}

function updateRequestInState(updatedReq, updatedSchools = null) {
  state.requests = state.requests.map((r) => (r.id === updatedReq.id ? updatedReq : r));
  if (updatedSchools) {
    state.schools = updatedSchools;
  }
  saveData();
  updateTabCounts();
  renderRequestDetail();
}

function bindDetailActionHandlers(req) {
  const printBtn = document.getElementById('btn-print-cert');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Act 2: Ventanilla
  const btnValidar = document.getElementById('btn-vent-validar');
  const btnDevolver = document.getElementById('btn-vent-devolver');
  if (btnValidar && btnDevolver) {
    const readVentPayload = () => ({
      cedulaOk: document.getElementById('v-chk-cedula').checked,
      planillaOk: document.getElementById('v-chk-planilla').checked,
      certificadoOk: document.getElementById('v-chk-certificado').checked,
      observacion: document.getElementById('v-observacion').value,
    });
    btnValidar.addEventListener('click', () => {
      try {
        const updated = processVentanillaReview(req, state.currentUser, 'VALIDAR', readVentPayload());
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
    btnDevolver.addEventListener('click', () => {
      try {
        const updated = processVentanillaReview(req, state.currentUser, 'DEVOLVER', readVentPayload());
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }

  // Act 3: Subsanación
  const btnReenviar = document.getElementById('btn-sub-reenviar');
  if (btnReenviar) {
    bindFilePreview('sub-file-cedula', 'sub-doc-cedula', 'sub-name-cedula');
    bindFilePreview('sub-file-planilla', 'sub-doc-planilla', 'sub-name-planilla');
    bindFilePreview('sub-file-cert', 'sub-doc-cert', 'sub-name-cert');

    btnReenviar.addEventListener('click', () => {
      try {
        const updated = resubmitCorrectedDocs(req, state.currentUser, {
          parroquia: document.getElementById('sub-parroquia').value,
          direccion: document.getElementById('sub-direccion').value,
          notaSubsanacion: document.getElementById('sub-nota').value,
          docCedulaAdjunto: document.getElementById('sub-doc-cedula').checked,
          docPlanillaAdjunto: document.getElementById('sub-doc-planilla').checked,
          docCertificadoAdjunto: document.getElementById('sub-doc-cert').checked,
          docCedulaNombre: document.getElementById('sub-name-cedula').textContent,
          docPlanillaNombre: document.getElementById('sub-name-planilla').textContent,
          docCertificadoNombre: document.getElementById('sub-name-cert').textContent,
        });
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }

  // Act 4 & 5: Planificación
  const btnConfirmCupo = document.getElementById('btn-plan-confirmar');
  const btnPropAlt = document.getElementById('btn-plan-alternativa');
  if (btnConfirmCupo && btnPropAlt) {
    btnConfirmCupo.addEventListener('click', () => {
      try {
        const updated = processPlanningEvaluation(req, state.currentUser, state.schools, 'CONFIRMAR_CUPO_DIRECTO', {});
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
    btnPropAlt.addEventListener('click', () => {
      try {
        const updated = processPlanningEvaluation(req, state.currentUser, state.schools, 'PROPONER_ALTERNATIVA', {
          plantelAlternativoId: document.getElementById('plan-alt-school').value,
          justificacion: document.getElementById('plan-alt-just').value,
        });
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }

  // Decisión 2B: Aceptación Ciudadana
  const btnAceptarAlt = document.getElementById('btn-alt-aceptar');
  const btnRechazarAlt = document.getElementById('btn-alt-rechazar');
  if (btnAceptarAlt && btnRechazarAlt) {
    btnAceptarAlt.addEventListener('click', () => {
      try {
        const comment = document.getElementById('rep-alt-comentario').value;
        const updated = processAlternativeAcceptance(req, state.currentUser, state.schools, true, comment);
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
    btnRechazarAlt.addEventListener('click', () => {
      try {
        const comment = document.getElementById('rep-alt-comentario').value;
        const updated = processAlternativeAcceptance(req, state.currentUser, state.schools, false, comment);
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }

  // Act 6: Auditoría Director
  const btnAprobarDir = document.getElementById('btn-dir-aprobar');
  const btnDenegarDir = document.getElementById('btn-dir-denegar');
  if (btnAprobarDir && btnDenegarDir) {
    const readDirPayload = () => ({
      sinDuplicidad: document.getElementById('dir-chk-duplicidad').checked,
      cumplePrioridad: document.getElementById('dir-chk-loei').checked,
      firmaElectronicaSimulada: document.getElementById('dir-chk-firma').checked,
      resolucion: document.getElementById('dir-resolucion').value,
    });
    btnAprobarDir.addEventListener('click', () => {
      try {
        const updated = processDirectorAudit(req, state.currentUser, 'APROBAR', readDirPayload());
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
    btnDenegarDir.addEventListener('click', () => {
      try {
        const updated = processDirectorAudit(req, state.currentUser, 'DENEGAR', readDirPayload());
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }

  // Act 7: Carmenta
  const btnCarmenta = document.getElementById('btn-carmenta-ejecutar');
  if (btnCarmenta) {
    btnCarmenta.addEventListener('click', () => {
      try {
        const { updatedRequest, updatedSchools } = registerCarmentaAssignment(req, state.currentUser, state.schools, {
          codigoRegistro: document.getElementById('carmenta-codigo').value,
        });
        updateRequestInState(updatedRequest, updatedSchools);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }

  // Act 8: Certificado
  const btnCert = document.getElementById('btn-emitir-certificado');
  if (btnCert) {
    btnCert.addEventListener('click', () => {
      try {
        const updated = issueCertificateAndNotify(req, state.currentUser, {
          observacionEntrega: document.getElementById('cert-observacion').value,
        });
        updateRequestInState(updated);
      } catch (err) {
        showDetailError(err.message);
      }
    });
  }
}

function bindFilePreview(fileInputId, checkId, labelId) {
  const fileEl = document.getElementById(fileInputId);
  const checkEl = document.getElementById(checkId);
  const labelEl = document.getElementById(labelId);
  if (!fileEl || !checkEl || !labelEl) return;

  fileEl.addEventListener('change', () => {
    const file = fileEl.files?.[0];
    if (file) {
      checkEl.checked = true;
      labelEl.textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`;
    }
  });
}

function renderApp() {
  const loginView = document.getElementById('login-view');
  const appShell = document.getElementById('app-shell');
  const sessionBar = document.getElementById('user-session-bar');

  if (!state.currentUser) {
    loginView.classList.remove('hidden');
    appShell.classList.add('hidden');
    sessionBar.classList.add('hidden');
    return;
  }

  loginView.classList.add('hidden');
  appShell.classList.remove('hidden');
  sessionBar.classList.remove('hidden');

  const pill = document.getElementById('active-role-pill');
  pill.textContent = state.currentUser.roleLabel;
  pill.style.backgroundColor = state.currentUser.badgeColor;
  document.getElementById('active-user-name').textContent = `${state.currentUser.fullName} (${state.currentUser.username})`;
  document.getElementById('quick-role-switch').value = state.currentUser.id;

  updateTabCounts();
  if (state.selectedRequestId) {
    openRequestDetail(state.selectedRequestId);
  } else {
    switchTab(state.activeTab || 'bandeja');
  }
}

function setupEventListeners() {
  // Login form
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const errEl = document.getElementById('login-error');

    const user = DEMO_USERS.find((u) => u.username === username && u.passwordDemo === password);
    if (!user) {
      errEl.textContent = 'Credenciales de demostración inválidas. Use uno de los usuarios listados con clave "demo123".';
      errEl.classList.remove('hidden');
      return;
    }

    errEl.classList.add('hidden');
    saveSession(user);
    state.activeTab = 'bandeja';
    state.selectedRequestId = null;
    renderApp();
  });

  // Logout & Quick Role Switch
  document.getElementById('btn-logout').addEventListener('click', () => {
    saveSession(null);
    state.selectedRequestId = null;
    renderApp();
  });

  document.getElementById('quick-role-switch').addEventListener('change', (e) => {
    const selectedId = e.target.value;
    const user = DEMO_USERS.find((u) => u.id === selectedId);
    if (user) {
      saveSession(user);
      renderApp();
    }
  });

  // Main navigation tabs
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.addEventListener('click', () => switchTab(tab.dataset.tab));
  });

  document.getElementById('btn-go-new-from-inbox').addEventListener('click', () => switchTab('nueva'));
  document.getElementById('btn-go-dashboard').addEventListener('click', () => switchTab('seguimiento'));
  document.getElementById('btn-back-detail').addEventListener('click', () => {
    state.selectedRequestId = null;
    switchTab(state.activeTab === 'nueva' ? 'expedientes' : state.activeTab);
  });

  // File previews in Act 1
  bindFilePreview('doc-cedula-file', 'doc-cedula-check', 'doc-cedula-name');
  bindFilePreview('doc-planilla-file', 'doc-planilla-check', 'doc-planilla-name');
  bindFilePreview('doc-certificado-file', 'doc-certificado-check', 'doc-certificado-name');

  // Autofill demo button in Act 1
  document.getElementById('btn-autofill-demo').addEventListener('click', () => {
    document.getElementById('est-cedula').value = '1790008811';
    document.getElementById('est-nombres').value = 'Sebastián Andrés Paredes León';
    document.getElementById('est-nivel').value = '8.º EGB (Superior)';
    document.getElementById('est-origen').value = 'U.E. Fiscal Centro Sur (Demo)';
    document.getElementById('rep-cedula').value = '1780008811';
    document.getElementById('rep-nombres').value = 'María Elena Torres (Demo)';
    document.getElementById('rep-telefono').value = '0990008811';
    document.getElementById('rep-correo').value = 'rep.ciudadano.demo@ejemplo.ec';
    document.getElementById('rep-parroquia').value = 'Quitumbe';
    document.getElementById('rep-direccion').value = 'Av. Cóndor Ñan y Quitumbe Ñan (Demo)';
    document.getElementById('req-plantel').value = 'IE-17D07-02';
    document.getElementById('req-motivo').value = 'Cambio de domicilio dentro del Distrito 17D07';
    document.getElementById('doc-cedula-check').checked = true;
    document.getElementById('doc-planilla-check').checked = true;
    document.getElementById('doc-certificado-check').checked = true;
    document.getElementById('doc-cedula-name').textContent = 'cedulas_demo_autocompletado.pdf';
    document.getElementById('doc-planilla-name').textContent = 'planilla_demo_autocompletado.pdf';
    document.getElementById('doc-certificado-name').textContent = 'certificado_demo_autocompletado.pdf';
  });

  // Submit Act 1
  document.getElementById('new-request-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const feedback = document.getElementById('new-request-feedback');

    try {
      const created = createTransferRequest(state.requests, state.currentUser, {
        estCedula: document.getElementById('est-cedula').value,
        estNombres: document.getElementById('est-nombres').value,
        estNivel: document.getElementById('est-nivel').value,
        estOrigen: document.getElementById('est-origen').value,
        repCedula: document.getElementById('rep-cedula').value,
        repNombres: document.getElementById('rep-nombres').value,
        repTelefono: document.getElementById('rep-telefono').value,
        repCorreo: document.getElementById('rep-correo').value,
        repParroquia: document.getElementById('rep-parroquia').value,
        repDireccion: document.getElementById('rep-direccion').value,
        plantelSolicitadoId: document.getElementById('req-plantel').value,
        motivoTraslado: document.getElementById('req-motivo').value,
        docCedulaAdjunto: document.getElementById('doc-cedula-check').checked,
        docPlanillaAdjunto: document.getElementById('doc-planilla-check').checked,
        docCertificadoAdjunto: document.getElementById('doc-certificado-check').checked,
        docCedulaNombre: document.getElementById('doc-cedula-name').textContent,
        docPlanillaNombre: document.getElementById('doc-planilla-name').textContent,
        docCertificadoNombre: document.getElementById('doc-certificado-name').textContent,
      });

      state.requests = [created, ...state.requests];
      saveData();
      updateTabCounts();

      e.target.reset();
      document.getElementById('doc-cedula-name').textContent = 'Sin archivo seleccionado';
      document.getElementById('doc-planilla-name').textContent = 'Sin archivo seleccionado';
      document.getElementById('doc-certificado-name').textContent = 'Sin archivo seleccionado';

      feedback.className = 'alert alert-success';
      feedback.innerHTML = `Solicitud <strong>${escapeHtml(created.id)}</strong> registrada exitosamente en estado <strong>RECIBIDO_VENTANILLA</strong>. Puede seguirla en <em>Expedientes y Trazabilidad</em>.`;
      feedback.classList.remove('hidden');
    } catch (err) {
      feedback.className = 'alert alert-danger';
      feedback.textContent = err.message;
      feedback.classList.remove('hidden');
    }
  });

  document.getElementById('btn-reset-new-form').addEventListener('click', () => {
    const feedback = document.getElementById('new-request-feedback');
    feedback.classList.add('hidden');
    document.getElementById('doc-cedula-name').textContent = 'Sin archivo seleccionado';
    document.getElementById('doc-planilla-name').textContent = 'Sin archivo seleccionado';
    document.getElementById('doc-certificado-name').textContent = 'Sin archivo seleccionado';
  });

  // Filters
  document.getElementById('filter-search').addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    renderRequestsTable();
  });
  document.getElementById('filter-status').addEventListener('change', (e) => {
    state.filters.status = e.target.value;
    renderRequestsTable();
  });
  document.getElementById('filter-parroquia').addEventListener('change', (e) => {
    state.filters.parroquia = e.target.value;
    renderRequestsTable();
  });

  // Restore demo data
  document.getElementById('btn-restore-demo').addEventListener('click', () => {
    if (!window.confirm('¿Desea restaurar los expedientes y cupos AMIE iniciales de demostración?')) {
      return;
    }
    state.requests = structuredClone(INITIAL_REQUESTS);
    state.schools = structuredClone(INITIAL_SCHOOLS);
    saveData();
    updateTabCounts();
    renderDashboard();
    refreshSchoolSelectInNewForm();
  });
}

function init() {
  loadStateFromStorage();
  populateStaticSelects();
  renderDemoProfilesOnLogin();
  setupEventListeners();
  renderApp();
}

init();
