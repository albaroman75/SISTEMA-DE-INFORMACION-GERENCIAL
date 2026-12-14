# INFORME DE EVALUACIÓN PRÁCTICA: DEL MODELO BPM AL APLICATIVO FUNCIONAL

**Asignatura:** Sistemas de Información Gerencial  
**Estudiante:** Alba Marina Román Santos  
**Docente:** Ing. Joseph Steeven Montece Zambrano  
**Proceso BPM implementado:** Gestión de Traslados Estudiantiles y Asignación de Cupos en Instituciones Educativas Fiscales del Distrito 17D07 Quitumbe  
**Enlace del aplicativo publicado (GitHub Pages):** https://albaroman75.github.io/SISTEMA-DE-INFORMACION-GERENCIAL/ *(verificar al activar GitHub Pages)*  
**Enlace del repositorio (Código fuente):** https://github.com/albaroman75/SISTEMA-DE-INFORMACION-GERENCIAL  

---

## 1. Modelo BPM Original y Flujo Actualizado

El aplicativo automatiza fielmente el procedimiento de atención ciudadana de la **Dirección Distrital 17D07 Quitumbe – Educación** (parroquias Quitumbe, Turubamba, La Ecuatoriana, Guamaní y Chillogallo), conservando los **4 carriles de responsabilidad**, **8 actividades**, **4 compuertas exclusivas (XOR)** y **2 eventos de cierre** (`Fin 1: Trámite rechazado / Archivado` y `Fin 2: Traslado aprobado y ejecutado`).

```mermaid
flowchart TD
    A(["Inicio: Necesidad traslado"]) --> B["1. Ingresar solicitud y documentos (Representante Legal)"]
    B --> C["2. Verificar requisitos formales en Quipux (Atención Ciudadana)"]
    C --> D{"Decisión 1: ¿Documentación completa?"}
    D -- "No (Incompleta)" --> E["3. Subsanar y reenviar documentación (Representante Legal)"]
    E -- "Reingreso" --> C
    D -- "Sí" --> F["4. Consultar cupos en AMIE y Carmenta (Planificación)"]
    F --> G{"Decisión 2: ¿Existe cupo solicitado?"}
    G -- "Sí" --> J["6. Auditar expediente y normativa MINEDUC (Director Distrital)"]
    G -- "No" --> H["5. Proponer institución alternativa cercana (Planificación)"]
    H --> I{"Decisión 2B: ¿Acepta opción? [Ajustado a carril Representante]"}
    I -- "No acepta" --> Z1(["Fin 1: Trámite rechazado / Archivado"])
    I -- "Sí acepta" --> J
    J --> K{"Decisión 3: ¿Cumple normativa MINEDUC?"}
    K -- "No (Rechazo)" --> Z1
    K -- "Sí" --> L["7. Registrar asignación y actualizar matrícula en Carmenta (Planificación)"]
    L --> M["8. Notificar resolución y emitir certificado de cupo (Atención Ciudadana)"]
    M --> Z2(["Fin 2: Traslado aprobado y ejecutado"])
```

### Ajustes justificados al modelo original
1. **Asignación de la Decisión 2B al Representante Legal:** En el diagrama original (Figura 1), la compuerta *«¿Acepta opción?»* figuraba gráficamente dentro del carril de Atención Ciudadana, pero las reglas normativas del propio documento (Sección 2 y Sección 4) establecen que *ningún traslado puede ejecutarse sin la aceptación expresa del representante legal*. En el sistema y en el flujo actualizado, esta decisión pertenece exclusivamente al rol **Representante Legal**.
2. **Estado intermedio `MATRICULA_ACTUALIZADA`:** La Tabla 1 del documento original agrupaba las actividades 7 y 8. Para garantizar trazabilidad exacta entre Planificación (Act. 7) y Atención Ciudadana (Act. 8), se incorporó el estado intermedio `MATRICULA_ACTUALIZADA` antes del cierre `TRASLADO_EJECUTADO`.
3. **Simulación local de interoperabilidad y persistencia:** Para publicar un prototipo evaluable en GitHub Pages sin acceso a servidores reales del Ministerio de Educación, los sistemas **Quipux**, **AMIE** y **Carmenta** se simulan con un catálogo local de 6 planteles fiscales del Distrito 17D07 y almacenamiento en `localStorage`. No emplea datos personales reales ni autenticación de producción.

---

## 2. Matriz Actividad – Funcionalidad y Reglas Implementadas

| Actividad BPM | Responsable (Permiso exclusivo) | Interfaz y Funcionalidad en el Aplicativo | Reglas de Negocio y Transición de Estados |
| :--- | :--- | :--- | :--- |
| **1. Ingresar solicitud** | Representante Legal | Formulario *Nueva Solicitud* con datos del estudiante, representante, parroquia 17D07, plantel y carga simulada de 3 documentos. | Valida cédulas de 10 dígitos, correo, parroquia del 17D07 y 3 documentos obligatorios. Estado: `RECIBIDO_VENTANILLA`. |
| **2. Verificar requisitos (Decisión 1)** | Analista de Atención Ciudadana | Bandeja *Ventanilla Única* con checklist de los 3 documentos, observaciones y botones *Validar* / *Devolver*. | Para validar exige los 3 checks completos (`VALIDADO_FORMAL`). Para devolver exige observación obligatoria (`EN_SUBSANACION`). |
| **3. Subsanar y reenviar** | Representante Legal | Formulario de corrección sobre expedientes en `EN_SUBSANACION` mostrando la observación de Ventanilla. | Exige detalle de corrección y confirmación documental; reingresa a `RECIBIDO_VENTANILLA`. |
| **4. Consultar cupos AMIE (Decisión 2)** | Analista de Planificación | Consulta AMIE/Carmenta simulada con aforo, matriculados y cupos libres del plantel solicitado. | Si `cuposDisponibles > 0`, avanza a `EN_AUDITORIA`. Si es `0`, bloquea el paso directo y exige Act. 5. |
| **5. Proponer alternativa** | Analista de Planificación | Selector de planteles del Distrito 17D07 con cupo > 0 y justificación técnica de cercanía. | Exige plantel distinto al solicitado con cupo disponible y justificación (`PENDIENTE_ACEPTACION`). |
| **Decisión 2B. Conformidad** | Representante Legal *(ajustado)* | Panel de propuesta alternativa con botones *Aceptar* o *Rechazar*. | Si acepta → `EN_AUDITORIA`. Si rechaza (con motivo obligatorio) → `RECHAZADO` (**Fin 1**). |
| **6. Auditar normativa (Decisión 3)** | Director Distrital 17D07 | Checklist LOEI (no duplicidad, prioridad, firma simulada) y resolución motivada. | Exige resolución motivada. Aprobación exige los 3 checks LOEI (`APROBADO_DIRECCION`); denegación cierra en `RECHAZADO` (**Fin 1**). |
| **7. Actualizar Carmenta** | Analista de Planificación | Registro de código Carmenta sobre expedientes en `APROBADO_DIRECCION`. | Verifica cupo disponible, descuenta `1` cupo en el catálogo AMIE local y pasa a `MATRICULA_ACTUALIZADA`. |
| **8. Emitir certificado** | Analista de Atención Ciudadana | Emisión de certificado imprimible `CERT-17D07-2026-XXX` y notificación ciudadana. | Cierra el trámite en `TRASLADO_EJECUTADO` (**Fin 2**). |
| **Seguimiento Gerencial** | Consulta transversal | Tablero con 4 indicadores calculados en vivo, desglose por estado, filtros y tabla AMIE. | Indicadores dinámicos desde `localStorage`: Tasa de Traslados Ejecutados (%), Tasa de Devolución/Subsanación (%), Cobertura 1.ª Opción (%) y Conteo Activos/Cerrados. |

---

## 3. Datos Ficticios de Acceso para Evaluación

* **Advertencia:** Credenciales exclusivamente ficticias de demostración (almacenamiento local en navegador, no apto para producción).

| Perfil BPMN | Usuario | Clave |
| :--- | :--- | :--- |
| Representante Legal (Solicitante) | `rep.ciudadano` | `demo123` |
| Analista de Atención Ciudadana | `ventanilla.17d07` | `demo123` |
| Analista de Planificación y Regulación | `planificacion.17d07` | `demo123` |
| Director Distrital 17D07 | `director.17d07` | `demo123` |

---

## 4. Prompt de IA Utilizado en Google Antigravity y Verificaciones Efectuadas

* **Prompt principal utilizado:**  
  *«Actúa como un ingeniero de software y analista de procesos de negocio (BPM) para implementar la evaluación práctica "Del modelo BPM al aplicativo funcional" usando estrictamente mi diagrama BPMN del Distrito 17D07 Quitumbe (4 carriles, 8 actividades y 4 compuertas XOR), traduciéndolo primero a una matriz de requisitos funcionales y luego construyendo un aplicativo web estático modular (HTML, CSS y JavaScript ES6+) con roles simulados, validaciones de negocio, rutas alternativas, persistencia en localStorage, tablero con indicadores reales y preparación para GitHub Pages.»*
* **Verificaciones y correcciones efectuadas al código generado:**
  1. Se detectó y documentó la discordancia visual de la Decisión 2B (*¿Acepta opción?*) en el diagrama respecto al texto normativo, asegurando que el sistema restrinja esa acción al perfil *Representante Legal*.
  2. Se desagregó el estado `MATRICULA_ACTUALIZADA` entre la Actividad 7 y la Actividad 8 para respetar la separación entre Planificación y Atención Ciudadana.
  3. Se comprobó que la denegación de permisos actúe tanto en la interfaz como en las funciones del motor de flujo (`assertRole` en `js/workflow.js`), impidiendo transiciones desde perfiles no autorizados.
  4. Se verificó la actualización real de cupos disponibles en AMIE al ejecutar la Actividad 7 y el recálculo automático de los indicadores al completar o rechazar trámites.

---

## 5. Resumen de Evidencias de Pruebas

*(Adjuntar aquí las capturas de pantalla correspondientes a la Matriz mínima de pruebas: Recorrido principal, Ruta alternativa, Validación, Permisos, Persistencia tras recarga y Tablero de Seguimiento).*
