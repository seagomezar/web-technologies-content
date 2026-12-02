/* Self-contained bilingual SVG arrow & ELI8 math boards for slides-retrieval (100% offline). */
window.RETRIEVAL_DIAGRAMS = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const vis = (step, req) => (step >= req ? '' : ' opacity="0.22"');

  const DEFS = `<defs>
    <marker id="arr-ink" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#1e1e1e"/></marker>
    <marker id="arr-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#174ea6"/></marker>
    <marker id="arr-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#0d652d"/></marker>
    <marker id="arr-red" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#c5221f"/></marker>
    <marker id="arr-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M 1 1.5 L 9 5 L 1 8.5 z" fill="#b06000"/></marker>
  </defs>`;

  function barcodeSvg(x, y, w, h, signs) {
    const bw = w / signs.length;
    return signs.map((v, i) => {
      const fill = v > 0 ? '#0d652d' : '#c5221f';
      const op = (0.35 + Math.min(0.65, Math.abs(v))).toFixed(2);
      return `<rect x="${(x + i * bw).toFixed(1)}" y="${y}" width="${Math.max(1.5, bw - 1.5).toFixed(1)}" height="${h}" rx="1.5" fill="${fill}" opacity="${op}"/>`;
    }).join('');
  }

  function render(boardId, lang = 'es', step = 99) {
    const es = lang === 'es';
    const t = (esStr, enStr) => (es ? esStr : enStr);

    if (boardId === 'computers-numbers') {
      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Cómo leen las personas frente a las computadoras y cómo los números capturan significado', 'How humans read vs. computers and how numbers capture meaning'))}">
        ${DEFS}
        <g>
          <rect x="8" y="14" width="398" height="328" rx="20" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="28" y="34" width="160" height="32" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="108" y="56" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#1e1e1e">${t('1. UN HUMANO LEE', '1. A HUMAN READS')}</text>
          <rect x="34" y="92" width="150" height="58" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="109" y="129" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="25" font-weight="700" fill="#1e1e1e">${t('“perro”', '"dog"')}</text>
          <rect x="228" y="92" width="156" height="58" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="306" y="129" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="25" font-weight="700" fill="#1e1e1e">${t('“cachorro”', '"puppy"')}</text>
          <path d="M 110 156 Q 207 206 304 156" fill="none" stroke="#0d652d" stroke-width="3.5" marker-end="url(#arr-green)" marker-start="url(#arr-green)"/>
          <rect x="52" y="214" width="310" height="102" rx="14" fill="#ccf6c5" stroke="#1e1e1e" stroke-width="2"/>
          <text x="207" y="252" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="22" font-weight="700" fill="#0d652d">${t('✓ ¡Casi el mismo significado!', '✓ Almost the same meaning!')}</text>
          <text x="207" y="284" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16" fill="#1e1e1e">${t('Nuestro cerebro conecta la idea,', 'Our brain links the idea,')}</text>
          <text x="207" y="305" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16" fill="#1e1e1e">${t('aunque las letras sean distintas.', 'even with different letters.')}</text>
        </g>

        <g${vis(step, 1)}>
          <line x1="414" y1="178" x2="474" y2="178" stroke="#1e1e1e" stroke-width="4" marker-end="url(#arr-ink)"/>
          <rect x="486" y="14" width="404" height="328" rx="20" fill="#f8d8d8" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="506" y="34" width="218" height="32" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="615" y="56" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#c5221f">${t('2. COMPUTADORA (LETRAS)', '2. COMPUTER (LETTERS)')}</text>
          <rect x="512" y="92" width="154" height="58" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="589" y="129" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="21" font-weight="700" fill="#1e1e1e">${t('p-e-r-r-o', 'd-o-g')}</text>
          <rect x="704" y="92" width="166" height="58" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="787" y="129" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="19" font-weight="700" fill="#1e1e1e">${t('c-a-c-h-o-r-r-o', 'p-u-p-p-y')}</text>
          <line x1="668" y1="121" x2="702" y2="121" stroke="#c5221f" stroke-width="3" stroke-dasharray="5 4"/>
          <circle cx="685" cy="121" r="14" fill="#c5221f"/>
          <text x="685" y="127" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="18" font-weight="700" fill="#fff">≠</text>
          <rect x="512" y="182" width="352" height="134" rx="14" fill="#fff" stroke="#c5221f" stroke-width="2.5"/>
          <text x="688" y="218" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="21" font-weight="700" fill="#c5221f">${t('✕ 0 palabras exactas iguales', '✕ 0 exact matching words')}</text>
          <text x="688" y="250" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16.5" fill="#1e1e1e">${t('Una computadora NO “entiende” texto.', 'A computer does NOT "read" meaning.')}</text>
          <text x="688" y="275" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16.5" fill="#1e1e1e">${t('Si solo compara letras exactas,', 'If it only compares exact strings,')}</text>
          <text x="688" y="300" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16.5" font-weight="700" fill="#c5221f">${t('cree que no tienen nada que ver.', 'it thinks they are totally unrelated.')}</text>
        </g>

        <g${vis(step, 2)}>
          <line x1="898" y1="178" x2="956" y2="178" stroke="#0d652d" stroke-width="4" marker-end="url(#arr-green)"/>
          <rect x="968" y="14" width="394" height="328" rx="20" fill="#ccf6c5" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="988" y="34" width="234" height="32" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="1105" y="56" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#0d652d">${t('3. SOLUCIÓN: EMBEDDINGS', '3. SOLUTION: EMBEDDINGS')}</text>
          <rect x="990" y="88" width="350" height="62" rx="12" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="1006" y="114" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#1e1e1e">${t('“perro”', '"dog"')}</text>
          <line x1="1084" y1="108" x2="1124" y2="108" stroke="#174ea6" stroke-width="2.5" marker-end="url(#arr-blue)"/>
          <text x="1132" y="114" font-family="Roboto Mono,monospace" font-size="15.5" font-weight="700" fill="#174ea6">[0.91, 0.22, -0.14]</text>
          ${barcodeSvg(1006, 126, 318, 12, [0.9, 0.22, -0.14, 0.65, -0.4, 0.82, 0.3, -0.25, 0.72, 0.41, -0.6, 0.88])}

          <rect x="990" y="166" width="350" height="62" rx="12" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="1006" y="192" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#1e1e1e">${t('“cachorro”', '"puppy"')}</text>
          <line x1="1102" y1="186" x2="1124" y2="186" stroke="#174ea6" stroke-width="2.5" marker-end="url(#arr-blue)"/>
          <text x="1132" y="192" font-family="Roboto Mono,monospace" font-size="15.5" font-weight="700" fill="#174ea6">[0.88, 0.25, -0.11]</text>
          ${barcodeSvg(1006, 204, 318, 12, [0.88, 0.25, -0.11, 0.61, -0.38, 0.79, 0.28, -0.22, 0.70, 0.39, -0.58, 0.85])}

          <rect x="990" y="246" width="350" height="74" rx="12" fill="#1e1e1e"/>
          <text x="1165" y="277" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#ccf6c5">${t('✓ ¡Números casi idénticos!', '✓ Nearly identical numbers!')}</text>
          <text x="1165" y="304" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" fill="#fff">${t('Idea parecida = lista de números parecida', 'Similar idea = similar list of numbers')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'treasure-map') {
      // Split layout right stage: 880 x 590 coordinate treasure map with vector arrows
      const ox = 110, oy = 455;
      const sx = 68, sy = 38; // 10 units wide = 680px, 10 units high = 380px
      const pt = (x, y) => ({ x: ox + x * sx, y: oy - y * sy });
      const pCancel = pt(9, 1.4);
      const pAbort = pt(8.1, 2.3);
      const pPasta = pt(1.3, 8.8);
      const gridLines = [];
      for (let i = 1; i <= 10; i++) {
        const gx = ox + i * sx;
        const gy = oy - i * sy;
        gridLines.push(`<line x1="${gx}" y1="${oy - 10 * sy}" x2="${gx}" y2="${oy}" stroke="#e2e8f0" stroke-width="1.5"/>`);
        gridLines.push(`<line x1="${ox}" y1="${gy}" x2="${ox + 10 * sx}" y2="${gy}" stroke="#e2e8f0" stroke-width="1.5"/>`);
      }
      return `<svg class="svg-board-graphic" viewBox="0 0 880 590" role="img" aria-label="${esc(t('Mapa de coordenadas 2D mostrando frases similares cerca y temas distintos lejos', '2D coordinate map showing similar sentences close together and unrelated topics far apart'))}">
        ${DEFS}
        <rect x="8" y="8" width="864" height="574" rx="22" fill="#fff" stroke="#1e1e1e" stroke-width="3"/>
        <rect x="8" y="8" width="864" height="44" rx="20" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="3"/>
        <text x="440" y="37" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="16" font-weight="700" fill="#1e1e1e">${t('MAPA DE SIGNIFICADO (2 COORDENADAS PARA ENTENDERLO FÁCIL)', 'MEANING TREASURE MAP (2 COORDINATES TO SEE IT CLEARLY)')}</text>
        ${gridLines.join('')}
        <!-- Axes -->
        <line x1="${ox}" y1="${oy}" x2="${ox + 10 * sx + 22}" y2="${oy}" stroke="#1e1e1e" stroke-width="3" marker-end="url(#arr-ink)"/>
        <line x1="${ox}" y1="${oy}" x2="${ox}" y2="${oy - 10 * sy - 16}" stroke="#1e1e1e" stroke-width="3" marker-end="url(#arr-ink)"/>
        <text x="${ox + 5 * sx}" y="${oy + 36}" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#174ea6">${t('Eje X → ¿Cuánto habla de código y cancelar? (0 a 10)', 'X Axis → How much about code & cancelling? (0 to 10)')}</text>
        <text x="38" y="${oy - 5 * sy}" text-anchor="middle" transform="rotate(-90 38 ${oy - 5 * sy})" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#c5221f">${t('Eje Y → ¿Cuánto habla de cocina? (0 a 10)', 'Y Axis → How much about cooking? (0 to 10)')}</text>
        <circle cx="${ox}" cy="${oy}" r="6" fill="#1e1e1e"/>
        <text x="${ox - 12}" y="${oy + 22}" text-anchor="end" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#555">(0,0)</text>

        <!-- Background neighborhood highlight (drawn behind vectors and labels) -->
        <g${vis(step, 1)}>
          <ellipse cx="${(pCancel.x + pAbort.x) / 2}" cy="${(pCancel.y + pAbort.y) / 2}" rx="74" ry="48" fill="#ccf6c5" fill-opacity="0.45" stroke="#0d652d" stroke-width="2.5" stroke-dasharray="6 5"/>
        </g>

        <!-- Vector 1: Query -->
        <g>
          <line x1="${ox}" y1="${oy}" x2="${pCancel.x - 6}" y2="${pCancel.y + 2}" stroke="#174ea6" stroke-width="4.5" marker-end="url(#arr-blue)"/>
          <circle cx="${pCancel.x}" cy="${pCancel.y}" r="8" fill="#174ea6" stroke="#1e1e1e" stroke-width="2"/>
          <rect x="${pCancel.x - 296}" y="${pCancel.y + 8}" width="218" height="44" rx="10" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2"/>
          <text x="${pCancel.x - 187}" y="${pCancel.y + 28}" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">${t('“parar respuesta”', '"stop response"')}</text>
          <text x="${pCancel.x - 187}" y="${pCancel.y + 45}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#174ea6">[9.0, 1.4]</text>
        </g>

        <!-- Vector 2: Matching doc [A] -->
        <g${vis(step, 1)}>
          <line x1="${ox}" y1="${oy}" x2="${pAbort.x - 6}" y2="${pAbort.y + 3}" stroke="#0d652d" stroke-width="4.5" marker-end="url(#arr-green)"/>
          <circle cx="${pAbort.x}" cy="${pAbort.y}" r="8" fill="#0d652d" stroke="#1e1e1e" stroke-width="2"/>
          <rect x="${pAbort.x - 180}" y="${pAbort.y - 76}" width="228" height="48" rx="10" fill="#ccf6c5" stroke="#1e1e1e" stroke-width="2"/>
          <text x="${pAbort.x - 66}" y="${pAbort.y - 54}" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">[A] “AbortController”</text>
          <text x="${pAbort.x - 66}" y="${pAbort.y - 36}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#0d652d">[8.1, 2.3] · θ ≈ 8°</text>
          <rect x="454" y="242" width="236" height="34" rx="17" fill="#0d652d"/>
          <text x="572" y="264" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#fff">${t('✓ ¡Vecinos en el mapa!', '✓ Neighbors on the map!')}</text>
        </g>

        <!-- Vector 3: Unrelated doc -->
        <g${vis(step, 2)}>
          <line x1="${ox}" y1="${oy}" x2="${pPasta.x - 1}" y2="${pPasta.y + 8}" stroke="#c5221f" stroke-width="4.5" marker-end="url(#arr-red)"/>
          <circle cx="${pPasta.x}" cy="${pPasta.y}" r="8" fill="#c5221f" stroke="#1e1e1e" stroke-width="2"/>
          <rect x="${pPasta.x + 16}" y="${pPasta.y - 26}" width="234" height="50" rx="10" fill="#f8d8d8" stroke="#1e1e1e" stroke-width="2"/>
          <text x="${pPasta.x + 133}" y="${pPasta.y - 4}" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">${t('“receta de pasta”', '"pasta recipe"')}</text>
          <text x="${pPasta.x + 133}" y="${pPasta.y + 15}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">${t('[1.3, 8.8] · θ ≈ 77° ¡Lejos!', '[1.3, 8.8] · θ ≈ 77° Far!')}</text>
          <rect x="34" y="516" width="812" height="48" rx="12" fill="#1e1e1e"/>
          <text x="440" y="546" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="15.5" font-weight="700" fill="#ffe7a5">${t('En Chrome (embeddinggemma-300m): 768 ejes en vez de 2 → Float32Array[768]', 'In Chrome (embeddinggemma-300m): 768 axes instead of 2 → Float32Array[768]')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'lexical-arrows') {
      const qToks = [
        { w: 'how', hit: false }, { w: 'should', hit: false }, { w: 'an', hit: true }, { w: 'app', hit: false },
        { w: 'handle', hit: false }, { w: 'cancellation', hit: false, key: true }, { w: 'while', hit: false },
        { w: 'a', hit: true }, { w: 'model', hit: false }, { w: 'is', hit: false }, { w: 'generating', hit: false, key: true }
      ];
      let tx = 26, ty = 136;
      const pills = qToks.map(tok => {
        const pw = Math.max(46, tok.w.length * 10 + 20);
        if (tx + pw > 420) { tx = 26; ty += 36; }
        const fill = tok.hit ? '#ccf6c5' : tok.key ? '#f8d8d8' : '#fff';
        const stroke = tok.hit ? '#0d652d' : tok.key ? '#c5221f' : '#94a3b8';
        const out = `<rect x="${tx}" y="${ty}" width="${pw}" height="28" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"/><text x="${tx + pw / 2}" y="${ty + 19}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#1e1e1e">${tok.w}</text>`;
        tx += pw + 8;
        return out;
      }).join('');

      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Flechas mostrando por qué la búsqueda por palabras exactas solo conecta a y an con el documento A', 'Arrows showing why exact keyword search only matches a and an against document A'))}">
        ${DEFS}
        <!-- Left: Searched query -->
        <rect x="8" y="10" width="424" height="336" rx="18" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="26" y="40" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#174ea6">${t('TEXTO BUSCADO · words(q) = 11 PALABRAS', 'SEARCHED QUERY · words(q) = 11 WORDS')}</text>
        <rect x="24" y="54" width="392" height="62" rx="12" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
        <text x="38" y="80" font-family="Google Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#1e1e1e">“How should an app handle cancellation</text>
        <text x="38" y="102" font-family="Google Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#1e1e1e">while a model is generating?”</text>
        ${pills}
        <text x="26" y="328" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#1e1e1e">${t('Solo cuenta coincidencias letra por letra.', 'Only counts exact letter-by-letter matches.')}</text>

        <!-- Middle: Arrows connecting query tokens to Doc [A] -->
        <g${vis(step, 1)}>
          <rect x="478" y="48" width="168" height="28" rx="14" fill="#ccf6c5" stroke="#0d652d" stroke-width="2"/>
          <text x="562" y="67" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#0d652d">✓ “a”, “an” (2)</text>
          <line x1="438" y1="90" x2="682" y2="90" stroke="#0d652d" stroke-width="4" marker-end="url(#arr-green)"/>

          <rect x="448" y="138" width="224" height="30" rx="14" fill="#f8d8d8" stroke="#c5221f" stroke-width="2"/>
          <text x="560" y="158" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">✕ cancellation ≠ cancel</text>
          <line x1="438" y1="184" x2="682" y2="184" stroke="#c5221f" stroke-width="3.5" stroke-dasharray="8 6" marker-end="url(#arr-red)"/>

          <rect x="444" y="226" width="232" height="30" rx="14" fill="#f8d8d8" stroke="#c5221f" stroke-width="2"/>
          <text x="560" y="246" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#c5221f">✕ generating ≠ AbortController</text>
          <line x1="438" y1="272" x2="682" y2="272" stroke="#c5221f" stroke-width="3.5" stroke-dasharray="8 6" marker-end="url(#arr-red)"/>
        </g>

        <!-- Right: Doc [A] + Live Formula -->
        <rect x="692" y="10" width="670" height="336" rx="18" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
        <rect x="712" y="26" width="380" height="30" rx="15" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="2"/>
        <text x="902" y="46" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#1e1e1e">${t('DOCUMENTO [A] EN EL CORPUS · 19 PALABRAS', 'CORPUS DOCUMENT [A] · 19 WORDS')}</text>
        <rect x="712" y="68" width="630" height="114" rx="14" fill="#f7fbfd" stroke="#1e1e1e" stroke-width="2"/>
        <text x="730" y="100" font-family="Google Sans,Arial,sans-serif" font-size="18.5" fill="#1e1e1e">Check availability() before creating <tspan font-weight="700" fill="#0d652d">[a]</tspan> session,</text>
        <text x="730" y="130" font-family="Google Sans,Arial,sans-serif" font-size="18.5" fill="#1e1e1e">show download progress when weights are fetched,</text>
        <text x="730" y="160" font-family="Google Sans,Arial,sans-serif" font-size="18.5" fill="#1e1e1e">and provide <tspan font-weight="700" fill="#0d652d">[an]</tspan> <tspan font-weight="700" fill="#c5221f">AbortController cancel</tspan> button.</text>

        <g${vis(step, 2)}>
          <rect x="712" y="198" width="630" height="132" rx="14" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="732" y="228" font-family="Roboto Mono,monospace" font-size="15" font-weight="700" fill="#1e1e1e">${t('FÓRMULA LÉXICA (conteo normalizado):', 'LEXICAL FORMULA (normalized count):')}</text>
          <text x="732" y="262" font-family="Roboto Mono,monospace" font-size="20" font-weight="700" fill="#c5221f">overlap = 2 ÷ √(11 × 19) = 2 ÷ 14.46 = 0.138</text>
          <text x="732" y="294" font-family="Google Sans,Arial,sans-serif" font-size="16.5" font-weight="700" fill="#1e1e1e">${t('¡Las únicas palabras que coincidieron fueron “a” y “an”!', 'The ONLY words that matched were "a" and "an"!')}</text>
          <text x="732" y="317" font-family="Google Sans,Arial,sans-serif" font-size="15" fill="#333">${t('Contar palabras ignora el significado real de la pregunta.', 'Counting exact words misses the real intent of the question.')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'cosine-compass') {
      const cards = [
        { x: 10, fill: '#ccf6c5', stroke: '#0d652d', deg: '0°', cos: '+1.00', title: t('Flechas gemelas', 'Twin arrows'), desc: t('Apuntan exacto al mismo lugar: misma idea.', 'Point to the exact same spot: same idea.'), a2: 0, req: 0 },
        { x: 352, fill: '#c3ecf6', stroke: '#174ea6', deg: '14°', cos: '+0.97', title: t('Casi juntas', 'Almost aligned'), desc: t('Palabras distintas, pero intención gemela.', 'Different words, almost identical intent.'), a2: 18, req: 1 },
        { x: 694, fill: '#ffe7a5', stroke: '#b06000', deg: '90°', cos: '0.00', title: t('En esquina “L”', 'Right angle "L"'), desc: t('Temas separados: no tienen nada en común.', 'Unrelated topics: nothing in common.'), a2: 90, req: 1 },
        { x: 1036, fill: '#f8d8d8', stroke: '#c5221f', deg: '180°', cos: '−1.00', title: t('Espalda con espalda', 'Back to back'), desc: t('Direcciones opuestas: ideas contrarias.', 'Opposite directions: opposing meanings.'), a2: 180, req: 2 },
      ];
      const cardHtml = cards.map(c => {
        const cx = c.x + 162, cy = 152, r = 64;
        const rad = (c.a2 * Math.PI) / 180;
        const x2 = cx + Math.cos(rad) * 52;
        const y2 = cy - Math.sin(rad) * 52;
        const rightMark = c.a2 === 90 ? `<path d="M ${cx + 14} ${cy} L ${cx + 14} ${cy - 14} L ${cx} ${cy - 14}" fill="none" stroke="#b06000" stroke-width="2"/>` : '';
        const twinShift = c.a2 === 0 ? -5 : 0;
        return `<g${vis(step, c.req)}>
          <rect x="${c.x}" y="8" width="324" height="278" rx="18" fill="${c.fill}" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="${c.x + 18}" y="22" width="112" height="32" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="${c.x + 74}" y="44" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="16" font-weight="700" fill="#1e1e1e">θ = ${c.deg}</text>
          <rect x="${c.x + 194}" y="22" width="112" height="32" rx="16" fill="#1e1e1e"/>
          <text x="${c.x + 250}" y="44" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="16" font-weight="700" fill="#fff">cos ${c.cos}</text>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <line x1="${cx - r + 6}" y1="${cy}" x2="${cx + r - 6}" y2="${cy}" stroke="#e2e8f0" stroke-width="1.5"/>
          <line x1="${cx}" y1="${cy - r + 6}" x2="${cx}" y2="${cy + r - 6}" stroke="#e2e8f0" stroke-width="1.5"/>
          ${rightMark}
          <line x1="${cx}" y1="${cy}" x2="${cx + 52}" y2="${cy + (c.a2 === 0 ? 5 : 0)}" stroke="#174ea6" stroke-width="4" marker-end="url(#arr-blue)"/>
          <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${(y2 + twinShift).toFixed(1)}" stroke="${c.stroke}" stroke-width="4" marker-end="url(#${c.a2 === 180 ? 'arr-red' : c.a2 === 90 ? 'arr-amber' : 'arr-green'})"/>
          <circle cx="${cx}" cy="${cy}" r="5" fill="#1e1e1e"/>
          <text x="${cx}" y="244" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#1e1e1e">${c.title}</text>
          <text x="${cx}" y="269" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="14.5" fill="#222">${c.desc}</text>
        </g>`;
      }).join('');
      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Brújula visual de similitud coseno en 4 ángulos: 0, 14, 90 y 180 grados', 'Visual cosine similarity compass across 4 angles: 0, 14, 90, and 180 degrees'))}">
        ${DEFS}
        ${cardHtml}
        <g${vis(step, 2)}>
          <rect x="10" y="298" width="1350" height="50" rx="14" fill="#1e1e1e"/>
          <text x="685" y="330" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#ffe7a5">${t('Regla fácil: no importa si una frase es corta (flecha corta) o larga (flecha larga) — el coseno SOLO mide el ángulo θ.', 'Easy rule: short sentence (short arrow) or long paragraph (long arrow) does not matter — cosine ONLY measures the angle θ.')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'cosine-math') {
      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Cálculo paso a paso de similitud coseno con vectores 3,4 y 4,3 dando 0.96 frente a 0.00', 'Step-by-step cosine similarity math using tiny vectors 3,4 and 4,3 yielding 0.96 vs 0.00'))}">
        ${DEFS}
        <!-- Inputs -->
        <rect x="8" y="10" width="256" height="336" rx="18" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="136" y="42" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#174ea6">${t('DOS FLECHAS DE EJEMPLO', 'TWO TINY ARROWS')}</text>
        <rect x="24" y="62" width="224" height="82" rx="12" fill="#fff" stroke="#174ea6" stroke-width="2.5"/>
        <text x="136" y="92" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#1e1e1e">${t('Pregunta q (“parar”)', 'Query q ("stop")')}</text>
        <text x="136" y="126" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="25" font-weight="700" fill="#174ea6">q = [3, 4]</text>

        <rect x="24" y="162" width="224" height="82" rx="12" fill="#fff" stroke="#0d652d" stroke-width="2.5"/>
        <text x="136" y="192" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#1e1e1e">${t('Doc [A] (“Abort”)', 'Doc [A] ("Abort")')}</text>
        <text x="136" y="226" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="25" font-weight="700" fill="#0d652d">d = [4, 3]</text>

        <rect x="24" y="262" width="224" height="68" rx="12" fill="#f8d8d8" stroke="#c5221f" stroke-width="2"/>
        <text x="136" y="289" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#c5221f">${t('Tema ajeno (“pasta”)', 'Unrelated ("pasta")')}</text>
        <text x="136" y="317" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="21" font-weight="700" fill="#c5221f">e = [4, -3]</text>

        <!-- Step 1: Dot product -->
        <line x1="270" y1="148" x2="306" y2="148" stroke="#1e1e1e" stroke-width="3.5" marker-end="url(#arr-ink)"/>
        <rect x="316" y="10" width="310" height="336" rx="18" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="2.5"/>
        <rect x="334" y="26" width="274" height="32" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
        <text x="471" y="48" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#1e1e1e">${t('PASO 1 · MULTIPLICA Y SUMA', 'STEP 1 · MULTIPLY & ADD')}</text>
        <text x="471" y="88" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16" fill="#222">${t('Empareja 1° con 1° y 2° con 2°:', 'Pair 1st with 1st, 2nd with 2nd:')}</text>
        <rect x="336" y="106" width="270" height="46" rx="10" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
        <text x="471" y="136" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="20" font-weight="700" fill="#1e1e1e">3 × 4 = <tspan fill="#0d652d">12</tspan></text>
        <rect x="336" y="164" width="270" height="46" rx="10" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
        <text x="471" y="194" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="20" font-weight="700" fill="#1e1e1e">4 × 3 = <tspan fill="#0d652d">12</tspan></text>
        <line x1="471" y1="214" x2="471" y2="246" stroke="#1e1e1e" stroke-width="3" marker-end="url(#arr-ink)"/>
        <rect x="336" y="254" width="270" height="72" rx="12" fill="#1e1e1e"/>
        <text x="471" y="284" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" fill="#ffe7a5">${t('Producto punto (q · d)', 'Dot product (q · d)')}</text>
        <text x="471" y="314" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="24" font-weight="700" fill="#fff">12 + 12 = 24</text>

        <!-- Step 2: Lengths (Pythagoras) -->
        <g${vis(step, 1)}>
          <line x1="632" y1="148" x2="668" y2="148" stroke="#1e1e1e" stroke-width="3.5" marker-end="url(#arr-ink)"/>
          <rect x="678" y="10" width="318" height="336" rx="18" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="696" y="26" width="282" height="32" rx="16" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2"/>
          <text x="837" y="48" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#1e1e1e">${t('PASO 2 · LARGO DE FLECHAS', 'STEP 2 · ARROW LENGTHS')}</text>
          <text x="837" y="88" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16" fill="#222">${t('Pitágoras (triángulo 3-4-5):', 'Pythagoras (3-4-5 triangle):')}</text>
          <rect x="698" y="106" width="278" height="54" rx="10" fill="#f7fbfd" stroke="#174ea6" stroke-width="2"/>
          <text x="837" y="140" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="19" font-weight="700" fill="#174ea6">‖q‖ = √(3²+4²) = 5</text>
          <rect x="698" y="172" width="278" height="54" rx="10" fill="#f7fbfd" stroke="#0d652d" stroke-width="2"/>
          <text x="837" y="206" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="19" font-weight="700" fill="#0d652d">‖d‖ = √(4²+3²) = 5</text>
          <rect x="698" y="246" width="278" height="80" rx="12" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2"/>
          <text x="837" y="276" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">${t('Multiplicamos sus largos:', 'Multiply both lengths:')}</text>
          <text x="837" y="310" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="24" font-weight="700" fill="#174ea6">5 × 5 = 25</text>
        </g>

        <!-- Step 3: Divide & Compare -->
        <g${vis(step, 2)}>
          <line x1="1002" y1="148" x2="1038" y2="148" stroke="#0d652d" stroke-width="4" marker-end="url(#arr-green)"/>
          <rect x="1048" y="10" width="314" height="336" rx="18" fill="#ccf6c5" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="1066" y="26" width="278" height="32" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="1205" y="48" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#0d652d">${t('PASO 3 · DIVIDE = COSENO', 'STEP 3 · DIVIDE = COSINE')}</text>
          <rect x="1068" y="74" width="274" height="122" rx="14" fill="#fff" stroke="#0d652d" stroke-width="3"/>
          <text x="1205" y="106" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="16" font-weight="700" fill="#333">cos(q, [A]) = 24 ÷ 25</text>
          <text x="1205" y="152" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="38" font-weight="700" fill="#0d652d">0.96</text>
          <text x="1205" y="182" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#0d652d">${t('✓ θ = 16° · ¡Misma intención!', '✓ θ = 16° · Same intent!')}</text>

          <rect x="1068" y="212" width="274" height="116" rx="14" fill="#f8d8d8" stroke="#c5221f" stroke-width="2.5"/>
          <text x="1205" y="240" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#c5221f">${t('vs. e = [4, −3] (“pasta”):', 'vs. e = [4, −3] ("pasta"):')}</text>
          <text x="1205" y="268" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="15" font-weight="700" fill="#1e1e1e">(3×4)+(4×−3) = 12−12 = 0</text>
          <text x="1205" y="306" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="22" font-weight="700" fill="#c5221f">0 ÷ 25 = 0.00 (90°)</text>
        </g>
      </svg>`;
    }

    if (boardId === 'query-corpus-arrows') {
      const qSigns = [0.8, -0.5, 0.7, 0.4, -0.8, 0.9, -0.3, 0.6, -0.7, 0.5, 0.85, -0.4, 0.3, -0.9, 0.75, 0.2];
      const docs = [
        { id: 'A', title: t('Inicialización + AbortController', 'Session init + AbortController'), cos: '0.91', deg: '24°', lex: '0.138', win: true, signs: [0.78, -0.48, 0.68, 0.42, -0.76, 0.88, -0.28, 0.58, -0.65, 0.48, 0.82, -0.38, 0.28, -0.86, 0.72, 0.22] },
        { id: 'B', title: t('Generación fundamentada (RAG)', 'Grounded generation (RAG)'), cos: '0.28', deg: '74°', lex: '0.135', win: false },
        { id: 'C', title: t('Estado compartido WebMCP', 'Shared WebMCP state'), cos: '0.16', deg: '81°', lex: '0.000', win: false },
        { id: 'D', title: t('Desglose de latencia', 'Latency breakdown'), cos: '0.14', deg: '82°', lex: '0.000', win: false },
        { id: 'E', title: t('UI bilingüe (Translator)', 'Bilingual UI (Translator)'), cos: '0.11', deg: '84°', lex: '0.000', win: false },
        { id: 'F', title: t('Abstención clasificación', 'Classification abstention'), cos: '0.09', deg: '85°', lex: '0.087', win: false },
      ];
      const rowsHtml = docs.map((d, idx) => {
        const y = 10 + idx * 57;
        const cy = y + 24;
        const arrowColor = d.win ? '#0d652d' : '#94a3b8';
        const arrowW = d.win ? 4.5 : 2;
        const marker = d.win ? 'url(#arr-green)' : 'url(#arr-ink)';
        const dash = d.win ? '' : ' stroke-dasharray="5 4"';
        const cardFill = d.win ? '#ccf6c5' : '#fff';
        const cardStroke = d.win ? '#0d652d' : '#1e1e1e';
        const cardSW = d.win ? 3 : 2;
        return `<g${vis(step, d.win ? 1 : 2)}>
          <path d="M 380 236 C 470 236, 515 ${cy}, 648 ${cy}" fill="none" stroke="${arrowColor}" stroke-width="${arrowW}"${dash} marker-end="${marker}"/>
          ${d.win ? `<rect x="412" y="16" width="184" height="32" rx="16" fill="#0d652d"/><text x="504" y="37" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#fff">cos = 0.91 · θ=24°</text>` : ''}
          <rect x="658" y="${y}" width="704" height="49" rx="12" fill="${cardFill}" stroke="${cardStroke}" stroke-width="${cardSW}"/>
          <rect x="670" y="${y + 10}" width="40" height="29" rx="8" fill="${d.win ? '#0d652d' : '#f0f0f0'}" stroke="#1e1e1e" stroke-width="1.5"/>
          <text x="690" y="${y + 30}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="15" font-weight="700" fill="${d.win ? '#fff' : '#1e1e1e'}">[${d.id}]</text>
          <text x="722" y="${y + 31}" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#1e1e1e">${d.title}</text>
          ${d.win ? barcodeSvg(1036, y + 17, 118, 15, d.signs) : ''}
          <rect x="1166" y="${y + 10}" width="94" height="29" rx="8" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="1.5"/>
          <text x="1213" y="${y + 29}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#7c2d12">${t('léx', 'lex')} ${d.lex}</text>
          <rect x="1268" y="${y + 10}" width="84" height="29" rx="8" fill="${d.win ? '#0d652d' : '#1e1e1e'}"/>
          <text x="1310" y="${y + 29}" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#fff">${d.win ? '#1 ' : ''}${d.cos}</text>
        </g>`;
      }).join('');

      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Flechas conectando la consulta vectorizada con los 6 documentos A a F del Demo 01', 'Arrows connecting the embedded search query to all 6 corpus documents A through F from Demo 01'))}">
        ${DEFS}
        <!-- Left query box -->
        <rect x="8" y="14" width="370" height="128" rx="16" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="26" y="42" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#174ea6">${t('TEXTO BUSCADO (DEMO 01)', 'SEARCHED TEXT (DEMO 01)')}</text>
        <text x="26" y="76" font-family="Google Sans,Arial,sans-serif" font-size="17.5" font-weight="700" fill="#1e1e1e">“How should an app handle</text>
        <text x="26" y="101" font-family="Google Sans,Arial,sans-serif" font-size="17.5" font-weight="700" fill="#1e1e1e">cancellation while a model</text>
        <text x="26" y="126" font-family="Google Sans,Arial,sans-serif" font-size="17.5" font-weight="700" fill="#1e1e1e">is generating?”</text>

        <line x1="88" y1="142" x2="88" y2="182" stroke="#174ea6" stroke-width="3.5" marker-end="url(#arr-blue)"/>
        <rect x="108" y="150" width="248" height="24" rx="12" fill="#fff" stroke="#174ea6" stroke-width="1.5"/>
        <text x="232" y="166" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="11.5" font-weight="700" fill="#174ea6">embed(q, "retrieval-query")</text>

        <rect x="8" y="188" width="370" height="106" rx="16" fill="#fff" stroke="#174ea6" stroke-width="2.5"/>
        <text x="26" y="214" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#174ea6">q = Float32Array[768]</text>
        ${barcodeSvg(26, 226, 334, 24, qSigns)}
        <text x="26" y="274" font-family="Roboto Mono,monospace" font-size="13" fill="#444">[-0.033, -0.058, +0.002, … (+765)]</text>

        <rect x="8" y="306" width="370" height="40" rx="10" fill="#1e1e1e"/>
        <text x="193" y="331" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#ffe7a5">${t('Flecha verde = bandas +/− alineadas con [A]', 'Green arrow = +/− bands align with [A]')}</text>

        ${rowsHtml}
      </svg>`;
    }

    if (boardId === 'handshake-dedup') {
      // Split right stage: 880 x 590 graph with 4 notes and 6 handshake arrows
      return `<svg class="svg-board-graphic" viewBox="0 0 880 590" role="img" aria-label="${esc(t('Grafo de 4 notas comparadas por pares con la regla de saludos de mano', 'Graph of 4 notes compared pair-by-pair using the handshake rule'))}">
        ${DEFS}
        <rect x="8" y="8" width="864" height="574" rx="22" fill="#fff" stroke="#1e1e1e" stroke-width="3"/>
        <rect x="8" y="8" width="864" height="44" rx="20" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="3"/>
        <text x="440" y="37" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="16" font-weight="700" fill="#1e1e1e">${t('DEMO 02 · 4 NOTAS EN MEMORIA = 6 SALUDOS DE MANO', 'DEMO 02 · 4 IN-MEMORY NOTES = 6 HANDSHAKES')}</text>

        <!-- Low-score edges (5 pairs) -->
        <g${vis(step, 1)}>
          <line x1="200" y1="176" x2="200" y2="300" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/>
          <text x="148" y="244" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#64748b">0.18</text>
          <line x1="680" y1="176" x2="680" y2="300" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/>
          <text x="694" y="244" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#64748b">0.14</text>
          <line x1="358" y1="344" x2="522" y2="344" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 5"/>
          <text x="440" y="334" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#64748b">0.12</text>
          <line x1="335" y1="176" x2="545" y2="300" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 5"/>
          <line x1="545" y1="176" x2="335" y2="300" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="5 5"/>
          <rect x="404" y="224" width="72" height="24" rx="12" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/>
          <text x="440" y="241" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#64748b">0.11</text>

          <!-- Winning duplicate pair #1 <-> #2 -->
          <rect x="374" y="74" width="132" height="30" rx="15" fill="#0d652d"/>
          <text x="440" y="94" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14.5" font-weight="700" fill="#fff">cos = 0.89 ✓</text>
          <line x1="364" y1="126" x2="516" y2="126" stroke="#0d652d" stroke-width="5" marker-start="url(#arr-green)" marker-end="url(#arr-green)"/>
          <text x="440" y="156" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#c5221f">${t('(léxico: 0.25)', '(lexical: 0.25)')}</text>
        </g>

        <!-- Note #1 -->
        <rect x="42" y="76" width="316" height="100" rx="16" fill="#ccf6c5" stroke="#0d652d" stroke-width="3"/>
        <text x="60" y="104" font-family="Roboto Mono,monospace" font-size="15" font-weight="700" fill="#0d652d">#1 · ${t('PAR DUPLICADO', 'DUPLICATE PAIR')}</text>
        <text x="60" y="131" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">“Allow the user to cancel</text>
        <text x="60" y="154" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">an active streaming response.”</text>

        <!-- Note #2 -->
        <rect x="522" y="76" width="316" height="100" rx="16" fill="#ccf6c5" stroke="#0d652d" stroke-width="3"/>
        <text x="540" y="104" font-family="Roboto Mono,monospace" font-size="15" font-weight="700" fill="#0d652d">#2 · ${t('PAR DUPLICADO', 'DUPLICATE PAIR')}</text>
        <text x="540" y="131" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">“Provide an AbortController</text>
        <text x="540" y="154" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">button to stop generation.”</text>

        <!-- Note #3 -->
        <rect x="42" y="300" width="316" height="90" rx="16" fill="#f7fbfd" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="60" y="328" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#174ea6">#3 · ${t('TEMA APARTE', 'DISTINCT TOPIC')}</text>
        <text x="60" y="355" font-family="Google Sans,Arial,sans-serif" font-size="15.5" fill="#1e1e1e">“Keep original text next to</text>
        <text x="60" y="376" font-family="Google Sans,Arial,sans-serif" font-size="15.5" fill="#1e1e1e">its translation.”</text>

        <!-- Note #4 -->
        <rect x="522" y="300" width="316" height="90" rx="16" fill="#f7fbfd" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="540" y="328" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#174ea6">#4 · ${t('TEMA APARTE', 'DISTINCT TOPIC')}</text>
        <text x="540" y="355" font-family="Google Sans,Arial,sans-serif" font-size="15.5" fill="#1e1e1e">“Measure time to first chunk</text>
        <text x="540" y="376" font-family="Google Sans,Arial,sans-serif" font-size="15.5" fill="#1e1e1e">separately from duration.”</text>

        <!-- Bottom Handshake Formula Box -->
        <g${vis(step, 2)}>
          <rect x="42" y="416" width="796" height="142" rx="16" fill="#1e1e1e"/>
          <text x="440" y="449" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#ffe7a5">${t('Fórmula de saludos de mano: Pares = n × (n − 1) ÷ 2', 'Handshake formula: Pairs = n × (n − 1) ÷ 2')}</text>
          <rect x="68" y="468" width="330" height="68" rx="12" fill="#c3ecf6"/>
          <text x="233" y="497" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="17" font-weight="700" fill="#1e1e1e">4 ${t('notas', 'notes')} → 4 × 3 ÷ 2 = 6</text>
          <text x="233" y="522" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="14" fill="#174ea6">${t('1 solo batch embed() · slider en 0 ms', '1 single embed() batch · 0 ms slider')}</text>
          <line x1="406" y1="502" x2="470" y2="502" stroke="#ffe7a5" stroke-width="4" marker-end="url(#arr-amber)"/>
          <rect x="482" y="468" width="330" height="68" rx="12" fill="#ffe7a5"/>
          <text x="647" y="497" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="17" font-weight="700" fill="#1e1e1e">+1 (#5) → 5 × 4 ÷ 2 = 10</text>
          <text x="647" y="522" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="14" font-weight="700" fill="#c5221f">${t('Invalida caché (stale) y recalcula', 'Invalidates cache (stale) & recomputes')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'rag-open-book') {
      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Comparación de examen de memoria sin RAG frente a examen con libro abierto usando RAG en 3 pasos', 'Comparison of closed-book exam without RAG vs open-book exam with 3-step RAG'))}">
        ${DEFS}
        <!-- Top row: Without RAG -->
        <rect x="8" y="8" width="1354" height="132" rx="18" fill="#f8d8d8" stroke="#c5221f" stroke-width="2.5"/>
        <rect x="26" y="20" width="320" height="28" rx="14" fill="#c5221f"/>
        <text x="186" y="39" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#fff">${t('SIN RAG · EXAMEN DE MEMORIA', 'WITHOUT RAG · CLOSED-BOOK EXAM')}</text>

        <rect x="26" y="58" width="368" height="66" rx="12" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
        <text x="210" y="86" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16.5" font-weight="700" fill="#1e1e1e">${t('Pregunta sobre TUS notas:', 'Question about YOUR notes:')}</text>
        <text x="210" y="110" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14" fill="#333">${t('“¿Qué hacer si ningún doc pasa el umbral?”', '"What if no doc clears the floor?"')}</text>

        <line x1="402" y1="91" x2="478" y2="91" stroke="#c5221f" stroke-width="4" marker-end="url(#arr-red)"/>
        <rect x="490" y="58" width="320" height="66" rx="12" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
        <text x="650" y="86" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#1e1e1e">${t('LLM solo (sin tus docs)', 'LLM alone (no docs)')}</text>
        <text x="650" y="110" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15" fill="#c5221f">${t('No puede ver tus archivos locales', 'Cannot see your local files')}</text>

        <line x1="818" y1="91" x2="894" y2="91" stroke="#c5221f" stroke-width="4" marker-end="url(#arr-red)"/>
        <rect x="906" y="58" width="436" height="66" rx="12" fill="#fff" stroke="#c5221f" stroke-width="2.5"/>
        <text x="1124" y="86" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="18" font-weight="700" fill="#c5221f">${t('✕ Alucinación con cara seria', '✕ Confident hallucination')}</text>
        <text x="1124" y="110" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="15" fill="#222">${t('Inventa una regla que suena bien pero es falsa.', 'Invents a plausible-sounding rule that is wrong.')}</text>

        <!-- Bottom row: With RAG (R -> A -> G) -->
        <g${vis(step, 1)}>
          <rect x="8" y="158" width="1354" height="190" rx="18" fill="#ccf6c5" stroke="#0d652d" stroke-width="2.5"/>
          <rect x="26" y="170" width="380" height="28" rx="14" fill="#0d652d"/>
          <text x="216" y="189" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#fff">${t('CON RAG · EXAMEN CON LIBRO ABIERTO', 'WITH RAG · OPEN-BOOK EXAM')}</text>

          <!-- R -->
          <rect x="26" y="210" width="386" height="122" rx="14" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="46" y="240" font-family="Google Sans,Arial,sans-serif" font-size="20" font-weight="700" fill="#174ea6">${t('R · Retrieve (Buscar página)', 'R · Retrieve (Find the page)')}</text>
          <text x="46" y="268" font-family="Google Sans,Arial,sans-serif" font-size="15.5" fill="#1e1e1e">${t('Compara tu pregunta con [A]–[F] usando', 'Compare your question with [A]–[F] via')}</text>
          <text x="46" y="291" font-family="Roboto Mono,monospace" font-size="14.5" font-weight="700" fill="#174ea6">SemanticEmbedder → [B] (cos = 0.89)</text>
          <text x="46" y="317" font-family="Google Sans,Arial,sans-serif" font-size="14.5" fill="#333">${t('Como abrir el cuaderno en la página exacta.', 'Like opening your notebook to the exact page.')}</text>

          <!-- Arrow R -> A -->
          <line x1="418" y1="271" x2="476" y2="271" stroke="#1e1e1e" stroke-width="4" marker-end="url(#arr-ink)"/>

          <!-- A -->
          <rect x="488" y="210" width="406" height="122" rx="14" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="2.5"/>
          <text x="508" y="240" font-family="Google Sans,Arial,sans-serif" font-size="20" font-weight="700" fill="#1e1e1e">${t('A · Augment (Pegar evidencia)', 'A · Augment (Paste evidence)')}</text>
          <rect x="506" y="252" width="370" height="66" rx="10" fill="#fff" stroke="#1e1e1e" stroke-width="1.5"/>
          <text x="518" y="275" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#174ea6">&lt;question&gt; ... &lt;/question&gt;</text>
          <text x="518" y="295" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#0d652d">&lt;evidence&gt;[B] If no passage clears</text>
          <text x="518" y="311" font-family="Roboto Mono,monospace" font-size="13" fill="#0d652d">threshold, abstain…&lt;/evidence&gt;</text>
        </g>

        <!-- G -->
        <g${vis(step, 2)}>
          <line x1="900" y1="271" x2="958" y2="271" stroke="#0d652d" stroke-width="4" marker-end="url(#arr-green)"/>
          <rect x="970" y="210" width="372" height="122" rx="14" fill="#fff" stroke="#0d652d" stroke-width="3"/>
          <text x="990" y="240" font-family="Google Sans,Arial,sans-serif" font-size="20" font-weight="700" fill="#0d652d">${t('G · Generate (Redactar citado)', 'G · Generate (Cited answer)')}</text>
          <text x="990" y="269" font-family="Google Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#1e1e1e">${t('LanguageModel lee SOLO &lt;evidence&gt;:', 'LanguageModel reads ONLY &lt;evidence&gt;:')}</text>
          <text x="990" y="295" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#0d652d">${t('“Abstente sin evidencia [B].” ✓', '"Abstain without evidence [B]." ✓')}</text>
          <text x="990" y="319" font-family="Google Sans,Arial,sans-serif" font-size="14" fill="#333">${t('Trazable, verificable y 100 % local.', 'Traceable, verifiable, 100% local.')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'rag-full-arrows') {
      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Mapa completo con flechas conectando el texto buscado, la matemática del coseno, la compuerta de umbral, el prompt RAG y la verificación de citas o abstención', 'Complete arrow map connecting searched text, cosine math, threshold gate, RAG prompt, and citation verification or abstention'))}">
        ${DEFS}
        <!-- COL 1: Searched Text -->
        <rect x="8" y="10" width="256" height="186" rx="16" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="24" y="36" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#174ea6">${t('1. TEXTO BUSCADO', '1. SEARCHED TEXT')}</text>
        <rect x="20" y="48" width="232" height="72" rx="10" fill="#fff" stroke="#1e1e1e" stroke-width="1.8"/>
        <text x="32" y="72" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#1e1e1e">“What if no passage</text>
        <text x="32" y="92" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#1e1e1e">meets the similarity</text>
        <text x="32" y="112" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#1e1e1e">threshold?”</text>
        <text x="24" y="144" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#174ea6">q = Float32Array[768]</text>
        ${barcodeSvg(24, 154, 224, 14, [0.7, -0.4, 0.8, -0.6, 0.5, 0.9, -0.2, -0.8, 0.6, 0.3, -0.7, 0.8])}
        <text x="24" y="185" font-family="Roboto Mono,monospace" font-size="11" fill="#333">taskType: retrieval-query</text>

        <!-- Out-of-domain query bottom-left -->
        <g${vis(step, 2)}>
          <rect x="8" y="220" width="256" height="126" rx="16" fill="#f8d8d8" stroke="#c5221f" stroke-width="2.5"/>
          <text x="24" y="246" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#c5221f">${t('1B. FUERA DE DOMINIO', '1B. OUT OF DOMAIN')}</text>
          <rect x="20" y="256" width="232" height="44" rx="10" fill="#fff" stroke="#c5221f" stroke-width="1.8"/>
          <text x="136" y="283" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#c5221f">${t('“¿Receta de pasta?”', '"Pasta recipe?"')}</text>
          <text x="24" y="324" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#c5221f">q₂ → max(cos) = 0.04</text>
        </g>

        <!-- Arrows Col 1 -> Col 2 -->
        <line x1="268" y1="88" x2="314" y2="88" stroke="#174ea6" stroke-width="3.5" marker-end="url(#arr-blue)"/>
        <g${vis(step, 2)}><line x1="268" y1="286" x2="314" y2="286" stroke="#c5221f" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#arr-red)"/></g>

        <!-- COL 2: Math vs Corpus [A]-[F] -->
        <rect x="324" y="10" width="298" height="336" rx="16" fill="#fff" stroke="#1e1e1e" stroke-width="2.5"/>
        <text x="340" y="36" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#1e1e1e">${t('2. MATEMÁTICA VS [A]–[F]', '2. MATH VS CORPUS [A]–[F]')}</text>
        <text x="340" y="56" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#174ea6">cos(q,d) = (q·d) ÷ (‖q‖×‖d‖)</text>

        <rect x="338" y="68" width="270" height="58" rx="10" fill="#ccf6c5" stroke="#0d652d" stroke-width="2.5"/>
        <text x="350" y="92" font-family="Google Sans,Arial,sans-serif" font-size="14.5" font-weight="700" fill="#0d652d">[B] ${t('RAG · Umbral', 'RAG · Threshold')}</text>
        <text x="350" y="114" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#0d652d">cos = 0.89 ≥ 0.50 ✓</text>

        <rect x="338" y="134" width="270" height="36" rx="8" fill="#f7fbfd" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="350" y="157" font-family="Roboto Mono,monospace" font-size="12.5" fill="#475569">[A] AbortController · 0.21 ✕</text>

        <rect x="338" y="176" width="270" height="36" rx="8" fill="#f7fbfd" stroke="#cbd5e1" stroke-width="1.5"/>
        <text x="350" y="199" font-family="Roboto Mono,monospace" font-size="12.5" fill="#475569">[C]–[F] ${t('Otros 4 docs', 'Other 4 docs')} · ≤ 0.14 ✕</text>

        <g${vis(step, 2)}>
          <line x1="338" y1="226" x2="608" y2="226" stroke="#c5221f" stroke-width="2" stroke-dasharray="5 4"/>
          <text x="473" y="246" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#c5221f">${t('─── PISO / UMBRAL 0.50 ───', '─── SIMILARITY FLOOR 0.50 ───')}</text>
          <rect x="338" y="258" width="270" height="72" rx="10" fill="#f8d8d8" stroke="#c5221f" stroke-width="2"/>
          <text x="350" y="284" font-family="Google Sans,Arial,sans-serif" font-size="14" font-weight="700" fill="#c5221f">${t('Con q₂ (“pasta”):', 'With q₂ ("pasta"):')}</text>
          <text x="350" y="306" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">[A]–[F] ≤ 0.04 &lt; 0.50</text>
          <text x="350" y="323" font-family="Roboto Mono,monospace" font-size="12" fill="#7f1d1d">0 ${t('pasajes elegibles', 'eligible passages')}</text>
        </g>

        <!-- COL 3: Threshold Gate -->
        <g${vis(step, 1)}>
          <line x1="626" y1="98" x2="674" y2="128" stroke="#0d652d" stroke-width="4" marker-end="url(#arr-green)"/>
          <rect x="682" y="96" width="194" height="148" rx="18" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="3"/>
          <text x="779" y="128" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#1e1e1e">${t('3. COMPUERTA', '3. FLOOR GATE')}</text>
          <text x="779" y="160" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#1e1e1e">score ≥ floor?</text>
          <text x="779" y="188" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#0d652d">${t('SÍ → Top-3 al LLM', 'YES → Top-3 to LLM')}</text>
          <text x="779" y="212" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">${t('NO → 0 llamadas', 'NO → 0 LLM calls')}</text>

          <!-- Green branch to Top-Right RAG output -->
          <path d="M 880 136 C 906 136, 912 96, 942 96" fill="none" stroke="#0d652d" stroke-width="4.5" marker-end="url(#arr-green)"/>

          <!-- COL 4 TOP: Grounded Prompt -> LLM -> Verified Citation -->
          <rect x="954" y="10" width="408" height="214" rx="16" fill="#ccf6c5" stroke="#0d652d" stroke-width="3"/>
          <text x="972" y="35" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#0d652d">${t('4A. PROMPT EXACTO + LANGUAGEMODEL', '4A. EXACT PROMPT + LANGUAGEMODEL')}</text>
          <rect x="970" y="45" width="376" height="62" rx="10" fill="#1e1e1e"/>
          <text x="982" y="65" font-family="Roboto Mono,monospace" font-size="12" fill="#c3ecf6">&lt;question&gt;What if no passage…&lt;/question&gt;</text>
          <text x="982" y="83" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#ccf6c5">&lt;evidence&gt;[B] If no passage clears</text>
          <text x="982" y="99" font-family="Roboto Mono,monospace" font-size="12" fill="#ccf6c5">threshold, abstain…&lt;/evidence&gt;</text>
          <line x1="1158" y1="109" x2="1158" y2="130" stroke="#0d652d" stroke-width="3" marker-end="url(#arr-green)"/>
          <rect x="970" y="136" width="376" height="76" rx="10" fill="#fff" stroke="#0d652d" stroke-width="2"/>
          <text x="984" y="160" font-family="Google Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#1e1e1e">${t('Salida (textContent): “Abstente [B].”', 'Output (textContent): "Abstain [B]."')}</text>
          <text x="984" y="182" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#0d652d">regex /\\[([A-F])\\]/g → [B] ✓ VERIFIED</text>
          <text x="984" y="201" font-family="Roboto Mono,monospace" font-size="12" fill="#333">embedder.destroy() + lm.destroy() (0 ${t('fugas', 'leaks')})</text>
        </g>

        <!-- Red branch to Bottom-Right Abstention -->
        <g${vis(step, 2)}>
          <line x1="626" y1="286" x2="674" y2="216" stroke="#c5221f" stroke-width="3.5" stroke-dasharray="6 4" marker-end="url(#arr-red)"/>
          <path d="M 880 206 C 908 206, 912 288, 942 288" fill="none" stroke="#c5221f" stroke-width="4.5" marker-end="url(#arr-red)"/>
          <rect x="954" y="238" width="408" height="108" rx="16" fill="#f8d8d8" stroke="#c5221f" stroke-width="3"/>
          <text x="972" y="266" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">${t('4B. ABSTENCIÓN DETERMINÍSTICA', '4B. DETERMINISTIC ABSTENTION')}</text>
          <text x="972" y="296" font-family="Google Sans,Arial,sans-serif" font-size="18.5" font-weight="700" fill="#1e1e1e">${t('🔒 0 llamadas a LanguageModel', '🔒 0 calls to LanguageModel')}</text>
          <text x="972" y="324" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#7f1d1d">${t('0 tokens · 0 alucinaciones · 0 GPU gastada', '0 tokens · 0 hallucinations · 0 GPU wasted')}</text>
        </g>
      </svg>`;
    }

    if (boardId === 'reindex-space-trap') {
      return `<svg class="svg-board-graphic" viewBox="0 0 1370 356" role="img" aria-label="${esc(t('Diagrama en 3 pasos mostrando cómo una actualización del modelo en Chrome rota los ejes vectoriales aunque siga midiendo 768 floats, haciendo caer el coseno a 0.00 sin lanzar error, y cómo resolverlo guardando embeddingSpace y re-indexando', '3-step diagram showing how a Chrome model update rotates vector axes even at 768 floats, dropping cosine to 0.00 silently, and how to fix it by saving embeddingSpace and re-indexing'))}">
        ${DEFS}
        <!-- COL 1: Yesterday in IndexedDB (v1) -->
        <g>
          <rect x="8" y="10" width="398" height="336" rx="20" fill="#c3ecf6" stroke="#1e1e1e" stroke-width="2.5"/>
          <rect x="24" y="26" width="318" height="30" rx="15" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="183" y="46" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#174ea6">${t('1. AYER · GUARDADO EN INDEXEDDB', '1. YESTERDAY · SAVED IN INDEXEDDB')}</text>

          <rect x="24" y="68" width="366" height="114" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="38" y="92" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">${t('Doc [A]: “Cancelar con AbortController”', 'Doc [A]: "Cancel with AbortController"')}</text>
          <text x="38" y="117" font-family="Roboto Mono,monospace" font-size="15" font-weight="700" fill="#174ea6">vec = [3, 4]  <tspan fill="#555" font-size="13">(768 floats)</tspan></text>
          <rect x="38" y="128" width="234" height="24" rx="8" fill="#ffe7a5" stroke="#1e1e1e" stroke-width="1.5"/>
          <text x="155" y="145" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#1e1e1e">embeddingSpace: "gemma-v1"</text>
          <text x="38" y="172" font-family="Google Sans,Arial,sans-serif" font-size="13" fill="#444">${t('Guardaste texto + vector con el modelo v1', 'You stored text + vector with model v1')}</text>

          <rect x="24" y="194" width="366" height="136" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <!-- Mini 2D compass v1 -->
          <line x1="60" y1="304" x2="184" y2="304" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-ink)"/>
          <line x1="92" y1="316" x2="92" y2="210" stroke="#94a3b8" stroke-width="2" marker-end="url(#arr-ink)"/>
          <text x="58" y="220" font-family="Roboto Mono,monospace" font-size="11.5" font-weight="700" fill="#555">+y</text>
          <line x1="92" y1="304" x2="144" y2="234" stroke="#174ea6" stroke-width="4" marker-end="url(#arr-blue)"/>
          <circle cx="147" cy="230" r="5.5" fill="#0d652d"/>
          <text x="157" y="235" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#174ea6">[3, 4]</text>
          <text x="218" y="232" font-family="Google Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#1e1e1e">${t('Mismo mapa v1:', 'Same map v1:')}</text>
          <text x="218" y="256" font-family="Google Sans,Arial,sans-serif" font-size="14.5" fill="#333">${t('Pregunta y doc [A]', 'Query and doc [A]')}</text>
          <text x="218" y="276" font-family="Google Sans,Arial,sans-serif" font-size="14.5" fill="#333">${t('apuntan al mismo sitio', 'point together')}</text>
          <rect x="218" y="288" width="144" height="30" rx="10" fill="#ccf6c5" stroke="#0d652d" stroke-width="2"/>
          <text x="290" y="308" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="14.5" font-weight="700" fill="#0d652d">cos = 0.91 ✓</text>
        </g>

        <!-- COL 2: Today Chrome updates to v2 -->
        <g${vis(step, 1)}>
          <text x="443" y="158" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">v1 → v2</text>
          <line x1="412" y1="178" x2="470" y2="178" stroke="#c5221f" stroke-width="4" marker-end="url(#arr-red)"/>

          <rect x="480" y="10" width="418" height="336" rx="20" fill="#f8d8d8" stroke="#c5221f" stroke-width="2.5"/>
          <rect x="496" y="26" width="352" height="30" rx="15" fill="#fff" stroke="#c5221f" stroke-width="2"/>
          <text x="672" y="46" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#c5221f">${t('2. HOY · CHROME ACTUALIZA A v2', '2. TODAY · CHROME UPDATES TO v2')}</text>

          <rect x="496" y="68" width="386" height="82" rx="14" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="510" y="92" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#1e1e1e">${t('Pregunta hoy: “¿Cómo cancelar?”', 'Query today: "How to cancel?"')}</text>
          <text x="510" y="116" font-family="Roboto Mono,monospace" font-size="14.5" font-weight="700" fill="#c5221f">qVec = [-4, 3] <tspan fill="#555" font-size="12.5">${t('(sigue en 768 floats)', '(still 768 floats)')}</tspan></text>
          <text x="510" y="139" font-family="Roboto Mono,monospace" font-size="12.5" font-weight="700" fill="#7f1d1d">embeddingSpace: "gemma-v2" <tspan fill="#555">${t('· ejes rotados 90°', '· axes rotated 90°')}</tspan></text>

          <rect x="496" y="160" width="386" height="102" rx="14" fill="#fff" stroke="#c5221f" stroke-width="2"/>
          <!-- Rotated 90deg arrows -->
          <line x1="564" y1="242" x2="598" y2="196" stroke="#174ea6" stroke-width="3.5" marker-end="url(#arr-blue)"/>
          <line x1="564" y1="242" x2="518" y2="208" stroke="#c5221f" stroke-width="3.5" marker-end="url(#arr-red)"/>
          <path d="M 554 229 L 566 220 L 575 230" fill="none" stroke="#1e1e1e" stroke-width="2"/>
          <text x="598" y="186" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="11.5" font-weight="700" fill="#174ea6">v1</text>
          <text x="514" y="196" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="11.5" font-weight="700" fill="#c5221f">v2</text>
          <text x="564" y="256" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="12" font-weight="700" fill="#c5221f">90°</text>

          <text x="634" y="185" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#b06000">${t('768 === 768 → 0 errores', '768 === 768 → 0 errors')}</text>
          <text x="634" y="209" font-family="Roboto Mono,monospace" font-size="13" fill="#333">(3×-4 + 4×3) ÷ 25</text>
          <text x="634" y="232" font-family="Roboto Mono,monospace" font-size="14" font-weight="700" fill="#c5221f">= (-12 + 12) ÷ 25 = 0.00</text>
          <text x="634" y="252" font-family="Google Sans,Arial,sans-serif" font-size="13" font-weight="700" fill="#7f1d1d">${t('¡Misma idea → puntaje 0.00!', 'Same idea → score 0.00!')}</text>

          <rect x="496" y="272" width="386" height="58" rx="12" fill="#c5221f"/>
          <text x="689" y="298" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="16.5" font-weight="700" fill="#fff">${t('✕ Falla en silencio (sin excepción JS)', '✕ Silent bug (no JS exception)')}</text>
          <text x="689" y="320" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="13.5" fill="#ffe7a5">${t('Comparar v1 guardado contra v2 nuevo da puro ruido.', 'Mixing saved v1 with new v2 returns noise.')}</text>
        </g>

        <!-- COL 3: The 2-step Fix -->
        <g${vis(step, 2)}>
          <text x="932" y="158" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#0d652d">FIX</text>
          <line x1="904" y1="178" x2="956" y2="178" stroke="#0d652d" stroke-width="4" marker-end="url(#arr-green)"/>

          <rect x="966" y="10" width="396" height="336" rx="20" fill="#ccf6c5" stroke="#0d652d" stroke-width="2.5"/>
          <rect x="982" y="26" width="300" height="30" rx="15" fill="#fff" stroke="#0d652d" stroke-width="2"/>
          <text x="1132" y="46" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13" font-weight="700" fill="#0d652d">${t('3. SOLUCIÓN · RE-INDEXAR', '3. FIX · CHECK & RE-INDEX')}</text>

          <rect x="982" y="68" width="364" height="68" rx="12" fill="#fff" stroke="#1e1e1e" stroke-width="2"/>
          <text x="996" y="94" font-family="Google Sans,Arial,sans-serif" font-size="15.5" font-weight="700" fill="#174ea6">${t('1) Guarda el espacio en IndexedDB', '1) Save space tag in IndexedDB')}</text>
          <text x="996" y="120" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#1e1e1e">{ text, vec, space: "gemma-v1" }</text>

          <rect x="982" y="146" width="364" height="106" rx="12" fill="#f5f8fa" stroke="#1e1e1e" stroke-width="2"/>
          <text x="996" y="170" font-family="Google Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#1e1e1e">${t('2) Antes de buscar, compara:', '2) Before searching, check:')}</text>
          <text x="996" y="196" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#174ea6">if (savedSpace !== currentSpace)</text>
          <text x="1014" y="218" font-family="Roboto Mono,monospace" font-size="13.5" font-weight="700" fill="#0d652d">await reindexAllDocs(); // → v2</text>
          <text x="996" y="240" font-family="Google Sans,Arial,sans-serif" font-size="13" fill="#444">${t('(y re-indexa también si editan una nota)', '(and re-index whenever notes change)')}</text>

          <rect x="982" y="262" width="364" height="68" rx="12" fill="#1e1e1e"/>
          <text x="1164" y="290" text-anchor="middle" font-family="Google Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#ccf6c5">${t('✓ Índice y pregunta en el mismo mapa', '✓ Index & query on the same map')}</text>
          <text x="1164" y="316" text-anchor="middle" font-family="Roboto Mono,monospace" font-size="13.5" fill="#fff">doc [A] (v2) ↔ query (v2) → cos = 0.91</text>
        </g>
      </svg>`;
    }

    return '';
  }

  return { render };
})();
