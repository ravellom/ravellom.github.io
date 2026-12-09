# EduXAI Studio

Aplicación nueva para diseñar sets de ejercicios con trazabilidad de **Explainable AI (XAI)** por ejercicio, con flujo **IA-first** y editor visual para docentes.

## Objetivo

- Definir un contrato JSON XAI robusto y reutilizable.
- Generar automáticamente sets desde IA usando API Key + contenido base.
- Permitir revisar y editar cada ejercicio y su bloque XAI sin trabajar directo sobre JSON.
- Validar criterios mínimos de explicabilidad antes de exportar o publicar.
- Preparar una arquitectura modular para integrar edición y analítica posterior.

## Estructura modular

- `app.js`: orquestación principal.
- `core/state.js`: estado observable de la app.
- `core/validators.js`: validaciones mínimas XAI.
- `i18n/`: internacionalización base (`es`, `en`).
- `ui/`: acceso DOM y render desacoplado.
- `schema/xai-exercise-schema.json`: contrato oficial XAI v2 (`xai-exercises/2.0.0`).
- `examples/example-xai.js`: dataset de prueba.
- `services/ai-contract.js`: contrato para prompts/generación IA.
- `services/prompt-builder.js`: constructor de prompt estricto para salida XAI.
- `services/gemini.js`: cliente Gemini modular para generación JSON.
- `services/file-import.js`: importador de resúmenes (`txt`, `md`, `json`, `docx`, `doc`).
- `ui/exercise-editor.js`: explorador y editor visual por ejercicio.

## Validaciones mínimas incluidas (MVP)

1. Presencia de bloque `xai` por ejercicio.
2. Trazabilidad mínima (`source_refs`, `prompt_id`).
3. Coherencia pedagógica (`learning_objective`, `competency`, `bloom_level`, `difficulty_level`).
4. Justificación mínima (`why_this_exercise`, `why_this_content` con longitud suficiente).
5. Incertidumbre explícita (`limitations`). Desde la v0.13, `confidence` es opcional y fuera de rango solo genera una advertencia: es autodeclarada y no se muestra al docente.
6. Contrafactual obligatorio (`condition`, `expected_change`).
7. Supervisión humana obligatoria (`human_oversight.review_protocol`, `teacher_action_on_risk`, `override_policy`).
8. Calidad de explicación obligatoria (`quality_of_explanation.target_audience`, `clarity_level`, `actionable_feedback`, `adaptation_notes`).
9. Control de calidad por lote (fallo si >20% incumple criterios críticos).

## Versión 0.12.0-beta (9/12/2026): sin DUA

Versión simplificada y centrada en el docente, preparada para la conferencia CIETEC 2026.

- Se retiró el DUA (Diseño Universal para el Aprendizaje, «UDL» en el código): panel, política de tipo, variantes, modo de entrega por variantes, bloque de informe y campos `dua` del JSON.
- Se genera un ejercicio por solicitud, siempre del tipo elegido por el docente.
- Se conservan los invariantes del docente (objetivo, Bloom y dificultad), la explicación XAI de cada ejercicio, la revisión humana y la validación antes de exportar.
- Compatibilidad: los proyectos antiguos con campos `dua`, `dua_enabled` o `dua_profile` se cargan sin error y esos campos se descartan al normalizar. El esquema ya no los define.
- Cambios completos en `../../docs/CHANGELOG.md`.

## Versión 0.13.0-beta (10/12/2026): comprobaciones externas

La autoexplicación de un modelo no prueba que su resultado sea correcto. Esta versión separa lo que declara la IA de lo que se comprueba fuera de ella.

- **Declarado por la IA (a revisar por el docente):** en «Porqué y límites (XAI)», la justificación, el contrafactual, los riesgos, las limitaciones y la supervisión propuesta van agrupados bajo este epígrafe. La confianza numérica (`xai.uncertainty.confidence`) ya no se muestra en el perfil Docente; sigue en el JSON y en el perfil Docente investigador.
- **Resolución a ciegas** (tipos cerrados: `multiple_choice`, `true_false`, `ordering`, `matching`, `grouping`): botones «Comprobar respuesta» y «Comprobar todos». Se envía al modelo solo el enunciado y las opciones (barajadas), sin la clave ni el bloque `xai`, y se compara su respuesta con la clave. El resultado se guarda en `exercise.checks.blind_solve` (`status`, `model`, `answer`, `checked_at`, `signature`). Si el ejercicio cambia, la comprobación caduca. Se puede elegir un modelo de comprobación distinto del de generación. En modo manual, la app genera la instrucción para pegarla en otro chat y compara la respuesta pegada.
- **Lista de comprobación** obligatoria antes de «Marcar revisado» (resuelto, distractores, ajuste al objetivo). Se guarda en `exercise.review.checklist` con la fecha. Se mantiene el bloqueo de la exportación para estudiantes.
- Ejemplo en español, idioma de salida igual al de la interfaz por defecto y textos pendientes traducidos (tipos de ejercicio, mensajes de estado).
- Selector de modelos actualizado: se retiró Gemini 3 Pro Preview (apagado por Google) y se añadieron Gemini 3.8 Flash, 3.5 Flash-Lite y 3.1 Pro Preview. Gemini 2.5 Flash sigue siendo el predeterminado.

## Flujo actual

1. Ingresar API Key de Gemini.
2. Pegar contenido o subir resumen (`.txt`, `.md`, `.json`, `.docx`, `.doc`).
3. Generar set con IA.
4. Revisar/editar por ejercicio los campos clave de XAI en el explorador.
5. Comprobar a ciegas los ejercicios de tipo cerrado.
6. Completar la lista de comprobación y marcar cada ejercicio como revisado.
7. Validación XAI automática + JSON técnico opcional, y exportación.

## Próximos pasos sugeridos

- Añadir editor visual por bloques para el nodo `xai`.
- Conectar previsualización de ejercicio usando `../eje-shared/exercise-engine.js`.
- Exportar informe XAI docente (resumen + auditoría).

