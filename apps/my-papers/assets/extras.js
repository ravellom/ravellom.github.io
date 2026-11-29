/* Extras de My Papers: citas (APA aproximado), BibTeX, RIS y panel de métricas. */
const Extras = (() => {
  const stripAccents = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // "Nombre Apellido1 Apellido2" -> {family, initials}. Heurístico: con 3+ palabras y sin inicial
  // antes del último token, se toman los dos últimos como apellido (uso habitual en español).
  function splitName(full) {
    const parts = String(full || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2) return { family: parts[0] || "", initials: "" };
    let famCount = 1;
    if (parts.length >= 3) {
      const prev = parts[parts.length - 2];
      const isInitial = prev.length === 1 || /^[A-ZÁÉÍÓÚÑ]\.?$/.test(prev);
      if (!isInitial) famCount = 2;
    }
    const family = parts.slice(-famCount).join(" ");
    const initials = parts.slice(0, -famCount).map((p) => p[0].toUpperCase() + ".").join(" ");
    return { family, initials };
  }

  function pages(item) {
    if (item.first_page && item.last_page) return `${item.first_page}–${item.last_page}`;
    return item.page_range || item.first_page || "";
  }

  function apa(item) {
    const names = (item.authors || []).map(splitName).map((n) => (n.initials ? `${n.family}, ${n.initials}` : n.family));
    let authors = "";
    if (names.length === 1) authors = names[0];
    else if (names.length === 2) authors = `${names[0]} & ${names[1]}`;
    else if (names.length > 2 && names.length <= 20) authors = `${names.slice(0, -1).join(", ")}, & ${names[names.length - 1]}`;
    else if (names.length > 20) authors = `${names.slice(0, 19).join(", ")}, ... ${names[names.length - 1]}`;
    const year = item.year ? `(${item.year})` : "(s. f.)";
    let out = `${authors ? authors + " " : ""}${year}. ${String(item.title || "").replace(/[.]$/, "")}.`;
    if (item.venue) {
      out += ` ${item.venue}`;
      if (item.volume) out += `, ${item.volume}`;
      if (item.issue) out += `(${item.issue})`;
      const pg = pages(item);
      if (pg) out += `, ${pg}`;
      out += ".";
    }
    if (item.doi) out += ` https://doi.org/${item.doi}`;
    else if (item.oa_landing_page_url || item.source_url) out += ` ${item.oa_landing_page_url || item.source_url}`;
    return out;
  }

  const bibEscape = (s) => String(s || "").replace(/([{}])/g, "\\$1").replace(/&/g, "\\&").replace(/%/g, "\\%").replace(/#/g, "\\#");

  function bibKey(item, used) {
    const first = splitName((item.authors || [])[0] || "anon");
    const word = stripAccents(String(item.title || "").split(/\s+/).find((w) => w.length > 3) || "x").replace(/[^A-Za-z0-9]/g, "");
    const base = `${stripAccents(first.family).replace(/[^A-Za-z]/g, "")}${item.year || ""}${word}`.toLowerCase() || "ref";
    let key = base, n = 2;
    while (used.has(key)) key = `${base}${n++}`;
    used.add(key);
    return key;
  }

  function bibtex(items) {
    const used = new Set();
    const TYPE = { article: "article", "book-chapter": "incollection", "conference-paper": "inproceedings", "proceedings-article": "inproceedings", report: "techreport", dataset: "misc", preprint: "misc" };
    return items.map((item) => {
      const type = TYPE[item.type] || "misc";
      const venueField = type === "article" ? "journal" : type === "incollection" || type === "inproceedings" ? "booktitle" : "howpublished";
      const f = [
        ["author", (item.authors || []).map(bibEscape).join(" and ")],
        ["title", `{${bibEscape(item.title)}}`],
        [venueField, bibEscape(item.venue)],
        ["year", item.year],
        ["volume", item.volume],
        ["number", item.issue],
        ["pages", pages(item).replace("–", "--")],
        ["publisher", bibEscape(item.publisher)],
        ["doi", item.doi],
        ["url", item.oa_landing_page_url || item.source_url],
      ].filter(([, v]) => v);
      return `@${type}{${bibKey(item, used)},\n${f.map(([k, v]) => `  ${k} = {${v}}`).join(",\n")}\n}`;
    }).join("\n\n") + "\n";
  }

  function ris(items) {
    const TY = { article: "JOUR", "book-chapter": "CHAP", "conference-paper": "CPAPER", "proceedings-article": "CPAPER", report: "RPRT", dataset: "DATA", preprint: "UNPB" };
    return items.map((p) => {
      const L = [`TY  - ${TY[p.type] || "GEN"}`, ...(p.authors || []).map((a) => `AU  - ${a}`), `TI  - ${p.title || ""}`];
      [["venue", "T2"], ["year", "PY"], ["volume", "VL"], ["issue", "IS"], ["first_page", "SP"], ["last_page", "EP"], ["publisher", "PB"], ["language", "LA"], ["doi", "DO"]]
        .forEach(([k, t]) => { if (p[k]) L.push(`${t}  - ${p[k]}`); });
      const url = p.oa_landing_page_url || p.source_url;
      if (url) L.push(`UR  - ${url}`);
      L.push("ER  - ");
      return L.join("\n");
    }).join("\n\n") + "\n";
  }

  function download(name, text, mime = "text/plain") {
    const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }

  async function copy(text, button) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    if (button) { const old = button.textContent; button.textContent = "¡Copiado!"; setTimeout(() => (button.textContent = old), 1200); }
  }

  function hIndex(items) {
    const c = items.map((i) => i.citations || 0).sort((a, b) => b - a);
    let h = 0;
    while (h < c.length && c[h] >= h + 1) h++;
    return h;
  }

  function bars(rows, fmt = (v) => v) {
    const max = Math.max(1, ...rows.map((r) => r.value));
    return `<div class="bars">${rows.map((r) => `
      <div class="bar-row"><span class="bar-label" title="${r.label}">${r.label}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${(r.value / max) * 100}%"></span></span>
      <span class="bar-value">${fmt(r.value)}</span></div>`).join("")}</div>`;
  }

  function metricsHtml(items, esc) {
    if (!items.length) return '<div class="empty-state">Sin datos con los filtros actuales.</div>';
    const total = items.reduce((s, i) => s + (i.citations || 0), 0);
    const oa = items.filter((i) => i.is_open_access).length;
    const byYear = new Map(), citeYear = new Map(), byType = new Map(), byVenue = new Map();
    items.forEach((i) => {
      if (i.year) { byYear.set(i.year, (byYear.get(i.year) || 0) + 1); citeYear.set(i.year, (citeYear.get(i.year) || 0) + (i.citations || 0)); }
      if (i.type) byType.set(i.type, (byType.get(i.type) || 0) + 1);
      if (i.venue) byVenue.set(i.venue, (byVenue.get(i.venue) || 0) + 1);
    });
    const years = [...byYear.keys()].sort((a, b) => b - a);
    const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([label, value]) => ({ label: esc(String(label)), value }));
    const topCited = items.slice().sort((a, b) => (b.citations || 0) - (a.citations || 0)).slice(0, 5)
      .map((i) => ({ label: esc(`${i.year || "—"} · ${i.title}`.slice(0, 70)), value: i.citations || 0 }));
    const kpi = (l, v) => `<div class="kpi"><strong>${v}</strong><span>${l}</span></div>`;
    return `
      <div class="kpi-row">${kpi("Publicaciones", items.length)}${kpi("Citas", total)}${kpi("Índice h", hIndex(items))}${kpi("Acceso abierto", Math.round((oa / items.length) * 100) + "%")}${kpi("Citas/publicación", (total / items.length).toFixed(1))}</div>
      <div class="metrics-grid">
        <div class="metric-card"><h3>Publicaciones por año</h3>${bars(years.map((y) => ({ label: String(y), value: byYear.get(y) })))}</div>
        <div class="metric-card"><h3>Citas según año de publicación</h3>${bars(years.map((y) => ({ label: String(y), value: citeYear.get(y) })))}</div>
        <div class="metric-card"><h3>Más citadas</h3>${bars(topCited)}</div>
        <div class="metric-card"><h3>Revistas y venues principales</h3>${bars(top(byVenue, 8))}</div>
        <div class="metric-card"><h3>Tipos de publicación</h3>${bars(top(byType, 8))}</div>
      </div>
      <p class="metrics-note">Las métricas usan las citas de OpenAlex (fecha de la última descarga) y los filtros activos. Los registros manuales no tienen recuento de citas.</p>`;
  }

  return { apa, bibtex, ris, download, copy, metricsHtml };
})();
