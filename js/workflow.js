/**
 * MOTOR DE FLUJO BPM, ESTADOS, REGLAS DE NEGOCIO Y PERMISOS
 * ---------------------------------------------------------
 * Implementa fielmente las 8 actividades, 4 carriles (swimlanes) y 4 compuertas XOR
 * del diagrama BPMN: "Gestión de Traslados Estudiantiles y Asignación de Cupos (Distrito 17D07)".
 */

import { PARROQUIAS_17D07 } from './data.js';

export const STATUS_META = {
  RECIBIDO_VENTANILLA: {
    label: 'Recibido en Ventanilla',
    badgeClass: 'badge-info',
    ownerRole: 'ATENCION_CIUDADANA',
    ownerLabel: 'Analista de Atención Ciudadana',
    bpmnStep: 'Act. 2: Verificar requisitos formales (Decisión 1)',
    isFinal: false,
  },
  EN_SUBSANACION: {
    label: 'Devuelto para Subsanación',
    badgeClass: 'badge-warning',
    ownerRole: 'REPRESENTANTE',
    ownerLabel: 'Representante Legal (Solicitante)',
    bpmnStep: 'Act. 3: Subsanar y reenviar documentación corregida',
    isFinal: false,
  },
  VALIDADO_FORMAL: {
    label: 'Validado Formalmente',
    badgeClass: 'badge-purple',
    ownerRole: 'PLANIFICACION',
    ownerLabel: 'Analista de Planificación y Regulación',
    bpmnStep: 'Act. 4 / 5: Consultar cupos AMIE y Carmenta (Decisión 2)',
    isFinal: false,
  },
  PENDIENTE_ACEPTACION: {
    label: 'Pendiente Aceptación Ciudadana',
    badgeClass: 'badge-warning',
    ownerRole: 'REPRESENTANTE',
    ownerLabel: 'Representante Legal (Solicitante)',
    bpmnStep: 'Decisión 2B: ¿Acepta institución alternativa propuesta?',
    isFinal: false,
  },
  EN_AUDITORIA: {
    label: 'En Auditoría Directiva',
    badgeClass: 'badge-amber',
    ownerRole: 'DIRECTOR',
    ownerLabel: 'Director Distrital 17D07',
    bpmnStep: 'Act. 6: Auditar expediente y validar normativa MINEDUC (Decisión 3)',
    isFinal: false,
  },
  APROBADO_DIRECCION: {
    label: 'Aprobado por Dirección',
    badgeClass: 'badge-teal',
    ownerRole: 'PLANIFICACION',
    ownerLabel: 'Analista de Planificación y Regulación',
    bpmnStep: 'Act. 7: Registrar asignación y actualizar matrícula en Carmenta',
    isFinal: false,
  },
  MATRICULA_ACTUALIZADA: {
    label: 'Matrícula Actualizada en Carmenta',
    badgeClass: 'badge-teal',
    ownerRole: 'ATENCION_CIUDADANA',
    ownerLabel: 'Analista de Atención Ciudadana',
    bpmnStep: 'Act. 8: Notificar resolución y emitir certificado de cupo',
    isFinal: false,
  },
  TRASLADO_EJECUTADO: {
    label: 'Traslado Aprobado y Ejecutado (Fin 2)',
    badgeClass: 'badge-success',
    ownerRole: null,
    ownerLabel: 'Trámite finalizado exitosamente',
    bpmnStep: 'Fin 2: Traslado aprobado y ejecutado',
    isFinal: true,
  },
  RECHAZADO: {
    label: 'Trámite Rechazado / Archivado (Fin 1)',
    badgeClass: 'badge-danger',
    ownerRole: null,
    ownerLabel: 'Trámite cerrado en Quipux',
    bpmnStep: 'Fin 1: Trámite rechazado (Archivado)',
    isFinal: true,
  },
};

export const STATUS_ORDER = [
  'RECIBIDO_VENTANILLA',
  'EN_SUBSANACION',
  'VALIDADO_FORMAL',
  'PENDIENTE_ACEPTACION',
  'EN_AUDITORIA',
  'APROBADO_DIRECCION',
  'MATRICULA_ACTUALIZADA',
  'TRASLADO_EJECUTADO',
  'RECHAZADO',
];

export function getAvailableSeats(school) {
  if (!school) return 0;
  return Math.max(0, Number(school.aforoMaximo) - Number(school.matriculados));
}

export function nowIsoLocal() {
  return new Date().toISOString();
}

function assertRole(user, expectedRole, actionName) {
  if (!user || user.role !== expectedRole) {
    const expectedLabel = STATUS_META_ROLE_LABEL[expectedRole] || expectedRole;
    throw new Error(
      `Permiso denegado: la acción "${actionName}" está reservada exclusivamente al perfil "${expectedLabel}" según los carriles del BPMN.`
    );
  }
}

export const STATUS_META_ROLE_LABEL = {
  REPRESENTANTE: 'Representante Legal (Solicitante)',
  ATENCION_CIUDADANA: 'Analista de Atención Ciudadana',
  PLANIFICACION: 'Analista de Planificación y Regulación',
  DIRECTOR: 'Director Distrital 17D07',
};

function isValidTenDigitId(value) {
  return /^\d{10}$/.test(String(value || '').trim());
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function generateNextId(requests) {
  const maxNum = requests.reduce((acc, item) => {
    const match = String(item.id).match(/(\d+)$/);
    const num = match ? Number(match[1]) : 0;
    return Math.max(acc, num);
  }, 0);
  const next = String(maxNum + 1).padStart(3, '0');
  return `QXP-17D07-2026-${next}`;
}

/**
 * Actividad 1: Ingresar solicitud y documentos habilitantes (Representante Legal)
 */
export function createTransferRequest(requests, user, payload) {
  assertRole(user, 'REPRESENTANTE', 'Ingresar solicitud de traslado (Act. 1)');

  const errors = [];
  if (!isValidTenDigitId(payload.estCedula)) {
    errors.push('La cédula ficticia del estudiante debe tener exactamente 10 dígitos numéricos.');
  }
  if (!String(payload.estNombres || '').trim()) {
    errors.push('Los nombres y apellidos del estudiante son obligatorios.');
  }
  if (!String(payload.estNivel || '').trim()) {
    errors.push('El grado o nivel educativo es obligatorio.');
  }
  if (!String(payload.estOrigen || '').trim()) {
    errors.push('La institución educativa de origen es obligatoria.');
  }

  if (!isValidTenDigitId(payload.repCedula)) {
    errors.push('La cédula ficticia del representante debe tener exactamente 10 dígitos numéricos.');
  }
  if (!String(payload.repNombres || '').trim()) {
    errors.push('El nombre del representante legal es obligatorio.');
  }
  if (!String(payload.repTelefono || '').trim()) {
    errors.push('El teléfono de contacto ficticio es obligatorio.');
  }
  if (!isValidEmail(payload.repCorreo)) {
    errors.push('Ingrese un correo electrónico ficticio válido para notificaciones.');
  }
  if (!PARROQUIAS_17D07.includes(payload.repParroquia)) {
    errors.push('Seleccione una parroquia válida perteneciente al Distrito 17D07 Quitumbe.');
  }
  if (!String(payload.repDireccion || '').trim()) {
    errors.push('La dirección domiciliaria referencial es obligatoria.');
  }

  if (!String(payload.plantelSolicitadoId || '').trim()) {
    errors.push('Debe seleccionar la institución fiscal solicitada.');
  }
  if (!String(payload.motivoTraslado || '').trim()) {
    errors.push('El motivo del traslado es obligatorio.');
  }

  if (!payload.docCedulaAdjunto) {
    errors.push('Falta adjuntar/confirmar el documento habilitante: Cédula de estudiante y representante.');
  }
  if (!payload.docPlanillaAdjunto) {
    errors.push('Falta adjuntar/confirmar el documento habilitante: Planilla de servicio básico.');
  }
  if (!payload.docCertificadoAdjunto) {
    errors.push('Falta adjuntar/confirmar el documento habilitante: Certificado de matrícula o promoción previa.');
  }

  if (errors.length > 0) {
    throw new Error(errors.join(' '));
  }

  const ts = nowIsoLocal();
  const id = generateNextId(requests);
  const newRequest = {
    id,
    createdAt: ts,
    updatedAt: ts,
    estado: 'RECIBIDO_VENTANILLA',
    estudiante: {
      cedula: payload.estCedula.trim(),
      nombres: payload.estNombres.trim(),
      nivel: payload.estNivel,
      plantelOrigen: payload.estOrigen.trim(),
    },
    representante: {
      cedula: payload.repCedula.trim(),
      nombres: payload.repNombres.trim(),
      telefono: payload.repTelefono.trim(),
      correo: payload.repCorreo.trim(),
      parroquia: payload.repParroquia,
      direccion: payload.repDireccion.trim(),
    },
    motivoTraslado: payload.motivoTraslado.trim(),
    plantelSolicitadoId: payload.plantelSolicitadoId,
    plantelAlternativoId: null,
    plantelAsignadoId: null,
    esPrimeraOpcion: null,
    documentos: {
      cedula: { adjunto: true, archivo: payload.docCedulaNombre || 'cedulas_habilitantes_demo.pdf' },
      planilla: { adjunto: true, archivo: payload.docPlanillaNombre || 'planilla_servicio_demo.pdf' },
      certificadoPrevio: { adjunto: true, archivo: payload.docCertificadoNombre || 'certificado_matricula_demo.pdf' },
    },
    validacionVentanilla: null,
    devolucionesCount: 0,
    propuestaAlternativa: null,
    auditoria: null,
    carmenta: null,
    certificado: null,
    motivoCierre: null,
    historial: [
      {
        fecha: ts,
        rol: user.roleLabel,
        actividad: '1. Ingresar solicitud y documentos habilitantes',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: `Trámite ${id} ingresado por ${user.username} con 3 documentos habilitantes.`,
      },
    ],
  };

  return newRequest;
}

/**
 * Actividad 2 y Decisión 1: Verificar requisitos formales en Quipux (Atención Ciudadana)
 */
export function processVentanillaReview(req, user, decision, payload) {
  assertRole(user, 'ATENCION_CIUDADANA', 'Verificar requisitos formales (Act. 2)');
  if (req.estado !== 'RECIBIDO_VENTANILLA') {
    throw new Error(`El trámite ${req.id} no está en estado RECIBIDO_VENTANILLA.`);
  }

  const ts = nowIsoLocal();
  const cedulaOk = Boolean(payload.cedulaOk);
  const planillaOk = Boolean(payload.planillaOk);
  const certificadoOk = Boolean(payload.certificadoOk);
  const observacion = String(payload.observacion || '').trim();

  if (decision === 'VALIDAR') {
    if (!cedulaOk || !planillaOk || !certificadoOk) {
      throw new Error(
        'Decisión 1 (Sí): Para validar y enviar a Planificación debe verificar que los 3 documentos habilitantes estén completos y legibles.'
      );
    }
    return {
      ...req,
      updatedAt: ts,
      estado: 'VALIDADO_FORMAL',
      validacionVentanilla: {
        cedulaOk,
        planillaOk,
        certificadoOk,
        observacion: observacion || 'Documentación completa y legible verificada en Quipux.',
        analista: user.username,
        fecha: ts,
      },
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: '2. Verificar requisitos formales (Decisión 1: Sí)',
          estadoNuevo: 'VALIDADO_FORMAL',
          detalle: observacion || 'Documentación completa y legible. Expediente pasa a Planificación.',
        },
      ],
    };
  }

  if (decision === 'DEVOLVER') {
    if (!observacion) {
      throw new Error(
        'Decisión 1 (No): Para devolver el expediente a subsanación debe ingresar obligatoriamente una observación indicando qué corregir.'
      );
    }
    return {
      ...req,
      updatedAt: ts,
      estado: 'EN_SUBSANACION',
      devolucionesCount: (req.devolucionesCount || 0) + 1,
      validacionVentanilla: {
        cedulaOk,
        planillaOk,
        certificadoOk,
        observacion,
        analista: user.username,
        fecha: ts,
      },
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: '2. Verificar requisitos formales (Decisión 1: No - Incompleta)',
          estadoNuevo: 'EN_SUBSANACION',
          detalle: `Devuelto para subsanación: ${observacion}`,
        },
      ],
    };
  }

  throw new Error('Decisión de ventanilla no reconocida.');
}

/**
 * Actividad 3: Subsanar y reenviar documentación corregida (Representante Legal)
 */
export function resubmitCorrectedDocs(req, user, payload) {
  assertRole(user, 'REPRESENTANTE', 'Subsanar y reenviar documentación (Act. 3)');
  if (req.estado !== 'EN_SUBSANACION') {
    throw new Error(`El trámite ${req.id} no se encuentra en estado EN_SUBSANACION.`);
  }

  const notaSubsanacion = String(payload.notaSubsanacion || '').trim();
  const parroquia = payload.parroquia || req.representante.parroquia;
  const direccion = String(payload.direccion || '').trim();

  if (!notaSubsanacion) {
    throw new Error('Debe describir la corrección realizada antes de reenviar el expediente.');
  }
  if (!direccion) {
    throw new Error('La dirección domiciliaria no puede quedar vacía.');
  }
  if (!payload.docCedulaAdjunto || !payload.docPlanillaAdjunto || !payload.docCertificadoAdjunto) {
    throw new Error('Debe confirmar los 3 documentos habilitantes corregidos para reingresar a Ventanilla.');
  }

  const ts = nowIsoLocal();
  return {
    ...req,
    updatedAt: ts,
    estado: 'RECIBIDO_VENTANILLA',
    representante: {
      ...req.representante,
      parroquia,
      direccion,
    },
    documentos: {
      cedula: {
        adjunto: true,
        archivo: payload.docCedulaNombre || req.documentos.cedula.archivo,
      },
      planilla: {
        adjunto: true,
        archivo: payload.docPlanillaNombre || req.documentos.planilla.archivo,
      },
      certificadoPrevio: {
        adjunto: true,
        archivo: payload.docCertificadoNombre || req.documentos.certificadoPrevio.archivo,
      },
    },
    historial: [
      ...req.historial,
      {
        fecha: ts,
        rol: user.roleLabel,
        actividad: '3. Subsanar y reenviar documentación corregida (Reingreso)',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: `Reingreso tras subsanación: ${notaSubsanacion}`,
      },
    ],
  };
}

/**
 * Actividad 4 (Decisión 2) y Actividad 5: Consultar cupos en AMIE/Carmenta o proponer alternativa (Planificación)
 */
export function processPlanningEvaluation(req, user, schools, action, payload) {
  assertRole(user, 'PLANIFICACION', 'Consultar disponibilidad y proponer cupo (Act. 4 y 5)');
  if (req.estado !== 'VALIDADO_FORMAL') {
    throw new Error(`El trámite ${req.id} no está en estado VALIDADO_FORMAL.`);
  }

  const requestedSchool = schools.find((s) => s.id === req.plantelSolicitadoId);
  const availableRequested = getAvailableSeats(requestedSchool);
  const ts = nowIsoLocal();

  if (action === 'CONFIRMAR_CUPO_DIRECTO') {
    if (availableRequested <= 0) {
      throw new Error(
        `Decisión 2 (No): El plantel solicitado "${requestedSchool?.nombre || req.plantelSolicitadoId}" tiene 0 cupos disponibles en AMIE. No puede superar el aforo; debe ejecutar la Actividad 5 (Proponer institución alternativa).`
      );
    }

    return {
      ...req,
      updatedAt: ts,
      estado: 'EN_AUDITORIA',
      plantelAsignadoId: requestedSchool.id,
      esPrimeraOpcion: true,
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: '4. Consultar disponibilidad AMIE y Carmenta (Decisión 2: Sí)',
          estadoNuevo: 'EN_AUDITORIA',
          detalle: `Cupo disponible verificado en ${requestedSchool.nombre} (${availableRequested} cupos libres). Pasa a Auditoría Directiva.`,
        },
      ],
    };
  }

  if (action === 'PROPONER_ALTERNATIVA') {
    const altId = payload.plantelAlternativoId;
    const justificacion = String(payload.justificacion || '').trim();
    const altSchool = schools.find((s) => s.id === altId);

    if (!altSchool) {
      throw new Error('Debe seleccionar una institución alternativa del Distrito 17D07.');
    }
    if (altSchool.id === req.plantelSolicitadoId) {
      throw new Error('La institución alternativa debe ser distinta al plantel solicitado originalmente.');
    }
    if (getAvailableSeats(altSchool) <= 0) {
      throw new Error(`El plantel alternativo "${altSchool.nombre}" tampoco tiene cupos disponibles en AMIE.`);
    }
    if (!justificacion) {
      throw new Error('Debe ingresar una justificación técnica de cercanía/circuito para la propuesta.');
    }

    return {
      ...req,
      updatedAt: ts,
      estado: 'PENDIENTE_ACEPTACION',
      plantelAlternativoId: altSchool.id,
      esPrimeraOpcion: false,
      propuestaAlternativa: {
        plantelAlternativoId: altSchool.id,
        justificacion,
        analista: user.username,
        fechaPropuesta: ts,
        respuestaCiudadana: null,
        comentarioCiudadano: null,
        fechaRespuesta: null,
      },
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: '4 y 5. Sin cupo en plantel solicitado -> Proponer institución alternativa',
          estadoNuevo: 'PENDIENTE_ACEPTACION',
          detalle: `Sin cupo en plantel solicitado (${availableRequested} cupos). Se propone ${altSchool.nombre} (${altSchool.circuito}): ${justificacion}`,
        },
      ],
    };
  }

  throw new Error('Acción de Planificación no válida.');
}

/**
 * Decisión 2B: ¿Representante acepta la institución alternativa propuesta? (Representante Legal - Ajuste justificado)
 */
export function processAlternativeAcceptance(req, user, schools, accepted, comentario) {
  assertRole(user, 'REPRESENTANTE', 'Aceptar o rechazar propuesta alternativa (Decisión 2B)');
  if (req.estado !== 'PENDIENTE_ACEPTACION') {
    throw new Error(`El trámite ${req.id} no está esperando aceptación ciudadana.`);
  }

  const ts = nowIsoLocal();
  const note = String(comentario || '').trim();
  const altSchool = schools.find((s) => s.id === req.plantelAlternativoId);

  if (accepted) {
    return {
      ...req,
      updatedAt: ts,
      estado: 'EN_AUDITORIA',
      plantelAsignadoId: req.plantelAlternativoId,
      propuestaAlternativa: {
        ...req.propuestaAlternativa,
        respuestaCiudadana: 'ACEPTA',
        comentarioCiudadano: note || 'Representante legal acepta expresamente la institución alternativa propuesta.',
        fechaRespuesta: ts,
      },
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: 'Decisión 2B: ¿Acepta opción? (Sí acepta)',
          estadoNuevo: 'EN_AUDITORIA',
          detalle: `Representante acepta ${altSchool?.nombre || req.plantelAlternativoId}. Pasa a Auditoría del Director Distrital.`,
        },
      ],
    };
  }

  if (!note) {
    throw new Error('Para rechazar la propuesta alternativa debe indicar el motivo del rechazo.');
  }

  return {
    ...req,
    updatedAt: ts,
    estado: 'RECHAZADO',
    propuestaAlternativa: {
      ...req.propuestaAlternativa,
      respuestaCiudadana: 'RECHAZA',
      comentarioCiudadano: note,
      fechaRespuesta: ts,
    },
    motivoCierre: `Cierre anticipado: Representante Legal rechazó el plantel alternativo (${note}).`,
    historial: [
      ...req.historial,
      {
        fecha: ts,
        rol: user.roleLabel,
        actividad: 'Decisión 2B: ¿Acepta opción? (No acepta -> Fin 1)',
        estadoNuevo: 'RECHAZADO',
        detalle: `Representante rechaza la alternativa propuesta: ${note}. Trámite archivado en Quipux.`,
      },
    ],
  };
}

/**
 * Actividad 6 y Decisión 3: Auditar expediente y validar normativa ministerial (Director Distrital 17D07)
 */
export function processDirectorAudit(req, user, decision, payload) {
  assertRole(user, 'DIRECTOR', 'Auditar expediente y validar normativa (Act. 6)');
  if (req.estado !== 'EN_AUDITORIA') {
    throw new Error(`El trámite ${req.id} no se encuentra en estado EN_AUDITORIA.`);
  }

  const ts = nowIsoLocal();
  const sinDuplicidad = Boolean(payload.sinDuplicidad);
  const cumplePrioridad = Boolean(payload.cumplePrioridad);
  const firmaElectronicaSimulada = Boolean(payload.firmaElectronicaSimulada);
  const resolucion = String(payload.resolucion || '').trim();

  if (!resolucion) {
    throw new Error('Debe redactar la resolución motivada de auditoría jurídica (obligatorio tanto para aprobar como para denegar).');
  }

  const numSuffix = String(req.id).split('-').pop() || '000';

  if (decision === 'APROBAR') {
    if (!sinDuplicidad || !cumplePrioridad || !firmaElectronicaSimulada) {
      throw new Error(
        'Decisión 3 (Sí): Para aprobar el traslado debe verificar los criterios normativos LOEI (no duplicidad y prioridad) y aplicar la firma electrónica simulada.'
      );
    }

    const codigoResolucion = `RES-17D07-2026-${numSuffix}`;
    return {
      ...req,
      updatedAt: ts,
      estado: 'APROBADO_DIRECCION',
      auditoria: {
        sinDuplicidad,
        cumplePrioridad,
        firmaElectronicaSimulada,
        resolucion,
        codigoResolucion,
        director: user.username,
        fecha: ts,
      },
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: '6. Auditar expediente y validar normativa MINEDUC (Decisión 3: Sí)',
          estadoNuevo: 'APROBADO_DIRECCION',
          detalle: `Resolución ${codigoResolucion} aprobada: ${resolucion}`,
        },
      ],
    };
  }

  if (decision === 'DENEGAR') {
    const codigoResolucion = `RES-RECH-17D07-2026-${numSuffix}`;
    return {
      ...req,
      updatedAt: ts,
      estado: 'RECHAZADO',
      auditoria: {
        sinDuplicidad,
        cumplePrioridad,
        firmaElectronicaSimulada,
        resolucion,
        codigoResolucion,
        director: user.username,
        fecha: ts,
      },
      motivoCierre: `Rechazo normativo MINEDUC / LOEI (${codigoResolucion}): ${resolucion}`,
      historial: [
        ...req.historial,
        {
          fecha: ts,
          rol: user.roleLabel,
          actividad: '6. Auditar expediente y validar normativa MINEDUC (Decisión 3: No - Rechazo)',
          estadoNuevo: 'RECHAZADO',
          detalle: `Resolución denegatoria ${codigoResolucion}: ${resolucion}`,
        },
      ],
    };
  }

  throw new Error('Decisión directiva no válida.');
}

/**
 * Actividad 7: Registrar asignación y actualizar matrícula en Carmenta (Planificación)
 * Devuelve { updatedRequest, updatedSchools }
 */
export function registerCarmentaAssignment(req, user, schools, payload) {
  assertRole(user, 'PLANIFICACION', 'Registrar asignación en Carmenta (Act. 7)');
  if (req.estado !== 'APROBADO_DIRECCION') {
    throw new Error(`El trámite ${req.id} requiere aprobación previa del Director Distrital.`);
  }

  const targetSchoolId = req.plantelAsignadoId || req.plantelSolicitadoId;
  const targetSchool = schools.find((s) => s.id === targetSchoolId);
  if (!targetSchool) {
    throw new Error('No se encontró la institución asignada en el catálogo AMIE.');
  }
  if (getAvailableSeats(targetSchool) <= 0) {
    throw new Error(
      `No es posible actualizar la matrícula en Carmenta: "${targetSchool.nombre}" ya no posee cupos disponibles.`
    );
  }

  const ts = nowIsoLocal();
  const numSuffix = String(req.id).split('-').pop() || '000';
  const codigoRegistro = String(payload.codigoRegistro || '').trim() || `CRM-2026-88${numSuffix}`;

  const updatedSchools = schools.map((s) =>
    s.id === targetSchool.id ? { ...s, matriculados: Number(s.matriculados) + 1 } : s
  );

  const updatedRequest = {
    ...req,
    updatedAt: ts,
    estado: 'MATRICULA_ACTUALIZADA',
    carmenta: {
      actualizada: true,
      codigoRegistro,
      analista: user.username,
      fecha: ts,
    },
    historial: [
      ...req.historial,
      {
        fecha: ts,
        rol: user.roleLabel,
        actividad: '7. Registrar asignación y actualizar matrícula en Carmenta',
        estadoNuevo: 'MATRICULA_ACTUALIZADA',
        detalle: `Matrícula actualizada en Carmenta (${codigoRegistro}) para ${targetSchool.nombre}. Cupo descontado del aforo AMIE.`,
      },
    ],
  };

  return { updatedRequest, updatedSchools };
}

/**
 * Actividad 8: Notificar resolución y emitir certificado de cupo (Atención Ciudadana)
 */
export function issueCertificateAndNotify(req, user, payload) {
  assertRole(user, 'ATENCION_CIUDADANA', 'Notificar resolución y emitir certificado (Act. 8)');
  if (req.estado !== 'MATRICULA_ACTUALIZADA') {
    throw new Error(
      `El trámite ${req.id} debe tener la matrícula actualizada en Carmenta antes de emitir el certificado.`
    );
  }

  const ts = nowIsoLocal();
  const numSuffix = String(req.id).split('-').pop() || '000';
  const codigoCertificado = `CERT-17D07-2026-${numSuffix}`;
  const observacionEntrega =
    String(payload.observacionEntrega || '').trim() ||
    'Notificación enviada al representante legal y certificado de cupo habilitado.';

  return {
    ...req,
    updatedAt: ts,
    estado: 'TRASLADO_EJECUTADO',
    certificado: {
      emitido: true,
      codigoCertificado,
      analista: user.username,
      fecha: ts,
      observacionEntrega,
    },
    motivoCierre: 'Traslado aprobado, matrícula actualizada y certificado emitido.',
    historial: [
      ...req.historial,
      {
        fecha: ts,
        rol: user.roleLabel,
        actividad: '8. Notificar resolución y emitir certificado de cupo (Fin 2)',
        estadoNuevo: 'TRASLADO_EJECUTADO',
        detalle: `Certificado ${codigoCertificado} emitido. ${observacionEntrega}`,
      },
    ],
  };
}

/**
 * Cálculo dinámico de indicadores reales desde los registros persistidos.
 */
export function computeProcessIndicators(requests, schools) {
  const total = requests.length;
  const executed = requests.filter((r) => r.estado === 'TRASLADO_EJECUTADO').length;
  const rejected = requests.filter((r) => r.estado === 'RECHAZADO').length;
  const closed = executed + rejected;
  const active = total - closed;

  // Indicador 1: Tasa de Traslados Aprobados y Ejecutados sobre trámites cerrados (%)
  const approvalRate = closed > 0 ? Math.round((executed / closed) * 1000) / 10 : 0;

  // Indicador 2: Tasa de Devolución para Subsanación en Ventanilla (%)
  const withSubsanacion = requests.filter((r) => (r.devolucionesCount || 0) > 0).length;
  const subsanacionRate = total > 0 ? Math.round((withSubsanacion / total) * 1000) / 10 : 0;

  // Indicador 3: Cobertura en institución de primera opción (sobre trámites que superaron Decisión 2)
  const evaluatedCapacity = requests.filter((r) => r.esPrimeraOpcion !== null);
  const directFirstChoice = evaluatedCapacity.filter((r) => r.esPrimeraOpcion === true).length;
  const firstChoiceRate =
    evaluatedCapacity.length > 0
      ? Math.round((directFirstChoice / evaluatedCapacity.length) * 1000) / 10
      : 0;

  // Indicador 4: Cupos disponibles totales en Distrito 17D07 (AMIE/Carmenta simulado)
  const totalSeats = schools.reduce((sum, s) => sum + Number(s.aforoMaximo), 0);
  const occupiedSeats = schools.reduce((sum, s) => sum + Number(s.matriculados), 0);
  const freeSeats = Math.max(0, totalSeats - occupiedSeats);

  // Conteo por estado
  const byStatus = STATUS_ORDER.reduce((acc, st) => {
    acc[st] = requests.filter((r) => r.estado === st).length;
    return acc;
  }, {});

  return {
    total,
    active,
    closed,
    executed,
    rejected,
    approvalRate,
    withSubsanacion,
    subsanacionRate,
    evaluatedCapacityCount: evaluatedCapacity.length,
    directFirstChoice,
    firstChoiceRate,
    totalSeats,
    occupiedSeats,
    freeSeats,
    byStatus,
  };
}
