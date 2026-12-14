/**
 * DATOS DE DEMOSTRACIÓN Y CATÁLOGO SIMULADO AMIE / CARMENTA
 * ---------------------------------------------------------
 * Prototipo académico para la evaluación "Del modelo BPM al aplicativo funcional".
 * Todos los nombres, cédulas, correos, usuarios y cupos son 100% ficticios.
 * NO utilizar datos personales reales ni contraseñas reales.
 */

export const PARROQUIAS_17D07 = [
  'Quitumbe',
  'Turubamba',
  'La Ecuatoriana',
  'Guamaní',
  'Chillogallo',
];

export const NIVELES_EDUCATIVOS = [
  '1.º EGB (Preparatoria)',
  '4.º EGB (Elemental)',
  '7.º EGB (Media)',
  '8.º EGB (Superior)',
  '10.º EGB (Superior)',
  '1.º BGU (Bachillerato)',
  '3.º BGU (Bachillerato)',
];

/**
 * Perfiles ficticios de demostración alineados exactamente con los 4 carriles (swimlanes) del BPMN.
 */
export const DEMO_USERS = [
  {
    id: 'usr-rep',
    username: 'rep.ciudadano',
    passwordDemo: 'demo123',
    role: 'REPRESENTANTE',
    roleLabel: 'Representante Legal (Solicitante)',
    area: 'Usuario Externo / Comunidad Educativa',
    fullName: 'María Elena Torres (Demo)',
    badgeColor: '#2563eb',
    permissionsSummary:
      'Ingresar solicitudes (Act. 1), subsanar expedientes devueltos (Act. 3), aceptar/rechazar institución alternativa (Decisión 2B) y descargar certificado final.',
  },
  {
    id: 'usr-vent',
    username: 'ventanilla.17d07',
    passwordDemo: 'demo123',
    role: 'ATENCION_CIUDADANA',
    roleLabel: 'Analista de Atención Ciudadana',
    area: 'Ventanilla Única / Secretaría Distrital',
    fullName: 'Carlos Paredes (Demo)',
    badgeColor: '#0f766e',
    permissionsSummary:
      'Verificar requisitos formales en Quipux y devolver incompletos (Act. 2 / Decisión 1), notificar resolución y emitir certificado de cupo (Act. 8).',
  },
  {
    id: 'usr-plan',
    username: 'planificacion.17d07',
    passwordDemo: 'demo123',
    role: 'PLANIFICACION',
    roleLabel: 'Analista de Planificación y Regulación',
    area: 'Unidad Distrital de Planificación',
    fullName: 'Lucía Cevallos (Demo)',
    badgeColor: '#7c3aed',
    permissionsSummary:
      'Consultar cupos en AMIE/Carmenta (Act. 4 / Decisión 2), proponer institución alternativa del circuito (Act. 5) y actualizar matrícula en Carmenta (Act. 7).',
  },
  {
    id: 'usr-dir',
    username: 'director.17d07',
    passwordDemo: 'demo123',
    role: 'DIRECTOR',
    roleLabel: 'Director Distrital 17D07',
    area: 'Máxima Autoridad Distrital',
    fullName: 'Dr. Fernando Salazar (Demo)',
    badgeColor: '#b45309',
    permissionsSummary:
      'Auditar cumplimiento de normativa MINEDUC/LOEI y aprobar o denegar el traslado mediante resolución motivada (Act. 6 / Decisión 3).',
  },
];

/**
 * Catálogo simulado de Instituciones Educativas Fiscales del Distrito 17D07 Quitumbe.
 * Se incluye intencionalmente al menos un plantel con 0 cupos disponibles para permitir
 * demostrar la Ruta Alternativa (Decisión 2 = No -> Act. 5: Proponer institución alternativa).
 */
export const INITIAL_SCHOOLS = [
  {
    id: 'IE-17D07-01',
    amie: '17H01901',
    nombre: 'U.E. Fiscal Quitumbe Sur (Demo)',
    parroquia: 'Quitumbe',
    circuito: '17D07C01',
    aforoMaximo: 35,
    matriculados: 35, // 0 cupos disponibles -> ideal para probar Ruta Alternativa (Act. 5)
    notaDemo: 'Sin cupos disponibles en sistema AMIE (permite probar Decisión 2 = No)',
  },
  {
    id: 'IE-17D07-02',
    amie: '17H01914',
    nombre: 'U.E. Fiscal Bicentenario de Turubamba (Demo)',
    parroquia: 'Turubamba',
    circuito: '17D07C01',
    aforoMaximo: 35,
    matriculados: 29, // 6 cupos disponibles
    notaDemo: 'Plantel cercano en el mismo circuito con disponibilidad',
  },
  {
    id: 'IE-17D07-03',
    amie: '17H01928',
    nombre: 'Escuela de E.B. La Ecuatoriana (Demo)',
    parroquia: 'La Ecuatoriana',
    circuito: '17D07C02',
    aforoMaximo: 32,
    matriculados: 27, // 5 cupos disponibles
    notaDemo: 'Disponibilidad normal',
  },
  {
    id: 'IE-17D07-04',
    amie: '17H01945',
    nombre: 'Colegio Fiscal Guamaní Alto (Demo)',
    parroquia: 'Guamaní',
    circuito: '17D07C03',
    aforoMaximo: 36,
    matriculados: 36, // 0 cupos disponibles
    notaDemo: 'Aforo completo en Carmenta (permite probar Decisión 2 = No)',
  },
  {
    id: 'IE-17D07-05',
    amie: '17H01962',
    nombre: 'U.E. Fiscal Libertadores de Chillogallo (Demo)',
    parroquia: 'Chillogallo',
    circuito: '17D07C02',
    aforoMaximo: 35,
    matriculados: 30, // 5 cupos disponibles
    notaDemo: 'Disponibilidad normal',
  },
  {
    id: 'IE-17D07-06',
    amie: '17H01979',
    nombre: 'U.E. Fiscal Nueva Aurora 17D07 (Demo)',
    parroquia: 'Guamaní',
    circuito: '17D07C03',
    aforoMaximo: 34,
    matriculados: 28, // 6 cupos disponibles
    notaDemo: 'Alternativa disponible para Guamaní / Turubamba',
  },
];

/**
 * Registros iniciales ficticios para demostrar el flujo en múltiples etapas
 * y calcular indicadores reales desde el inicio.
 */
export const INITIAL_REQUESTS = [
  {
    id: 'QXP-17D07-2026-001',
    createdAt: '2026-12-08T09:15:00-05:00',
    updatedAt: '2026-12-09T11:30:00-05:00',
    estado: 'TRASLADO_EJECUTADO',
    estudiante: {
      cedula: '1790001001',
      nombres: 'Mateo Sebastián Andrade Vega',
      nivel: '8.º EGB (Superior)',
      plantelOrigen: 'U.E. Fiscal Sur Occidental (Demo)',
    },
    representante: {
      cedula: '1780001001',
      nombres: 'Rosa Verónica Vega Morales',
      telefono: '0990001001',
      correo: 'rosa.vega.demo@ejemplo.ec',
      parroquia: 'Turubamba',
      direccion: 'Av. Maldonado y S42 (Demo)',
    },
    motivoTraslado: 'Cambio de domicilio dentro del Distrito 17D07',
    plantelSolicitadoId: 'IE-17D07-02',
    plantelAlternativoId: null,
    plantelAsignadoId: 'IE-17D07-02',
    esPrimeraOpcion: true,
    documentos: {
      cedula: { adjunto: true, archivo: 'cedulas_demo_001.pdf' },
      planilla: { adjunto: true, archivo: 'planilla_luz_001.pdf' },
      certificadoPrevio: { adjunto: true, archivo: 'matricula_previa_001.pdf' },
    },
    validacionVentanilla: {
      cedulaOk: true,
      planillaOk: true,
      certificadoOk: true,
      observacion: 'Expediente completo y legible verificado en Quipux.',
      analista: 'ventanilla.17d07',
      fecha: '2026-12-08T10:00:00-05:00',
    },
    devolucionesCount: 0,
    propuestaAlternativa: null,
    auditoria: {
      sinDuplicidad: true,
      cumplePrioridad: true,
      firmaElectronicaSimulada: true,
      resolucion: 'Cumple requisitos LOEI y zonificación en Turubamba. Aprobado.',
      codigoResolucion: 'RES-17D07-2026-001',
      director: 'director.17d07',
      fecha: '2026-12-08T15:40:00-05:00',
    },
    carmenta: {
      actualizada: true,
      codigoRegistro: 'CRM-2026-8801',
      analista: 'planificacion.17d07',
      fecha: '2026-12-09T09:10:00-05:00',
    },
    certificado: {
      emitido: true,
      codigoCertificado: 'CERT-17D07-2026-001',
      analista: 'ventanilla.17d07',
      fecha: '2026-12-09T11:30:00-05:00',
    },
    motivoCierre: 'Traslado aprobado, matrícula actualizada y certificado emitido.',
    historial: [
      {
        fecha: '2026-12-08T09:15:00-05:00',
        rol: 'Representante Legal (Solicitante)',
        actividad: '1. Ingresar solicitud y documentos habilitantes',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: 'Solicitud ingresada en línea con 3 documentos habilitantes.',
      },
      {
        fecha: '2026-12-08T10:00:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '2. Verificar requisitos formales (Decisión 1: Sí)',
        estadoNuevo: 'VALIDADO_FORMAL',
        detalle: 'Documentación completa y legible verificada en Quipux.',
      },
      {
        fecha: '2026-12-08T11:20:00-05:00',
        rol: 'Analista de Planificación y Regulación',
        actividad: '4. Consultar disponibilidad AMIE/Carmenta (Decisión 2: Sí)',
        estadoNuevo: 'EN_AUDITORIA',
        detalle: 'Cupo confirmado en U.E. Fiscal Bicentenario de Turubamba (Demo).',
      },
      {
        fecha: '2026-12-08T15:40:00-05:00',
        rol: 'Director Distrital 17D07',
        actividad: '6. Auditar normativa MINEDUC (Decisión 3: Sí)',
        estadoNuevo: 'APROBADO_DIRECCION',
        detalle: 'Resolución RES-17D07-2026-001 emitida favorablemente.',
      },
      {
        fecha: '2026-12-09T09:10:00-05:00',
        rol: 'Analista de Planificación y Regulación',
        actividad: '7. Registrar asignación y actualizar matrícula en Carmenta',
        estadoNuevo: 'MATRICULA_ACTUALIZADA',
        detalle: 'Matrícula registrada en Carmenta (CRM-2026-8801).',
      },
      {
        fecha: '2026-12-09T11:30:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '8. Notificar resolución y emitir certificado de cupo',
        estadoNuevo: 'TRASLADO_EJECUTADO',
        detalle: 'Certificado CERT-17D07-2026-001 emitido y notificado.',
      },
    ],
  },
  {
    id: 'QXP-17D07-2026-002',
    createdAt: '2026-12-09T10:05:00-05:00',
    updatedAt: '2026-12-10T14:20:00-05:00',
    estado: 'EN_SUBSANACION',
    estudiante: {
      cedula: '1790002002',
      nombres: 'Camila Sofía Benítez Loja',
      nivel: '4.º EGB (Elemental)',
      plantelOrigen: 'Escuela Particular Sur (Demo)',
    },
    representante: {
      cedula: '1780002002',
      nombres: 'María Elena Torres (Demo)',
      telefono: '0990002002',
      correo: 'rep.ciudadano.demo@ejemplo.ec',
      parroquia: 'Quitumbe',
      direccion: 'Sector Las Cuadras Mz. 4 (Demo)',
    },
    motivoTraslado: 'Unificación familiar en sector Quitumbe',
    plantelSolicitadoId: 'IE-17D07-01',
    plantelAlternativoId: null,
    plantelAsignadoId: null,
    esPrimeraOpcion: null,
    documentos: {
      cedula: { adjunto: true, archivo: 'cedulas_demo_002.pdf' },
      planilla: { adjunto: true, archivo: 'planilla_borrosa_002.pdf' },
      certificadoPrevio: { adjunto: true, archivo: 'certificado_002.pdf' },
    },
    validacionVentanilla: {
      cedulaOk: true,
      planillaOk: false,
      certificadoOk: true,
      observacion:
        'La planilla de servicio básico adjunta se encuentra ilegible y no permite verificar la dirección en Quitumbe. Favor adjuntar archivo legible.',
      analista: 'ventanilla.17d07',
      fecha: '2026-12-10T14:20:00-05:00',
    },
    devolucionesCount: 1,
    propuestaAlternativa: null,
    auditoria: null,
    carmenta: null,
    certificado: null,
    motivoCierre: null,
    historial: [
      {
        fecha: '2026-12-09T10:05:00-05:00',
        rol: 'Representante Legal (Solicitante)',
        actividad: '1. Ingresar solicitud y documentos habilitantes',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: 'Solicitud registrada para U.E. Fiscal Quitumbe Sur (Demo).',
      },
      {
        fecha: '2026-12-10T14:20:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '2. Verificar requisitos formales (Decisión 1: No - Incompleta)',
        estadoNuevo: 'EN_SUBSANACION',
        detalle: 'Devuelto para subsanación: planilla de servicio básico ilegible.',
      },
    ],
  },
  {
    id: 'QXP-17D07-2026-003',
    createdAt: '2026-12-10T08:40:00-05:00',
    updatedAt: '2026-12-11T16:00:00-05:00',
    estado: 'PENDIENTE_ACEPTACION',
    estudiante: {
      cedula: '1790003003',
      nombres: 'Damián Alejandro Quispe Cárdenas',
      nivel: '1.º BGU (Bachillerato)',
      plantelOrigen: 'Colegio Nacional Centro (Demo)',
    },
    representante: {
      cedula: '1780003003',
      nombres: 'María Elena Torres (Demo)',
      telefono: '0990003003',
      correo: 'rep.ciudadano.demo@ejemplo.ec',
      parroquia: 'Guamaní',
      direccion: 'Barrio San Fernando de Guamaní (Demo)',
    },
    motivoTraslado: 'Cercanía al domicilio actual',
    plantelSolicitadoId: 'IE-17D07-04',
    plantelAlternativoId: 'IE-17D07-06',
    plantelAsignadoId: null,
    esPrimeraOpcion: false,
    documentos: {
      cedula: { adjunto: true, archivo: 'cedulas_demo_003.pdf' },
      planilla: { adjunto: true, archivo: 'planilla_003.pdf' },
      certificadoPrevio: { adjunto: true, archivo: 'promocion_003.pdf' },
    },
    validacionVentanilla: {
      cedulaOk: true,
      planillaOk: true,
      certificadoOk: true,
      observacion: 'Requisitos completos en regla.',
      analista: 'ventanilla.17d07',
      fecha: '2026-12-10T11:10:00-05:00',
    },
    devolucionesCount: 0,
    propuestaAlternativa: {
      plantelAlternativoId: 'IE-17D07-06',
      justificacion:
        'El plantel Colegio Fiscal Guamaní Alto (Demo) alcanzó su aforo máximo AMIE (36/36). Se propone U.E. Fiscal Nueva Aurora 17D07 (Demo) dentro del mismo circuito 17D07C03 con 6 cupos disponibles.',
      analista: 'planificacion.17d07',
      fechaPropuesta: '2026-12-11T16:00:00-05:00',
      respuestaCiudadana: null,
      comentarioCiudadano: null,
      fechaRespuesta: null,
    },
    auditoria: null,
    carmenta: null,
    certificado: null,
    motivoCierre: null,
    historial: [
      {
        fecha: '2026-12-10T08:40:00-05:00',
        rol: 'Representante Legal (Solicitante)',
        actividad: '1. Ingresar solicitud y documentos habilitantes',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: 'Solicitud ingresada para Colegio Fiscal Guamaní Alto (Demo).',
      },
      {
        fecha: '2026-12-10T11:10:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '2. Verificar requisitos formales (Decisión 1: Sí)',
        estadoNuevo: 'VALIDADO_FORMAL',
        detalle: 'Documentación validada en Ventanilla Única.',
      },
      {
        fecha: '2026-12-11T16:00:00-05:00',
        rol: 'Analista de Planificación y Regulación',
        actividad: '4 y 5. Sin cupo en primera opción -> Propuesta alternativa en circuito',
        estadoNuevo: 'PENDIENTE_ACEPTACION',
        detalle: 'Se propuso U.E. Fiscal Nueva Aurora 17D07 (Demo) al Representante Legal.',
      },
    ],
  },
  {
    id: 'QXP-17D07-2026-004',
    createdAt: '2026-12-07T14:00:00-05:00',
    updatedAt: '2026-12-08T17:15:00-05:00',
    estado: 'RECHAZADO',
    estudiante: {
      cedula: '1790004004',
      nombres: 'Luciana Isabel Mora Guerrero',
      nivel: '10.º EGB (Superior)',
      plantelOrigen: 'U.E. Fiscal Eloy Alfaro (Demo)',
    },
    representante: {
      cedula: '1780004004',
      nombres: 'Jorge Patricio Mora (Demo)',
      telefono: '0990004004',
      correo: 'jorge.mora.demo@ejemplo.ec',
      parroquia: 'Chillogallo',
      direccion: 'Av. Mariscal Sucre Km 8 (Demo)',
    },
    motivoTraslado: 'Solicitud de cambio por horario',
    plantelSolicitadoId: 'IE-17D07-05',
    plantelAlternativoId: null,
    plantelAsignadoId: null,
    esPrimeraOpcion: true,
    documentos: {
      cedula: { adjunto: true, archivo: 'cedulas_demo_004.pdf' },
      planilla: { adjunto: true, archivo: 'planilla_004.pdf' },
      certificadoPrevio: { adjunto: true, archivo: 'certificado_004.pdf' },
    },
    validacionVentanilla: {
      cedulaOk: true,
      planillaOk: true,
      certificadoOk: true,
      observacion: 'Documentos completos en ventanilla.',
      analista: 'ventanilla.17d07',
      fecha: '2026-12-07T16:00:00-05:00',
    },
    devolucionesCount: 0,
    propuestaAlternativa: null,
    auditoria: {
      sinDuplicidad: false,
      cumplePrioridad: false,
      firmaElectronicaSimulada: true,
      resolucion:
        'Se detecta duplicidad de matrícula activa vigente sin pase reglamentario en Carmenta (incumplimiento LOEI). Trámite denegado y archivado.',
      codigoResolucion: 'RES-RECH-17D07-2026-004',
      director: 'director.17d07',
      fecha: '2026-12-08T17:15:00-05:00',
    },
    carmenta: null,
    certificado: null,
    motivoCierre: 'Rechazo normativo MINEDUC / LOEI (Decisión 3: No)',
    historial: [
      {
        fecha: '2026-12-07T14:00:00-05:00',
        rol: 'Representante Legal (Solicitante)',
        actividad: '1. Ingresar solicitud y documentos habilitantes',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: 'Solicitud ingresada.',
      },
      {
        fecha: '2026-12-07T16:00:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '2. Verificar requisitos formales (Decisión 1: Sí)',
        estadoNuevo: 'VALIDADO_FORMAL',
        detalle: 'Validación formal aprobada.',
      },
      {
        fecha: '2026-12-08T10:00:00-05:00',
        rol: 'Analista de Planificación y Regulación',
        actividad: '4. Consultar disponibilidad AMIE/Carmenta (Decisión 2: Sí)',
        estadoNuevo: 'EN_AUDITORIA',
        detalle: 'Cupo verificado en U.E. Fiscal Libertadores de Chillogallo (Demo).',
      },
      {
        fecha: '2026-12-08T17:15:00-05:00',
        rol: 'Director Distrital 17D07',
        actividad: '6. Auditar normativa MINEDUC (Decisión 3: No - Rechazo)',
        estadoNuevo: 'RECHAZADO',
        detalle: 'Denegado por duplicidad de matrícula en Carmenta (RES-RECH-17D07-2026-004).',
      },
    ],
  },
  {
    id: 'QXP-17D07-2026-005',
    createdAt: '2026-12-11T09:00:00-05:00',
    updatedAt: '2026-12-11T12:15:00-05:00',
    estado: 'VALIDADO_FORMAL',
    estudiante: {
      cedula: '1790005005',
      nombres: 'Emilia Valentina Caiza Tipán',
      nivel: '7.º EGB (Media)',
      plantelOrigen: 'Escuela Fiscal Sur (Demo)',
    },
    representante: {
      cedula: '1780005005',
      nombres: 'Luis Alberto Caiza (Demo)',
      telefono: '0990005005',
      correo: 'luis.caiza.demo@ejemplo.ec',
      parroquia: 'La Ecuatoriana',
      direccion: 'Calle José María Alemán (Demo)',
    },
    motivoTraslado: 'Cambio de domicilio a La Ecuatoriana',
    plantelSolicitadoId: 'IE-17D07-03',
    plantelAlternativoId: null,
    plantelAsignadoId: null,
    esPrimeraOpcion: null,
    documentos: {
      cedula: { adjunto: true, archivo: 'cedulas_demo_005.pdf' },
      planilla: { adjunto: true, archivo: 'planilla_005.pdf' },
      certificadoPrevio: { adjunto: true, archivo: 'certificado_005.pdf' },
    },
    validacionVentanilla: {
      cedulaOk: true,
      planillaOk: true,
      certificadoOk: true,
      observacion: 'Validado en Ventanilla tras subsanación previa.',
      analista: 'ventanilla.17d07',
      fecha: '2026-12-11T12:15:00-05:00',
    },
    devolucionesCount: 1,
    propuestaAlternativa: null,
    auditoria: null,
    carmenta: null,
    certificado: null,
    motivoCierre: null,
    historial: [
      {
        fecha: '2026-12-11T09:00:00-05:00',
        rol: 'Representante Legal (Solicitante)',
        actividad: '1. Ingresar solicitud y documentos habilitantes',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: 'Solicitud ingresada.',
      },
      {
        fecha: '2026-12-11T09:45:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '2. Verificar requisitos formales (Decisión 1: No)',
        estadoNuevo: 'EN_SUBSANACION',
        detalle: 'Se solicitó actualizar certificado de promoción.',
      },
      {
        fecha: '2026-12-11T11:30:00-05:00',
        rol: 'Representante Legal (Solicitante)',
        actividad: '3. Subsanar y reenviar documentación corregida',
        estadoNuevo: 'RECIBIDO_VENTANILLA',
        detalle: 'Reingreso con certificado actualizado.',
      },
      {
        fecha: '2026-12-11T12:15:00-05:00',
        rol: 'Analista de Atención Ciudadana',
        actividad: '2. Verificar requisitos formales (Decisión 1: Sí)',
        estadoNuevo: 'VALIDADO_FORMAL',
        detalle: 'Validación formal completa. Listo para Planificación.',
      },
    ],
  },
];
