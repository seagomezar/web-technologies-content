# Guion de Teleprompter (Español) — RAG 100 % en el navegador: Embeddings en el dispositivo y umbrales de evidencia

- **Duración planificada:** 40:00 exactos (29 diapositivas, 9 diagramas visuales paso a paso, 4 patrones de código, 3 demos en vivo)
- **Speaker:** Sebastián Gómez · Google Developer Expert (Web Technologies)
- **Enfoque pedagógico:** Desde nivel cero (explicación visual y matemática comprensible para un niño de 8 años) hasta producción en Chrome.

---

## Diapositiva 01 · RAG 100 % en el navegador: busca por significado, responde con evidencia. (00:00–01:00)

**[Apertura]**

Hola, soy Sebastián Gómez, Google Developer Expert en Web Technologies. Arranco con una pregunta directa: ¿qué pasa si quieres búsqueda por significado y RAG sobre notas privadas de tus usuarios, pero sin levantar una base vectorial ni sacar un solo párrafo del navegador?

Hoy no damos nada por sabido. Vamos a empezar desde nivel cero —literalmente con mapas del tesoro, flechas y cuentas que un niño de 8 años puede hacer con los dedos— para entender qué es un embedding, cómo funciona la similitud coseno y qué hace exactamente un flujo RAG.

Después bajamos a producción en Chrome con cuatro patrones ejecutables, tres demos en vivo, un Prompt Auditor de regalo y nuestra pregunta con premio.

---

## Diapositiva 02 · Las computadoras no leen palabras: leen números. (01:00–02:30)

**[Apertura]**

Empecemos por lo más básico de todo. Cuando una persona lee “perro” y “cachorro”, su cerebro conecta al instante que hablan casi de lo mismo, aunque no se escriban igual.

**[Paso 1 · Por qué fallan las letras exactas]**

Ahora mira el centro: una computadora no “entiende” idiomas. Si le pides comparar las letras p-e-r-r-o contra c-a-c-h-o-r-r-o, cuenta cero palabras iguales y concluye que no tienen ninguna relación.

**[Paso 2 · La solución: embeddings numéricos]**

Ahí nacen los embeddings: en vez de comparar letras, un modelo convierte cada palabra o frase en una lista ordenada de números. Como ves a la derecha, “perro” y “cachorro” terminan con números casi idénticos —eso le permite a la computadora medir significado con aritmética simple.

---

## Diapositiva 03 · Un embedding es un mapa del tesoro. (02:30–04:30)

**[Apertura]**

Si alguna vez te preguntan qué es un embedding y quieres explicárselo a un niño de 8 años, usa un mapa del tesoro. Dibujamos dos ejes: abajo medimos cuánto habla una frase de código y cancelación; a la izquierda medimos cuánto habla de cocina. La pregunta “parar respuesta” recibe las coordenadas 9 en X y 1.4 en Y: una flecha que apunta hacia la derecha.

**[Paso 1 · Vecinos en el mapa ([A] AbortController)]**

Ahora ubicamos el documento [A] que habla de “AbortController”. Aunque no comparte ninguna palabra con “parar respuesta”, el modelo lo coloca en [8.1, 2.3]. Mira las dos flechas: caen en el mismo vecindario del mapa, separadas por apenas 8 grados.

**[Paso 2 · Tema ajeno y 768 ejes en Chrome]**

En cambio, “receta de pasta” se dispara a [1.3, 8.8]: casi 77 grados de separación. En la vida real dos ejes no alcanzan para todo el lenguaje humano, así que EmbeddingGemma en Chrome usa 768 ejes a la vez y nos devuelve un Float32Array de 768 números.

---

## Diapositiva 04 · Esos mismos vectores, sin servidor ni API keys. (04:30–06:00)

**[Apertura]**

Ahora que ya sabes qué es un embedding —una lista de coordenadas en el mapa del significado— viene la pregunta de arquitectura: ¿dónde calculamos esas coordenadas? En la nube cada párrafo sale por red, pagas por token, mantienes una base vectorial y dependes de internet.

**[Paso 1 · Nube vs. navegador]**

Con Chrome Built-in AI ese cálculo ocurre directo en el dispositivo del usuario. Cero API keys expuestas, cero factura por consulta y tus notas privadas nunca abandonan la pestaña.

**[Paso 2 · Hola mundo en 3 líneas]**

Y mira el Hola mundo en tres líneas: consultas availability(), creas la sesión con create() y llamas embed(text, { taskType }). El resto de esta charla te enseña la matemática visual detrás de esas llamadas y los cuatro patrones para llevarlas a producción.

---

## Diapositiva 05 · Cómo convierte Chrome texto en vectores. (06:00–07:30)

**[Apertura]**

La primera duda práctica siempre es el peso del bundle: "¿voy a descargar 300 megas desde mi CDN en cada página?" No. Tu app sigue sirviendo un par de kilobytes de JavaScript.

**[Paso 1 · Caché compartida de Chrome]**

Como muestra la animación, Chrome descarga y actualiza embeddinggemma-300m una sola vez en el navegador y lo comparte entre orígenes. Dos frases con la misma intención terminan cerca en el espacio vectorial —un coseno cercano a 0.91— mientras que un tema sin relación queda lejos, cerca de 0.08, con cero bytes saliendo por red.

**[Paso 2 · Chunking y ciclo de 4 pasos]**

Dos reglas desde el minuto uno: el modelo tiene una ventana de 2048 tokens, así que tú divides documentos largos en pasajes antes de llamar embed(), y toda sesión respeta el ciclo availability(), create(), embed() y destroy().

---

## Diapositiva 06 · Flags, permisos y diagnóstico en Chrome. (07:30–08:30)

**[Apertura]**

Antes de entrar en la matemática y el código, veamos qué necesitas en Chrome hoy. LanguageModel —el lado generativo de nuestro RAG— ya es estable en web desde Chrome 148 con cero flags, y en Chrome 149 soporta cinco idiomas en escritorio incluyendo español. Solo exige escritorio con al menos 22 GB libres en disco y GPU de más de 4 GB o 16 GB de RAM.

**[Paso 1 · Flag de SemanticEmbedder y políticas]**

SemanticEmbedder está hoy en Developer Trial desde Chrome Canary 153.0.7979.0: haz clic en la píldora para copiar chrome://flags/#semantic-embedder-api. Corre embeddinggemma-300m con ventana de 2048 tokens y, si embebes RAG dentro de un iframe cross-origin, recuerda delegar ambos tokens de Permissions-Policy: semantic-embedder y language-model.

**[Paso 2 · Diagnóstico en Chrome]**

Y cuando algo reporta unavailable, no adivines: abre chrome://on-device-internals en Broker State, verifica el componente en chrome://components y apóyate en Web AI Studio y @types/dom-chromium-ai.

---

## Diapositiva 07 · Por qué buscar palabras exactas falla. (08:30–09:30)

**[Apertura]**

Entremos al Acto 2: vamos a abrir la caja negra matemática de ambos métodos, primero viendo por qué falla la búsqueda por palabras exactas.

**[Paso 1 · Solapamiento léxico cerca de 0]**

Tu documentación dice "AbortController cancel button", pero el usuario escribe "¿cómo paro una generación en curso?". No comparten ningún término técnico clave.

**[Paso 2 · Ranking por intención]**

Veamos exactamente, con flechas y cuentas reales, qué hace la búsqueda léxica y qué hace la similitud coseno.

---

## Diapositiva 08 · Qué hace la búsqueda por palabras exactas (y por qué queda ciega). (09:30–11:00)

**[Apertura]**

A la izquierda tienes la pregunta real de nuestro Demo 01 dividida en sus 11 palabras únicas: how, should, an, app, handle, cancellation, while, a, model, is, generating. A la derecha está el documento [A] de nuestra base local, que es justo la respuesta correcta sobre AbortController.

**[Paso 1 · Flechas verdes (solo “a” y “an”) vs. rojas]**

Mira las flechas del centro. La búsqueda léxica dispara líneas buscando palabras idénticas letra por letra: solo logra conectar dos flechas verdes —las palabras “a” y “an”—, mientras que “cancellation” choca contra “cancel” y “generating” choca contra “AbortController”.

**[Paso 2 · Fórmula exacta: 2 ÷ √(11×19) = 0.138]**

Ahora mira la fórmula abajo a la derecha: 2 coincidencias divididas entre la raíz de 11 por 19, es decir 2 entre 14.46 = 0.138. El documento correcto sacó un puntaje miserable porque las únicas palabras iguales eran dos artículos. Es como comparar listas de piezas LEGO solo por el nombre escrito en la caja.

---

## Diapositiva 09 · Similitud coseno: una brújula que solo mide el ángulo θ. (11:00–12:30)

**[Apertura]**

¿Cómo superamos esa ceguera? Con la similitud coseno. Y para que hasta un niño de 8 años la recuerde toda la vida, piensa en una brújula con dos flechas: una azul para tu pregunta y otra para el documento. Si las dos flechas apuntan exactamente al mismo sitio (0 grados), el coseno vale +1.00: ideas gemelas.

**[Paso 1 · 14° (paráfrasis) y 90° (temas distintos)]**

Si apuntan casi juntas —como 14 grados— el coseno da +0.97: palabras distintas pero misma intención. Si forman una esquina en forma de L (90 grados), el coseno es exactamente 0.00: dos temas que no tienen nada que ver.

**[Paso 2 · 180° (opuestos) y la regla del largo]**

Y si apuntan espalda con espalda (180 grados), da −1.00: significados contrarios. Quédate con la regla de oro de abajo: no importa si tu pregunta es cortita y el documento es un párrafo largo —una flecha corta y otra larga— porque el coseno SOLO mide el ángulo entre ellas.

---

## Diapositiva 10 · La matemática del coseno en 3 pasos (multiplicando con los dedos). (12:30–14:30)

**[Apertura]**

Ahora hagamos la cuenta real paso a paso con dos flechas diminutas: la pregunta q = [3, 4] y el documento [A] d = [4, 3]. Paso 1: multiplicamos cada número con su pareja y sumamos. 3 por 4 da 12, 4 por 3 da 12, y 12 más 12 es 24. A ese 24 los libros le llaman producto punto, pero es literalmente multiplicar por parejas y sumar.

**[Paso 1 · Paso 2: medir largo con Pitágoras (5×5 = 25)]**

Paso 2: como queremos medir solo el ángulo y no el tamaño de la flecha, medimos cuánto mide cada flecha con el triángulo clásico 3-4-5 de Pitágoras: raíz de 3 al cuadrado más 4 al cuadrado es raíz de 25 = 5. Ambas flechas miden 5, así que 5 por 5 da 25.

**[Paso 2 · Paso 3: dividir 24÷25 = 0.96 vs. 0.00]**

Paso 3: dividimos el 24 entre 25 y obtenemos 0.96 —un ángulo de apenas 16 grados, casi idénticas. Ahora mira el cuadro rojo de abajo con un tema ajeno e = [4, −3]: 3 por 4 es 12, más 4 por menos 3 que es −12, suma 0; 0 entre 25 da 0.00 exacto, 90 grados. Cuando Chrome procesa 768 números en JavaScript, hace exactamente estos tres pasos en un bucle for.

---

## Diapositiva 11 · Del texto buscado a los 6 documentos [A]–[F] del Demo 01. (14:30–16:30)

**[Apertura]**

Conectemos ahora esa matemática directamente con los 6 documentos reales [A] a [F] que viven en memoria en nuestro Demo 01. A la izquierda entra el texto buscado sobre cancelar una generación; SemanticEmbedder con retrieval-query lo convierte en un Float32Array de 768 números, representado en esa barra de colores verdes positivos y rojos negativos.

**[Paso 1 · Flecha verde al #1 ganador [A] (0.91)]**

Mira la flecha verde gruesa hacia el documento [A] “Inicialización y cancelación (AbortController)”: sus bandas de signos se alinean casi idénticas con q, así que el coseno sube hasta 0.91 (ángulo de 24 grados) y lo corona #1 —mientras la búsqueda léxica apenas le daba 0.138.

**[Paso 2 · Los otros 5 documentos [B]–[F] quedan atrás]**

Y mira las flechas punteadas hacia [B], [C], [D], [E] y [F]: sus vectores apuntan en otras direcciones y caen entre 0.09 y 0.28. Así se ve en pantalla lo que antes parecía magia.

---

## Diapositiva 12 · Asimetría de taskType: índice vs. consulta. (16:30–18:00)

**[Apertura]**

Ya entendida la matemática, pasemos al Acto 3: cómo lo hacemos bien en Chrome. Recuperar información es asimétrico: una pregunta corta no tiene la misma forma que el párrafo que la responde.

**[Paso 1 · Prefijos asimétricos en C++]**

Por dentro en Chromium, el navegador antepone prefijos distintos antes de pasar el texto a EmbeddingGemma: retrieval-document antepone "title: none | text: ", mientras retrieval-query antepone "task: search result | query: ". Así la flecha de tu pregunta apunta hacia la flecha de su respuesta.

**[Paso 2 · taskType solo en embed()]**

Grábate esta regla: taskType siempre va en cada llamada a embed(), jamás en SemanticEmbedder.create(). Si te equivocas, JavaScript no lanza error, pero tu ranking empeora en silencio.

---

## Diapositiva 13 · Patrón 1: Indexar y consultar con taskType asimétrico. (18:00–19:30)

**[Apertura]**

Aquí tienes el primer patrón ejecutable. Antes del clic resuelves embeddingSpace con SemanticEmbedder.params?.() y sondeas availability(opts) sin bajar un byte. Si regresa unavailable, mantienes tu búsqueda léxica como respaldo.

**[Paso 1 · taskType asimétrico en embed()]**

Ya dentro del clic humano llamas a create({ ...opts, signal, monitor }) para conservar userActivation y reportar downloadprogress. Luego vectorizas el lote de documentos con retrieval-document y la consulta con retrieval-query.

**[Paso 2 · finally { emb?.destroy() }]**

Por último, emb?.destroy() corre en finally pase lo que pase para devolver la memoria al instante.

---

## Diapositiva 14 · Patrón 2: Similitud coseno blindada contra NaN. (19:30–21:00)

**[Apertura]**

Ahora mira el Patrón 2 y verás qué fácil se lee después de nuestra cuenta con [3, 4] y [4, 3]. El primer candado ni siquiera es aritmético: confirmas que a.embeddingSpace coincida con b.embeddingSpace.

**[Paso 1 · Validar dimensiones]**

Después verificas que ambos arreglos existan y tengan igual longitud, sin hardcodear 256 ni 768.

**[Paso 2 · Los 3 pasos en un bucle for]**

Y aquí en el bucle for ocurre exactamente lo que calculamos a mano: dot += x[i] * y[i] multiplica en parejas y suma (nuestro 24), mientras na y nb suman los cuadrados para Pitágoras (nuestro 5 y 5), validando siempre Number.isFinite.

**[Paso 3 · Evitar 0/0 y acotar [-1, 1]]**

Al cierre aplicamos el Paso 3 blindado: si alguna norma vale 0 devolvemos 0 para evitar NaN, y acotamos dot / Math.sqrt(na * nb) al rango exacto [-1, 1].

---

## Diapositiva 15 · Léxico vs. semántico cara a cara. (21:00–23:00)

**[Apertura]**

Vamos al Demo 01: Meaning Compass. Desde que abre la página ya ves a la derecha los 6 documentos locales [A] a [F] con su traducción al español.

Al correr búsqueda léxica, la radiografía de la izquierda tacha las palabras que no coincidieron y en [A] subraya solo “a” y “an” junto a la fórmula 2 ÷ √(11×19) = 0.138.

Al correr SemanticEmbedder nativo, aparece el mapa de bandas reales Float32Array de q apilado sobre cada documento junto al ángulo θ y la fórmula del coseno, subiendo [A] al puesto #1 con cero fugas.

---

## Diapositiva 16 · Duplicados explicados con saludos de mano. (23:00–24:30)

**[Apertura]**

Pasamos al Acto 4: ¿cómo encontramos notas duplicadas por significado? Imagina 4 amigos en un cuarto —nuestras 4 notas #1 a #4 del Demo 02. ¿Cuántos saludos de mano únicos hay? Cada uno saluda a los otros 3, eso da 12, pero como el saludo de #1 con #2 es el mismo que #2 con #1, dividimos entre 2: exactamente 6 pares.

**[Paso 1 · Emparejar #1 ↔ #2 (cos = 0.89)]**

Mira las flechas del grafo: #1 habla de cancelar un streaming y #2 habla de un botón con AbortController. En búsqueda léxica apenas marcan 0.25, pero con taskType semantic-similarity la flecha verde entre #1 y #2 salta a 0.89 mientras las otras 5 quedan cerca de 0.11 a 0.18.

**[Paso 2 · Regla n(n−1)/2: de 6 a 10 pares]**

Y lo mejor: vectorizamos las 4 notas una sola vez en lote; mover el slider de umbral solo filtra 6 números en JavaScript en 0 milisegundos. Si llega una 5ª nota, los pares suben a 5×4÷2 = 10 y purgamos los puntajes viejos de inmediato.

---

## Diapositiva 17 · Misma dimensión ≠ mismo espacio vectorial. (24:30–25:30)

**[Apertura]**

Aquí va la trampa más silenciosa cuando guardas embeddings en IndexedDB. Volviendo a nuestro mapa del tesoro: imagina que alguien gira la hoja del mapa 90 grados pero sigue usando coordenadas de 768 números.

**[Paso 1 · Ejes rotados sin excepción]**

Si tu código solo revisa x.length === y.length, JavaScript no lanza ningún error, pero la flecha que antes apuntaba al tesoro ahora choca contra un muro de ladrillos.

**[Paso 2 · Re-indexar al cambiar espacio]**

La regla de producción es tajante: guarda siempre el string embeddingSpace junto a tus vectores y, si ese espacio cambia —o editan el corpus—, invalida la caché y re-indexa.

---

## Diapositiva 18 · Patrón 3: Deduplicación simétrica e invalidación. (25:30–27:00)

**[Apertura]**

En el Patrón 3 implementamos exactamente la regla de los saludos de mano. Primero observa onCorpusEdit(): apenas se agrega o edita una nota, limpias pairs y pasas el estado a stale.

**[Paso 1 · Lote semantic-similarity]**

Como comparamos nota contra nota en igualdad de condiciones, enviamos todo el arreglo en un solo lote con taskType: "semantic-similarity".

**[Paso 2 · Pares n(n−1)/2 + filtro vivo]**

Luego dos bucles for calculan los n(n−1)/2 pares únicos con safeCosine y los ordenan. Mover el slider filtra en memoria sin re-ejecutar el modelo.

**[Paso 3 · Cierre limpio en finally]**

Y finally destruye la sesión del embedder en el mismo turno.

---

## Diapositiva 19 · Matriz de similitud e invalidación en vivo. (27:00–28:30)

**[Apertura]**

Probémoslo en el Demo 02: Duplicate Constellation. Vemos las 4 notas en memoria con sus palabras y traducción.

Al correr léxico ningún par pasa de 0.50; al correr SemanticEmbedder aparece el vector de cada nota y #1↔#2 se ilumina en la constelación con su coseno y ángulo θ. Deslizamos el umbral en 0 ms y agregamos una 5ª nota para comprobar la invalidación inmediata antes de recalcular los 10 pares.

---

## Diapositiva 20 · RAG explicado fácil: examen de memoria vs. examen con libro abierto. (28:30–30:00)

**[Apertura]**

Llegamos al Acto 5: unir embeddings con LanguageModel para hacer RAG completo en el navegador. ¿Cómo le explicas RAG a un niño de 8 años? Compara dos exámenes. Arriba tienes un LLM sin RAG —un examen de memoria: le preguntas sobre tus notas privadas, no las puede ver, y para no quedarse callado inventa una respuesta que suena seria pero es falsa.

**[Paso 1 · R (Buscar página) + A (Pegar evidencia)]**

Abajo está RAG, que es literalmente un examen con libro abierto en tres letras. R de Retrieve: una flecha busca en tus 6 notas [A]–[F] con SemanticEmbedder y encuentra la página exacta [B] (cos = 0.89). A de Augment: pegamos ese recorte textual dentro de <evidence> junto a tu <question>.

**[Paso 2 · G (Redactar solo desde <evidence>)]**

Y G de Generate: recién entonces le pasamos esa hoja a LanguageModel con una sola orden —responde usando ÚNICAMENTE lo que dice <evidence> y cita [B]. De adivinar de memoria pasamos a responder con pruebas visibles.

---

## Diapositiva 21 · Cómo conecta tu texto buscado con el prompt RAG (y cuándo bloquea). (30:00–32:00)

**[Apertura]**

Esta es la diapositiva mapa de toda la charla: sigue las flechas de izquierda a derecha. En la columna 1 entra tu texto buscado —“What if no passage meets the similarity threshold?”— y se transforma en el vector q de 768 floats. En la columna 2 corremos cos(q, d) contra las 6 notas [A]–[F]: [B] logra 0.89 mientras las demás quedan en 0.21 o menos.

**[Paso 1 · Compuerta verde: [B] → <evidence> → cita [B] ✓]**

Ahora mira la columna 3: la compuerta matemática pregunta ¿cuántos pasajes superan el piso 0.50? Por la flecha verde entra SOLO [B] dentro de <evidence>[B]…</evidence>, pasa a LanguageModel, obtenemos “Abstente [B].”, la regex audita que [B] pertenezca a la ventana permitida y destruimos ambas sesiones (0 fugas).

**[Paso 2 · Camino rojo: “pasta” (0.04) → 🔒 0 llamadas LLM]**

Ahora sigue la flecha roja de abajo cuando alguien pregunta “¿Receta de pasta?”: el mejor coseno contra tus notas técnicas es 0.04, muy por debajo de 0.50. Cero pasajes cruzan la compuerta, el candado se cierra y LanguageModel.create() NI SE LLAMA: cero tokens, cero alucinaciones y cero GPU desperdiciada.

---

## Diapositiva 22 · Si no hay evidencia, abstente antes del LLM. (32:00–33:00)

**[Apertura]**

El error más frecuente en apps RAG es mandar siempre el Top-3 al modelo incluso cuando las tres notas sacaron 0.04. Si entra ruido, un modelo local compacto va a rellenar los huecos inventando con seguridad.

**[Paso 1 · Mostrar evidencia primero]**

Por eso separamos recuperación de generación: primero enseñas los pasajes recuperados con su puntaje real.

**[Paso 2 · Abstención determinística]**

Y si ningún pasaje cruza el umbral, te abstienes de forma determinística antes de crear la sesión de LanguageModel.

---

## Diapositiva 23 · RAG con compuerta de umbral y auditoría de citas. (33:00–34:00)

**[Apertura]**

Aquí ves el flujo completo animado: si nada cruza el piso, ABSTAIN y 0 LLM; si pasa el Top-3, redacta y audita citas.

**[Paso 1 · Regla verified vs citation_warning]**

El post-chequeo determinístico verifica cada etiqueta [A]–[F]: cualquier ID inventado o ausencia de citas marca citation_warning.

**[Paso 2 · Honestidad epistémica]**

Y con honestidad técnica: comprobar [B] garantiza trazabilidad del documento en la ventana, no verdad lógica absoluta; por eso dejamos las fuentes visibles al lado del borrador.

---

## Diapositiva 24 · Patrón 4: Compuerta, citas y doble limpieza. (34:00–35:30)

**[Apertura]**

Aquí está el código exacto de la flecha verde y la flecha roja. Las líneas 1 y 2 son tu compuerta: si ningún pasaje supera floor, regresas abstain() antes de tocar LanguageModel.

**[Paso 1 · AbortController + pagehide]**

Solo si hay evidencia creas AbortController, conectas pagehide y pasas signal a create() y prompt().

**[Paso 2 · Auditoría [A]–[F] + textContent]**

Al llegar la respuesta auditas los corchetes [A]–[F] contra eligible y escribes en out.textContent para cero riesgo XSS.

**[Paso 3 · finally { session?.destroy() }]**

Y en finally cierras LanguageModel: sumado al destroy() del embedder, siempre cierras exacto 2 creadas = 2 destruidas.

---

## Diapositiva 25 · RAG con compuerta de umbral en vivo. (35:30–37:30)

**[Apertura]**

Cerramos las demos con el Demo 03: Evidence Window. Desde el arranque ves los 6 documentos [A]–[F] y los tres pasos del flujo RAG iluminándose en vivo.

Primero hacemos clic en “Fuera de dominio (pasta carbonara)” y recuperamos: 0 pasajes superan el umbral, se abre la lista de los 6 descartados con puntaje 0.000, el inspector de prompt marca 0 bytes bloqueados y el botón de redactar queda deshabilitado.

Ahora pasamos a la pregunta sobre el umbral: [B] supera el corte con su fórmula y vector, aparece el prompt XML exacto con <evidence>[B]…</evidence>, generamos con LanguageModel y validamos citas verificadas más 2 creadas = 2 destruidas.

---

## Diapositiva 26 · Tu checklist de RAG 100 % en el navegador. (37:30–38:30)

**[Apertura]**

Aquí tienes el resumen operativo en una sola pantalla: los siete controles de producción para embeddings y RAG en el navegador —disponibilidad con gesto y progreso, taskType asimétrico en embed(), versionado de embeddingSpace con re-indexado, coseno protegido contra NaN, compuerta de abstención antes del LLM, auditoría de citas con textContent y doble destroy() con pagehide.

Tienes los tres códigos QR de los demos interactivos, los enlaces oficiales y el acceso rápido a chrome://on-device-internals. Y antes de despedirnos… tengo un regalo para que no audites estos siete puntos a mano.

---

## Diapositiva 27 · ¿Auditar los 7 riesgos a mano? Llévate el Auditor. (38:30–39:00)

**[Apertura]**

Sé la pregunta obvia después de ver siete reglas de producción: "¿tengo que cazar estos bugs archivo por archivo en mi repositorio?"

**[Paso 1 · Revelar el Prompt Auditor]**

Por eso te dejo este regalo: el Prompt Auditor de Embeddings y RAG Local. Saquen sus celulares y escaneen este QR: lo pegas en Antigravity, Gemini o Claude Code con tu repo, revisa los siete modos de fallo en modo solo lectura y genera un módulo drop-in ai-rag-guard.js con pruebas determinísticas en Node.js. Tú decides la arquitectura; el auditor te ahorra el trabajo mecánico.

---

## Diapositiva 28 · ¡Gracias, {city}! (39:00–39:30)

**[Apertura]**

¡Muchas gracias! Ahí quedan los códigos QR de mi sitio web, LinkedIn, X y GitHub para seguir conversando. Y no se muevan todavía… ¡que llega la pregunta con premio para el público!

---

## Diapositiva 29 · Indexaste 500 docs con embed(docs, { taskType: "retrieval-document" }). Llega una pregunta del usuario: ¿qué llamada es correcta y qué haces si cambia embeddingSpace? (39:30–40:00)

**[Apertura]**

¡Hora del premio! Lee con cuidado: indexaste 500 documentos locales con taskType retrieval-document. Llega una pregunta del usuario: ¿qué llamada es correcta y qué haces si Chrome cambia embeddingSpace? A, B, C o D — ¡primera mano arriba!

**[Paso 1 · Revelar respuesta correcta]**

¡Exacto, es la B: embed(q, { taskType: "retrieval-query" }) y re-indexar los documentos si cambia embeddingSpace! Porque la búsqueda es asimétrica en embed() —nunca en create()— y compartir dimensión no significa compartir los mismos ejes. ¡Felicitaciones y muchas gracias!

---
