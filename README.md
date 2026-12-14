# SIG: Gestión de Traslados Estudiantiles y Asignación de Cupos — Distrito 17D07 Quitumbe

Prototipo web funcional desarrollado para la evaluación práctica **«Del modelo BPM al aplicativo funcional»** (Asignatura: *Sistemas de Información Gerencial*), basado fielmente en el diagrama BPMN 2.0 del proceso organizacional **Gestión de Traslados Estudiantiles y Asignación de Cupos en Instituciones Educativas Fiscales del Distrito 17D07 Quitumbe – Educación**.

> **Alcance y advertencia técnica del prototipo:**  
> Este aplicativo es un **prototipo académico de demostración**. Utiliza almacenamiento local en el navegador (`localStorage`), perfiles ficticios simulados e interoperabilidad simulada con **Quipux**, **AMIE** y **Carmenta**. **No** constituye un sistema de autenticación seguro ni un entorno multiusuario listo para producción, y **no** contiene ni debe utilizar datos personales reales, cédulas auténticas, contraseñas reales ni claves privadas.

---

## 1. Correspondencia con el Modelo BPMN Original

El aplicativo implementa los **4 carriles de responsabilidad (*swimlanes*)**, las **8 actividades secuenciales**, las **4 compuertas exclusivas (XOR)** y los **2 eventos finales** del diagrama original:

1. **Representante Legal (Solicitante):**
   - **Act. 1:** Ingresar solicitud y documentos habilitantes (`RECIBIDO_VENTANILLA`).
   - **Act. 3:** Subsanar y reenviar documentación corregida (reingreso a Ventanilla).
   - **Decisión 2B:** Aceptar o rechazar institución alternativa propuesta (`¿Acepta opción?`).
2. **Analista de Atención Ciudadana (Ventanilla Única):**
   - **Act. 2 / Decisión 1:** Verificar requisitos formales en Quipux (`¿Documentación completa?`). Valida (`VALIDADO_FORMAL`) o devuelve con observación (`EN_SUBSANACION`).
   - **Act. 8:** Notificar resolución y emitir certificado de cupo (`TRASLADO_EJECUTADO` — **Fin 2**).
3. **Analista de Planificación y Regulación:**
   - **Act. 4 / Decisión 2:** Consultar disponibilidad de cupos en AMIE y Carmenta (`¿Existe cupo solicitado?`).
   - **Act. 5:** Proponer institución alternativa cercana dentro del circuito 17D07 (`PENDIENTE_ACEPTACION`).
   - **Act. 7:** Registrar asignación, actualizar matrícula en Carmenta y descontar 1 cupo del aforo AMIE (`MATRICULA_ACTUALIZADA`).
4. **Director Distrital 17D07:**
   - **Act. 6 / Decisión 3:** Auditar expediente y validar normativa MINEDUC/LOEI (`¿Cumple normativa MINEDUC?`). Aprueba (`APROBADO_DIRECCION`) o deniega (`RECHAZADO` — **Fin 1**).

### Ajustes justificados al modelo original
* **Responsable de Decisión 2B (`¿Acepta opción?`):** En la Figura 1 del informe original el rombo estaba dibujado sobre el carril de Atención Ciudadana, mientras que el texto normativo asigna la decisión al Representante Legal. El aplicativo corrige esta asignación otorgando la acción exclusivamente al perfil **Representante Legal (Solicitante)** y documenta el ajuste para el diagrama actualizado.
* **Estado intermedio `MATRICULA_ACTUALIZADA`:** Desagrega la ejecución en Carmenta (Act. 7 — Planificación) de la emisión del certificado (Act. 8 — Atención Ciudadana) para conservar trazabilidad estricta por carril.
* **Simulación local de Quipux, AMIE y Carmenta:** Se sustituyen las integraciones externas por un catálogo local de 6 planteles fiscales del Distrito 17D07 (incluidos planteles con `0` cupos disponibles para probar la ruta alternativa) y bitácora persistida en `localStorage`.

---

## 2. Perfiles Ficticios de Demostración

| Rol BPMN | Usuario demo | Clave demo | Acciones permitidas |
| :--- | :--- | :--- | :--- |
| Representante Legal (Solicitante) | `rep.ciudadano` | `demo123` | Act. 1, Act. 3 y Decisión 2B |
| Analista de Atención Ciudadana | `ventanilla.17d07` | `demo123` | Act. 2 (Decisión 1) y Act. 8 |
| Analista de Planificación y Regulación | `planificacion.17d07` | `demo123` | Act. 4 (Decisión 2), Act. 5 y Act. 7 |
| Director Distrital 17D07 | `director.17d07` | `demo123` | Act. 6 (Decisión 3) |

---

## 3. Estructura del Proyecto

```text
sig-traslados-17d07/
├── index.html                        # Interfaz principal por módulos y pestañas
├── styles.css                        # Estilos institucionales y vista de impresión
├── js/
│   ├── data.js                       # Catálogo AMIE demo, usuarios ficticios y datos iniciales
│   ├── workflow.js                   # Motor BPMN: reglas, validaciones, permisos e indicadores
│   └── app.js                        # Controlador UI y persistencia en localStorage
├── docs/
│   ├── INFORME_EVALUACION_BPM_SIG.md # Borrador completo del informe (2-4 páginas)
│   └── MATRIZ_PRUEBAS_Y_EVIDENCIAS.md# Matriz mínima de pruebas y guion de evidencias
└── README.md                         # Documentación técnica y guía de despliegue
```

---

## 4. Cómo Ejecutar Localmente

Debido a que el proyecto utiliza **módulos ES6 (`<script type="module">`)**, debe abrirse mediante un servidor HTTP local (no haciendo doble clic directo en `file://`):

* **Opción 1 (Python):**
  ```bash
  cd sig-traslados-17d07
  python -m http.server 8080
  ```
  Luego abrir en el navegador: `http://localhost:8080`
* **Opción 2 (VS Code):** Abrir la carpeta `sig-traslados-17d07` y usar la extensión **Live Server** (`Go Live`).

---

## 5. Publicación en GitHub Pages

1. Crear un repositorio público en GitHub (por ejemplo, `sig-traslados-17d07`).
2. Subir el contenido de la carpeta `sig-traslados-17d07/` de modo que `index.html` quede en la **raíz (`/` )** del repositorio.
   ```bash
   git init
   git add .
   git commit -m "Prototipo SIG BPM Distrito 17D07 Quitumbe"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/sig-traslados-17d07.git
   git push -u origin main
   ```
3. En GitHub, ir a **Settings → Pages**.
4. En **Build and deployment → Source**, elegir **Deploy from a branch**.
5. Seleccionar la rama **`main`** y la carpeta **`/ (root)`**, luego hacer clic en **Save**.
6. Esperar ~1–2 minutos y comprobar que la URL pública (`https://TU-USUARIO.github.io/sig-traslados-17d07/`) carga y conserva los datos al recargar.
