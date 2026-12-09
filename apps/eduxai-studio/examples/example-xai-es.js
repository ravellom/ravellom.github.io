// Ejemplo de proyecto en español (se carga cuando la interfaz está en español).
const exampleXaiBundleEs = {
    schema_version: 'xai-exercises/2.0.0',
    resource_metadata: {
        title: 'Funciones en Python: valores de retorno',
        topic: 'Funciones en Python y valores de retorno',
        grade_level: 'Primer curso de grado, introducción a la programación',
        language: 'es'
    },
    generation_context: {
        audience: 'Estudiantes de primer curso de Informática',
        pedagogical_goal: 'Comprender cómo viaja el valor de retorno desde una función hasta quien la llama.',
        constraints: [
            'Tres ejercicios sobre el mismo objetivo de aprendizaje',
            'Nivel de Bloom fijado en comprender',
            'Dificultad fijada en media',
            'Tipo fijado en opción múltiple'
        ],
        source_material_refs: [
            'Documentación de Python 3.12: definición de funciones',
            'Módulo del curso: introducción a la abstracción procedimental'
        ]
    },
    exercises: [
        {
            id: 'ex_es_retorno_valor_01',
            type: 'multiple_choice',
            content: {
                prompt_text: 'En la función siguiente, ¿qué valor queda guardado en resultado después de la llamada?\n\ndef con_iva(precio):\n    total = precio * 1.1\n    return total\n\nresultado = con_iva(50)'
            },
            interaction: {
                options: [
                    { id: 'o1', text: '50', is_correct: false },
                    { id: 'o2', text: '55.0', is_correct: true },
                    { id: 'o3', text: 'None', is_correct: false },
                    { id: 'o4', text: 'El nombre de la función, con_iva', is_correct: false }
                ]
            },
            scaffolding: {
                hint_1: 'Sigue el valor que devuelve de forma explícita la línea return.',
                explanation: 'La expresión precio * 1.1 da 55.0, y return envía exactamente ese valor a quien llama a la función.',
                learn_more: 'Documentación de Python: la sentencia return y las salidas de una función.'
            },
            xai: {
                why_this_exercise: 'El ejercicio se centra en el momento exacto en que los principiantes confunden el cálculo local con el valor devuelto, algo central para entender cómo funciona una función.',
                pedagogical_alignment: {
                    learning_objective: 'Explicar cómo pasa el valor de retorno de una función de Python al contexto que la llama.',
                    competency: 'Fundamentos de programación',
                    bloom_level: 'understand',
                    difficulty_level: 'medium'
                },
                content_selection: {
                    why_this_content: 'Una función numérica corta muestra con claridad la relación entre la entrada, la variable interna y la salida, y reduce la complejidad innecesaria sin perder la lógica esencial.',
                    source_refs: ['Referencia del lenguaje Python: sentencia return'],
                    alternatives_considered: ['Ejemplo que devuelve una cadena', 'Ejemplo que devuelve un booleano']
                },
                design_rationale: {
                    why_this_type: 'La opción múltiple aísla la comprensión del flujo de salida y permite un diagnóstico formativo rápido.',
                    why_this_distractors: 'Los distractores recogen errores frecuentes: devolver la entrada sin cambios, suponer None por defecto o confundir el identificador con el valor.',
                    expected_time_sec: 75,
                    cognitive_load: 'medium'
                },
                fairness_and_risk: {
                    potential_biases: ['El alumnado puede centrarse en la aritmética en lugar de en el funcionamiento de la función.'],
                    mitigations: ['Los números son sencillos para que la atención recaiga en el mecanismo de return.']
                },
                human_oversight: {
                    review_protocol: 'El docente comprueba si el alumnado justifica por qué el valor devuelto es el que se asigna a resultado.',
                    teacher_action_on_risk: 'Si la confusión persiste, el docente muestra la traza de variables línea a línea con un ejemplo adicional.',
                    override_policy: 'El docente puede reescribir los distractores si los errores de su grupo son distintos de los previstos.'
                },
                quality_of_explanation: {
                    target_audience: 'mixed',
                    clarity_level: 'high',
                    actionable_feedback: 'Pide al alumnado que anote en cada línea la entrada, el valor local y el valor devuelto.',
                    adaptation_notes: 'Resalta visualmente la línea de llamada y la línea return para quien necesite más apoyo.'
                },
                uncertainty: {
                    confidence: 0.94,
                    limitations: ['Todavía no evalúa funciones con varios parámetros ni llamadas anidadas.']
                },
                counterfactual: {
                    condition: 'Si se sustituyera return total por print(total)',
                    expected_change: 'El valor podría verse en pantalla, pero resultado recibiría None en lugar de 55.0.'
                },
                trace: {
                    model: 'example-authoring-v1',
                    prompt_id: 'paper_example_core',
                    timestamp_utc: '2026-02-20T23:30:00Z'
                }
            }
        },
        {
            id: 'ex_es_retorno_afirmacion_02',
            type: 'multiple_choice',
            content: {
                prompt_text: 'Un estudiante dice: «La función ya calcula el valor, así que return es opcional». ¿Qué respuesta es la más adecuada?\n\ndef con_iva(precio):\n    total = precio * 1.1\n    return total'
            },
            interaction: {
                options: [
                    { id: 'o1', text: 'Tiene razón, porque las variables calculadas pasan a ser globales automáticamente.', is_correct: false },
                    { id: 'o2', text: 'No tiene razón, porque sin return quien llama a la función no puede recibir total como valor de salida.', is_correct: true },
                    { id: 'o3', text: 'Tiene razón, pero solo cuando los nombres de las variables son cortos.', is_correct: false },
                    { id: 'o4', text: 'No tiene razón, porque return solo se usa dentro de los bucles.', is_correct: false }
                ]
            },
            scaffolding: {
                hint_1: 'Distingue lo que ocurre dentro de la función de lo que puede usar quien la llama cuando la función termina.',
                explanation: 'Calcular un valor y entregarlo son pasos distintos. return es el mecanismo que entrega el resultado a quien llama a la función.',
                learn_more: 'Tutorial de Python: ámbito local y salidas de una función.'
            },
            xai: {
                why_this_exercise: 'Mantiene el mismo objetivo conceptual pero pide analizar una afirmación, lo que ayuda a detectar razonamiento profundo y no solo reconocimiento de patrones.',
                pedagogical_alignment: {
                    learning_objective: 'Explicar cómo pasa el valor de retorno de una función de Python al contexto que la llama.',
                    competency: 'Fundamentos de programación',
                    bloom_level: 'understand',
                    difficulty_level: 'medium'
                },
                content_selection: {
                    why_this_content: 'Partir de una afirmación errónea es útil porque hace visible un modelo mental equivocado y permite corregirlo de forma específica.',
                    source_refs: ['Estudios sobre concepciones erróneas en funciones (didáctica de la informática)'],
                    alternatives_considered: ['Solo predicción de la salida', 'Justificación breve en texto libre']
                },
                design_rationale: {
                    why_this_type: 'La opción múltiple a partir de una concepción errónea permite una corrección clara y una retroalimentación inmediata.',
                    why_this_distractors: 'Los distractores incluyen mitos habituales: acceso global automático, supersticiones sobre la sintaxis y confusión entre palabras clave.',
                    expected_time_sec: 85,
                    cognitive_load: 'medium'
                },
                fairness_and_risk: {
                    potential_biases: ['El planteamiento como afirmación puede resultar más difícil de leer para parte del alumnado.'],
                    mitigations: ['Las frases son breves y evitan expresiones idiomáticas.']
                },
                human_oversight: {
                    review_protocol: 'El docente comprueba si el alumnado sabe explicar con sus palabras la opción correcta después de responder.',
                    teacher_action_on_risk: 'Si aciertan sin saber explicarlo, el docente pide una frase de justificación.',
                    override_policy: 'El docente puede simplificar la redacción manteniendo las mismas concepciones erróneas y la misma lógica de respuesta.'
                },
                quality_of_explanation: {
                    target_audience: 'mixed',
                    clarity_level: 'high',
                    actionable_feedback: 'Pide al alumnado que diga qué recibe quien llama a la función con return y sin return.',
                    adaptation_notes: 'Útil para estudiantes que aprenden mejor razonando en voz alta sobre el comportamiento del código.'
                },
                uncertainty: {
                    confidence: 0.92,
                    limitations: ['Se centra en razonar sobre el concepto, todavía no en escribir código.']
                },
                counterfactual: {
                    condition: 'Si la tarea pidiera escribir código en lugar de analizar una afirmación',
                    expected_change: 'Aumentaría la exigencia de producción, pero el objetivo conceptual sobre la entrega con return podría ser el mismo.'
                },
                trace: {
                    model: 'example-authoring-v1',
                    prompt_id: 'paper_example_core',
                    timestamp_utc: '2026-02-20T23:30:00Z'
                }
            }
        },
        {
            id: 'ex_es_retorno_contexto_03',
            type: 'multiple_choice',
            content: {
                prompt_text: 'Estás programando una tienda en línea. Una función auxiliar calcula el precio final y otra parte del programa necesita usar ese valor. ¿Por qué es imprescindible return?'
            },
            interaction: {
                options: [
                    { id: 'o1', text: 'return permite devolver el precio calculado para que el paso de pago pueda usarlo.', is_correct: true },
                    { id: 'o2', text: 'return guarda el valor de forma permanente en una base de datos en internet.', is_correct: false },
                    { id: 'o3', text: 'return hace que la función se ejecute automáticamente en paralelo.', is_correct: false },
                    { id: 'o4', text: 'return solo hace falta cuando la función no tiene parámetros.', is_correct: false }
                ]
            },
            scaffolding: {
                hint_1: 'Piensa en return como el punto de entrega entre una función y el siguiente paso del proceso.',
                explanation: 'En las aplicaciones reales, los valores calculados tienen que pasar a otras partes del programa. return es esa entrega explícita.',
                learn_more: 'Fundamentos de diseño de software: interfaces de funciones y flujo de datos.'
            },
            xai: {
                why_this_exercise: 'Un contexto cercano favorece el recuerdo y mantiene el mismo objetivo conceptual sobre cómo pasan los datos devueltos entre partes del programa.',
                pedagogical_alignment: {
                    learning_objective: 'Explicar cómo pasa el valor de retorno de una función de Python al contexto que la llama.',
                    competency: 'Fundamentos de programación',
                    bloom_level: 'understand',
                    difficulty_level: 'medium'
                },
                content_selection: {
                    why_this_content: 'El proceso de pago de una tienda es conocido y concreto, y hace más fácil entender la entrega del resultado sin cambiar el concepto central.',
                    source_refs: ['Ejemplos introductorios de ingeniería del software sobre diseño modular'],
                    alternatives_considered: ['Actualizar la puntuación de un juego', 'Datos de un sensor']
                },
                design_rationale: {
                    why_this_type: 'La opción múltiple mantiene comparables los tres ejercicios y el escenario realista añade motivación.',
                    why_this_distractors: 'Los distractores atribuyen a return efectos que no tiene, para separar la entrega de datos de otros comportamientos del sistema.',
                    expected_time_sec: 70,
                    cognitive_load: 'medium'
                },
                fairness_and_risk: {
                    potential_biases: ['El contexto comercial puede resultar menos familiar para parte del alumnado.'],
                    mitigations: ['El enunciado se centra en la lógica general de entrega de datos, no en conocimientos de comercio.']
                },
                human_oversight: {
                    review_protocol: 'El docente comprueba que el alumnado relaciona el escenario con el mecanismo concreto del código.',
                    teacher_action_on_risk: 'Si el contexto distrae del concepto, el docente ofrece un ejemplo equivalente no comercial.',
                    override_policy: 'El docente puede cambiar el escenario manteniendo el objetivo, el nivel de Bloom y la dificultad.'
                },
                quality_of_explanation: {
                    target_audience: 'mixed',
                    clarity_level: 'high',
                    actionable_feedback: 'Pide al alumnado que identifique en una frase qué función produce el valor y qué paso lo usa.',
                    adaptation_notes: 'Refuerza la motivación al relacionar el concepto con decisiones reales de desarrollo de software.'
                },
                uncertainty: {
                    confidence: 0.93,
                    limitations: ['La preferencia por un contexto u otro varía entre grupos y puede requerir adaptación.']
                },
                counterfactual: {
                    condition: 'Si se eliminara el contexto del escenario',
                    expected_change: 'Podría bajar el interés, pero los criterios de corrección conceptual no deberían cambiar.'
                },
                trace: {
                    model: 'example-authoring-v1',
                    prompt_id: 'paper_example_core',
                    timestamp_utc: '2026-02-20T23:30:00Z'
                }
            }
        }
    ]
};

export default exampleXaiBundleEs;
