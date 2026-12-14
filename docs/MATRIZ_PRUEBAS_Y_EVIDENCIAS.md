# Matriz Mínima de Pruebas y Guion de Evidencias (Fase 3 y Fase 4)

Este documento te guía paso a paso para ejecutar las **5 pruebas obligatorias** en el aplicativo ya desplegado (o en tu servidor local), tomar las capturas para tu informe PDF y publicar en **GitHub Pages**.

---

## 1. Matriz Mínima de Pruebas (Con pasos exactos en el aplicativo)

| # | Prueba (Rúbrica) | Cómo ejecutarla paso a paso en el aplicativo | Resultado esperado | Evidencia a capturar |
| :-: | :--- | :--- | :--- | :--- |
| **a** | **Recorrido principal (*Happy Path*)** | 1. Ingresar como `rep.ciudadano` (`demo123`).<br>2. Ir a **Nueva Solicitud (Act. 1)**, pulsar **Autocompletar datos ficticios de prueba** (selecciona `U.E. Fiscal Bicentenario de Turubamba`, con cupos disponibles) y pulsar **Enviar solicitud**.<br>3. Cambiar a `ventanilla.17d07` → abrir el trámite nuevo (`QXP-17D07-2026-006`) → marcar los 3 checks → pulsar **Decisión 1 (Sí): Validar**.<br>4. Cambiar a `planificacion.17d07` → abrir el trámite → pulsar **Decisión 2 (Sí): Confirmar cupo disponible y enviar a Auditoría**.<br>5. Cambiar a `director.17d07` → abrir el trámite → marcar los 3 checks LOEI, escribir resolución y pulsar **Decisión 3 (Sí): Aprobar traslado**.<br>6. Cambiar a `planificacion.17d07` → pulsar **Registrar asignación y descontar cupo en Carmenta**.<br>7. Cambiar a `ventanilla.17d07` → pulsar **Emitir certificado de cupo y finalizar (Fin 2)**. | El trámite pasa por todos los estados hasta **`TRASLADO_EJECUTADO`**, se descuenta 1 cupo en el catálogo AMIE y se genera el **Certificado de Asignación de Cupo**. | Captura del trámite finalizado mostrando la bitácora completa y el certificado emitido. |
| **b** | **Ruta alternativa (Decisión con desvío)** | **Opción 1 (Devolución/Subsanación):** En `ventanilla.17d07`, abrir un trámite en `RECIBIDO_VENTANILLA`, escribir una observación y pulsar **Decisión 1 (No): Devolver para subsanación** → pasa a `EN_SUBSANACION`. Luego ingresar como `rep.ciudadano` y reenviar corregido (**Act. 3**).<br>**Opción 2 (Sin cupo + oferta alternativa):** Crear solicitud hacia `U.E. Fiscal Quitumbe Sur (Demo)` (`0` cupos). Validar en Ventanilla. En `planificacion.17d07`, elegir plantel alternativo y pulsar **Decisión 2 (No): Proponer alternativa** (`PENDIENTE_ACEPTACION`). En `rep.ciudadano`, aceptar o rechazar (**Decisión 2B**). | El flujo se desvía coherentemente: a `EN_SUBSANACION` (con reingreso) o a `PENDIENTE_ACEPTACION` → `EN_AUDITORIA` / `RECHAZADO` (**Fin 1**). | Captura de la propuesta alternativa o devolución y su cambio de estado en la bitácora. |
| **c** | **Validación obligatoria** | 1. En `rep.ciudadano`, ir a **Nueva Solicitud (Act. 1)**, dejar campos vacíos o un documento sin marcar y pulsar **Enviar solicitud**.<br>*(Alternativa)*: En `ventanilla.17d07`, intentar pulsar **Devolver para subsanación** sin escribir observación, o pulsar **Validar** sin marcar los 3 checks. | El sistema **impide avanzar** y muestra una alerta roja indicando exactamente los campos o requisitos faltantes. | Captura del mensaje de error de validación bloqueando el envío. |
| **d** | **Restricción de permisos por rol** | 1. Ingresar como `ventanilla.17d07` (o `director.17d07`).<br>2. Abrir la pestaña **Nueva Solicitud (Act. 1)** → verificar bloqueo.<br>3. Abrir un expediente en estado `VALIDADO_FORMAL` (competencia de Planificación) o `EN_AUDITORIA` (competencia del Director) desde un perfil diferente. | Aparece el aviso **«Acción restringida por carril BPMN»** y no se muestran botones de ejecución ajenos al rol activo. | Captura de la pantalla mostrando el aviso de restricción de carril BPMN. |
| **e** | **Persistencia y Tablero de Seguimiento** | 1. Ir a **Seguimiento e Indicadores** y anotar los valores (ej. total de expedientes, Tasa de Traslados Ejecutados %, cupos libres).<br>2. Presionar **F5 / Recargar navegador** (o cerrar y volver a abrir la pestaña en la URL de GitHub Pages). | La sesión activa, los expedientes creados/actualizados, los cupos descontados en AMIE y los indicadores recalculados **se conservan intactos** tras recargar. | Captura del Tablero de Seguimiento (KPIs + barras por estado + tabla AMIE) antes y después de recargar. |

---

## 2. Pasos para Publicar en GitHub Pages (Fase 4)

1. Inicia sesión en tu cuenta de GitHub y crea un repositorio público nuevo (ejemplo: `sig-traslados-17d07`).
2. Sube **todo el contenido interno** de la carpeta `sig-traslados-17d07/` (asegurándote de que `index.html`, `styles.css`, `README.md` y la carpeta `js/` queden en la raíz del repositorio).
3. En el repositorio de GitHub, entra a **Settings** → **Pages** (en el menú lateral izquierdo).
4. En **Source**, selecciona **Deploy from a branch**.
5. En **Branch**, elige **`main`** y carpeta **`/ (root)`**, y haz clic en **Save**.
6. Espera ~1–2 minutos, recarga la página de Settings → Pages y copia el enlace público generado (ej. `https://tu-usuario.github.io/sig-traslados-17d07/`).
7. Abre ese enlace público en una ventana incógnito o navegador distinto, ejecuta las pruebas **a–e** de la tabla anterior, toma tus capturas, completa los enlaces en `docs/INFORME_EVALUACION_BPM_SIG.md` y expórtalo a **PDF (2 a 4 páginas)** para subir todos los entregables al aula virtual.
