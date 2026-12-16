# INFORME DE EVALUACIÓN PRÁCTICA: DEL MODELO BPM AL APLICATIVO FUNCIONAL

**Asignatura:** Sistemas de Información Gerencial  
**Modalidad:** Individual — *Desarrollo asistido por IA con Google Antigravity*  
**Estudiante:** Alba Marina Román Santos  
**Docente:** Ing. Joseph Steeven Montece Zambrano  
**Proceso BPM implementado:** Gestión de Traslados Estudiantiles y Asignación de Cupos en Instituciones Educativas Fiscales del Distrito 17D07 Quitumbe  
**Enlace del aplicativo publicado (GitHub Pages):** https://albaroman75.github.io/SISTEMA-DE-INFORMACION-GERENCIAL/  
**Enlace del repositorio (Código fuente):** https://github.com/albaroman75/SISTEMA-DE-INFORMACION-GERENCIAL  
**Informe en PDF:** [INFORME_EVALUACION_BPM_SIG.pdf](./INFORME_EVALUACION_BPM_SIG.pdf)

---

## 1. Modelo BPM Original, Flujo Implementado y Ajustes Justificados

El aplicativo automatiza el procedimiento de atención ciudadana de la **Dirección Distrital 17D07 Quitumbe – Educación** (parroquias Quitumbe, Turubamba, La Ecuatoriana, Guamaní y Chillogallo), manteniendo correspondencia verificable con los **4 carriles de responsabilidad (*swimlanes*)**, las **8 actividades**, las **4 compuertas exclusivas (XOR)** y los **2 eventos finales** (`Fin 1: Trámite rechazado / Archivado` y `Fin 2: Traslado aprobado y ejecutado`) del modelo BPMN original.

```mermaid
flowchart TD
    subgraph C1["Carril 1: Representante Legal (Solicitante)"]
        A(["Inicio: Necesidad de traslado"]) --> B["Act. 1: Ingresar solicitud y documentos habilitantes"]
        E["Act. 3: Subsanar y reenviar documentación"]
        I{"Decisión 2B: ¿Acepta opción? [Ajuste al modelo]"}
    end

    subgraph C2["Carril 2: Analista de Atención Ciudadana (Ventanilla Única)"]
        C["Act. 2: Verificar requisitos formales en Quipux"]
        D{"Decisión 1: ¿Documentación completa?"}
        M["Act. 8: Notificar resolución y emitir certificado de cupo"]
        Z2(["Fin 2: Traslado aprobado y ejecutado"])
    end

    subgraph C3["Carril 3: Analista de Planificación y Regulación"]
        F["Act. 4: Consultar disponibilidad en AMIE y Carmenta"]
        G{"Decisión 2: ¿Existe cupo solicitado?"}
        H["Act. 5: Proponer institución alternativa en circuito"]
        L["Act. 7: Registrar asignación y actualizar matrícula en Carmenta"]
    end

    subgraph C4["Carril 4: Director Distrital 17D07"]
        J["Act. 6: Auditar expediente y normativa MINEDUC / LOEI"]
        K{"Decisión 3: ¿Cumple normativa?"}
        Z1(["Fin 1: Trámite rechazado / Archivado"])
    end

    B --> C --> D
    D -- "No (Incompleta)" --> E -- "Reingreso" --> C
    D -- "Sí (Completa)" --> F --> G
    G -- "Sí (Cupo > 0)" --> J
    G -- "No (Cupo = 0)" --> H --> I
    I -- "Sí acepta" --> J
    I -- "No acepta" --> Z1
    J --> K
    K -- "No (Rechazo)" --> Z1
    K -- "Sí (Aprueba)" --> L --> M --> Z2
```

### Ajustes justificados al modelo original
1. **Reasignación de la Decisión 2B (*¿Acepta opción?*) al carril Representante Legal:** En la Figura 1 del informe BPM original, la compuerta figuraba gráficamente dentro del carril de Atención Ciudadana, mientras que el texto normativo del mismo documento establecía que ningún traslado puede ejecutarse sin la conformidad del representante. Se corrigió tanto en el diagrama actualizado como en el motor de permisos del sistema (`REPRESENTANTE`).
2. **Incorporación del estado intermedio `MATRICULA_ACTUALIZADA`:** La tabla descriptiva original agrupaba el cierre operativo; en el aplicativo se desagregó explícitamente la **Act. 7** (Planificación actualiza Carmenta y descuenta 1 cupo AMIE) de la **Act. 8** (Atención Ciudadana emite certificado y cierra en `TRASLADO_EJECUTADO`) para preservar la separación estricta de carriles.
3. **Simulación local de interoperabilidad y persistencia:** Para desplegar un prototipo público evaluable en GitHub Pages sin acceso a servidores reales del MINEDUC, las plataformas **Quipux**, **AMIE** y **Carmenta** se simulan mediante un catálogo local de 6 instituciones del Distrito 17D07 y almacenamiento persistente en `localStorage`.

---

## 2. Matriz Actividad – Funcionalidad, Permisos, Reglas y Estados

| Actividad / Decisión BPM | Responsable (Permiso exclusivo) | Interfaz, Campos y Botones | Reglas de Negocio y Validaciones | Estado Resultante / Transición |
| :--- | :--- | :--- | :--- | :--- |
| **1. Ingresar solicitud** | Representante Legal (`rep.ciudadano`) | Pestaña *Nueva Solicitud*: datos estudiante/representante, parroquia 17D07, plantel AMIE, 3 archivos/checks y botón *Enviar solicitud*. | Valida cédulas de 10 dígitos, correo, parroquia 17D07, motivo y 3 documentos obligatorios (`createTransferRequest`). | `RECIBIDO_VENTANILLA` |
| **2. Verificar requisitos (Decisión 1)** | Atención Ciudadana (`ventanilla.17d07`) | Panel *Ventanilla Única*: 3 checks de legibilidad, campo observación y botones *Validar* / *Devolver*. | Para validar exige los 3 checks completos; para devolver exige observación obligatoria (`processVentanillaReview`). | Sí → `VALIDADO_FORMAL`<br>No → `EN_SUBSANACION` |
| **3. Subsanar y reenviar** | Representante Legal (`rep.ciudadano`) | Panel de subsanación mostrando observación de Ventanilla, edición de dirección/archivos y botón *Reenviar*. | Exige detalle de corrección, dirección y confirmación de los 3 documentos (`resubmitCorrectedDocs`). | Reingresa a `RECIBIDO_VENTANILLA` |
| **4. Consultar AMIE (Decisión 2)** | Planificación (`planificacion.17d07`) | Tarjeta AMIE/Carmenta con aforo, matriculados y cupos libres; botón *Confirmar cupo*. | Si `cuposDisponibles > 0` avanza a Auditoría; si es `0` bloquea el paso directo y exige Act. 5 (`processPlanningEvaluation`). | Sí → `EN_AUDITORIA`<br>No → Act. 5 |
| **5. Proponer alternativa** | Planificación (`planificacion.17d07`) | Selector de plantel del 17D07 con cupo `> 0`, justificación técnica y botón *Proponer alternativa*. | Exige plantel distinto con cupos disponibles y justificación técnica de circuito. | `PENDIENTE_ACEPTACION` |
| **Decisión 2B. Conformidad** | Representante Legal *(ajustado)* | Panel de propuesta alternativa con detalles del plantel y botones *Sí acepta* / *No acepta*. | Para rechazar exige motivo obligatorio (`processAlternativeAcceptance`). | Sí → `EN_AUDITORIA`<br>No → `RECHAZADO` (**Fin 1**) |
| **6. Auditar normativa (Decisión 3)** | Director Distrital (`director.17d07`) | 3 checks LOEI/Carmenta/firma simulada, campo resolución motivada y botones *Aprobar* / *Denegar*. | Exige resolución motivada; aprobar exige los 3 checks LOEI y firma (`processDirectorAudit`). | Sí → `APROBADO_DIRECCION`<br>No → `RECHAZADO` (**Fin 1**) |
| **7. Actualizar Carmenta** | Planificación (`planificacion.17d07`) | Campo código Carmenta (autogenerado si se omite) y botón *Registrar asignación*. | Verifica cupo `> 0` y descuenta `1` cupo del aforo AMIE local (`registerCarmentaAssignment`). | `MATRICULA_ACTUALIZADA` |
| **8. Emitir certificado** | Atención Ciudadana (`ventanilla.17d07`) | Nota de notificación ciudadana, botón *Emitir certificado (Fin 2)* y vista imprimible `CERT-17D07-2026-XXX`. | Requiere estado `MATRICULA_ACTUALIZADA` (`issueCertificateAndNotify`). | `TRASLADO_EJECUTADO` (**Fin 2**) |
| **Seguimiento e Indicadores** | Consulta transversal (todos) | Pestañas *Expedientes y Trazabilidad* (búsqueda + filtros) y *Seguimiento e Indicadores*. | Calcula en tiempo real 4 KPIs desde `localStorage`: Total Activos/Cerrados, Tasa Ejecutados (%), Tasa Subsanación (%) y Cobertura 1.ª Opción (%). | Lectura y monitoreo gerencial |

---

## 3. Datos Ficticios de Acceso y Alcance Técnico

> **Nota técnica:** Prototipo académico con almacenamiento local (`localStorage`) y simulación de roles y sistemas (Quipux, AMIE, Carmenta). No constituye autenticación productiva ni contiene datos personales reales.

| Carril BPMN | Usuario ficticio | Clave demo | Competencias exclusivas |
| :--- | :--- | :--- | :--- |
| Representante Legal (Solicitante) | `rep.ciudadano` | `demo123` | Act. 1, Act. 3 y Decisión 2B |
| Analista de Atención Ciudadana | `ventanilla.17d07` | `demo123` | Act. 2 (Decisión 1) y Act. 8 |
| Analista de Planificación y Regulación | `planificacion.17d07` | `demo123` | Act. 4 (Decisión 2), Act. 5 y Act. 7 |
| Director Distrital 17D07 | `director.17d07` | `demo123` | Act. 6 (Decisión 3) |

---

## 4. Prompt de IA en Google Antigravity y Verificaciones Efectuadas

* **Prompt principal utilizado:**  
  *«Actúa como un ingeniero de software y analista de procesos de negocio (BPM) para implementar la evaluación práctica "Del modelo BPM al aplicativo funcional" usando estrictamente mi diagrama BPMN del Distrito 17D07 Quitumbe (4 carriles, 8 actividades y 4 compuertas XOR), traduciéndolo primero a una matriz de requisitos funcionales y luego construyendo un aplicativo web estático modular (HTML, CSS y JavaScript ES6+) con roles simulados, validaciones de negocio, rutas alternativas, persistencia en localStorage, tablero con indicadores reales y preparación para GitHub Pages.»*
* **Verificaciones y correcciones efectuadas:**
  1. Se verificó la restricción de roles tanto en la interfaz (`renderActionPanelHtml`) como en las guardas del motor (`assertRole` en `js/workflow.js`).
  2. Se comprobó el ajuste de la Decisión 2B al carril *Representante Legal* y la separación de estados entre Act. 7 (`MATRICULA_ACTUALIZADA`) y Act. 8 (`TRASLADO_EJECUTADO`).
  3. Se validó en vivo sobre el despliegue público en GitHub Pages la actualización real de cupos AMIE, el cálculo de los 4 KPIs y la persistencia íntegra en `localStorage` tras recargar la página (`F5`).

---

## 5. Evidencias de Pruebas Verificadas en Producción (GitHub Pages)

Las pruebas se ejecutaron directamente sobre https://albaroman75.github.io/SISTEMA-DE-INFORMACION-GERENCIAL/ el 14/12/2026:

| Prueba | Caso ejecutado | Resultado verificado | Evidencia |
| :-: | :--- | :--- | :--- |
| **Acceso** | Pantalla inicial de ingreso simulado | Muestra los 4 perfiles ficticios y la advertencia académica. | ![Acceso por carriles BPMN](evidencias/01_login_perfiles_bpmn.png) |
| **a) Recorrido principal** | Trámite `QXP-17D07-2026-006` hacia `U.E. Fiscal Bicentenario de Turubamba (Demo)` | Recorre Act. 1 → Act. 2 (Sí) → Act. 4 (Sí) → Act. 6 (Sí) → Act. 7 (`CRM-2026-88006`) → Act. 8 (`CERT-17D07-2026-006`), finalizando en `TRASLADO_EJECUTADO` y descontando 1 cupo AMIE (de 6 a 5 libres). | ![Prueba A: Happy Path y Certificado](evidencias/02_prueba_a_recorrido_principal_certificado.png) |
| **b) Ruta alternativa** | Subsanación de `QXP-17D07-2026-002` (Act. 3) + trámite `QXP-17D07-2026-007` a plantel con `0` cupos (`U.E. Fiscal Quitumbe Sur`) | Bloquea confirmación directa en Act. 4, propone alternativa en Act. 5 (`PENDIENTE_ACEPTACION`) y, al rechazar en Decisión 2B, cierra en `RECHAZADO` (**Fin 1**). | ![Prueba B: Ruta alternativa y rechazo Fin 1](evidencias/03_prueba_b_ruta_alternativa_rechazo.png) |
| **c) Validación obligatoria** | Envío del formulario de Act. 1 vacío y sin documentos | Bloquea el registro y muestra alerta roja detallando todos los campos y documentos faltantes. | ![Prueba C: Validación obligatoria](evidencias/04_prueba_c_validacion_obligatoria.png) |
| **d) Restricción de permisos** | Perfil `ventanilla.17d07` intenta crear Act. 1 o abre `QXP-17D07-2026-005` (`VALIDADO_FORMAL`, carril de Planificación) | Muestra aviso «Acción restringida por carril BPMN» y oculta los botones de acción ajenos al rol. | ![Prueba D: Restricción de permisos](evidencias/05_prueba_d_restriccion_permisos_rol.png) |
| **e) Seguimiento y persistencia** | Tablero gerencial antes y después de recargar (`F5`) | Conserva sesión, `7` expedientes (`50%` ejecutados, `28.6%` subsanación, `60%` 1.ª opción, `21` cupos libres) y tabla AMIE actualizada intacta tras recargar. | ![Prueba E: Tablero de seguimiento y persistencia](evidencias/06_prueba_e_tablero_seguimiento_persistencia.png) |
