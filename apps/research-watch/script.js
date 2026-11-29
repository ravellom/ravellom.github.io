const DATA_URL = "data/research-watch.json";
const SOURCES_URL = "data/research-watch-sources.json";
const FEED_RAW_URL =
  "https://raw.githubusercontent.com/ravellom/ravellom.github.io/main/apps/research-watch/data/research-watch-feed.json";

const TYPE_LABELS = {
  cfp: "CFP",
  special_issue: "Special Issue",
  monographic: "Monografico",
  project_call: "Project call",
};

let sourcesCache = null;
let sourcesPromise = null;

document.addEventListener("DOMContentLoaded", () => {
  loadData();
});

async function loadData() {
  try {
    const res = await fetch(DATA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    hideLoading();
    render(data);
  } catch (err) {
    hideLoading();
    showError("No se pudieron cargar los datos. " + err.message);
  }
}

function render(data) {
  renderStats(data);
  renderCalls(getMainCalls(data.calls || []), {});
  renderJournals(data.journals || []);
  renderConferences(data.conferences || []);
  renderFundingSources(data.funding_sources || []);
  renderPreprints();
  renderFilters(data);
  renderBlogspotSnippet();
  initTabs();
}

function renderStats(data) {
  const calls = data.calls || [];
  const next = [...calls]
    .filter((call) => !!call.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))[0];

  setText("stat-calls", calls.length);
  setText("stat-next", next ? formatDate(next.deadline) : "-");
  setText("stat-journals", (data.journals || []).length);
  setText("stat-conferences", (data.conferences || []).length);
  setText("stat-funding", (data.funding_sources || []).length);

  if (data.meta?.generated_at) {
    const updated = new Date(data.meta.generated_at);
    setText(
      "stat-updated",
      "Actualizado: " +
        updated.toLocaleString("es-ES", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
    );
  }
}

function renderCalls(calls, filters) {
  const tbody = document.getElementById("calls-tbody");
  const empty = document.getElementById("calls-empty");
  const table = document.getElementById("calls-table");
  if (!tbody) return;

  let filtered = [...calls];

  if (filters.area) {
    const areaLower = filters.area.toLowerCase();
    filtered = filtered.filter((call) =>
      (call.source?.areas || []).some((area) => area.toLowerCase().includes(areaLower))
    );
  }

  if (filters.type) {
    filtered = filtered.filter((call) => call.type === filters.type);
  }

  if (filters.days) {
    const maxDays = Number.parseInt(filters.days, 10);
    filtered = filtered.filter(
      (call) => {
        const days = daysUntil(call.deadline);
        return days !== null && days >= 0 && days <= maxDays;
      }
    );
  }

  filtered.sort((a, b) => {
    if (!a.deadline && !b.deadline) return a.title.localeCompare(b.title);
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return a.deadline.localeCompare(b.deadline);
  });

  if (!filtered.length) {
    table.style.display = "none";
    empty.style.display = "block";
    tbody.innerHTML = "";
    return;
  }

  table.style.display = "";
  empty.style.display = "none";
  tbody.innerHTML = filtered
    .map(
      (call) => `
        <tr>
          <td class="col-deadline">${call.deadline ? formatDate(call.deadline) : '<span class="badge-days badge-none">-</span>'}</td>
          <td class="col-days">${daysBadge(daysUntil(call.deadline))}</td>
          <td class="col-type">${typeBadge(call.type)}</td>
          <td class="col-title call-title">
            ${call.url ? `<a href="${escHtml(call.url)}" target="_blank" rel="noopener">${escHtml(call.title)}</a>` : escHtml(call.title)}
          </td>
          <td class="col-source">${renderSourceLabel(call.source)}</td>
          <td class="col-areas">${areaTags(call.source?.areas)}</td>
        </tr>
      `
    )
    .join("");
}

function renderFilters(data) {
  const areaSelect = document.getElementById("filter-area");
  const areaSet = new Set();
  (data.calls || []).forEach((call) => {
    (call.source?.areas || []).forEach((area) => areaSet.add(area));
  });

  [...areaSet].sort().forEach((area) => {
    const option = document.createElement("option");
    option.value = area;
    option.textContent = area;
    areaSelect.appendChild(option);
  });

  const apply = () => {
    renderCalls(getMainCalls(data.calls || []), {
      area: document.getElementById("filter-area")?.value,
      type: document.getElementById("filter-type")?.value,
      days: document.getElementById("filter-days")?.value,
    });
  };

  ["filter-area", "filter-type", "filter-days"].forEach((id) => {
    document.getElementById(id)?.addEventListener("change", apply);
  });
}

function renderJournals(journals) {
  renderLevelJournals(journals);
  renderGroupedJournals(journals);
  renderScopusGroupedJournals(journals);
  renderSourceList({
    listId: "journals-list",
    items: journals,
    keyPrefix: "j",
    detailLabel: "Detalles de la revista",
    detailType: "journal",
    badgeText: (journal) =>
      [journal.impact_factor ? `IF ${journal.impact_factor}` : "", journal.quartile || ""].filter(Boolean),
    metaText: (journal) =>
      [journal.issn, journal.publisher, (journal.areas || []).slice(0, 3).join(", ")]
        .filter(Boolean)
        .join(" · "),
  });
  initJournalViewToggle();
}

const JOURNAL_GROUPS = [
  { id: "education-computer-science", label: "Educación + Computer Science", icon: "fa-code-branch" },
  { id: "education", label: "Educación", icon: "fa-graduation-cap" },
  { id: "computer-science", label: "Computer Science", icon: "fa-laptop-code" },
];

const EDUCATION_TERMS = [
  "education", "educación", "educational", "learning", "teaching", "teacher",
  "pedagogy", "pedagogía", "didáctica", "instruction", "training", "formación",
  "university", "higher education", "vocational",
];

const COMPUTER_SCIENCE_TERMS = [
  "computer", "computing", "informatics", "information technology", "digital",
  "e-learning", "learning technology", "educational technology", "online learning",
  "artificial intelligence", "machine learning", "data mining", "analytics",
  "human-computer", "virtual", "software", "robot",
];

function journalGroup(journal) {
  const searchable = [journal.name, ...(journal.areas || [])].join(" ").toLowerCase();
  const isEducation = EDUCATION_TERMS.some((term) => searchable.includes(term));
  const isComputerScience = COMPUTER_SCIENCE_TERMS.some((term) => searchable.includes(term));
  if (isEducation && isComputerScience) return "education-computer-science";
  if (isComputerScience) return "computer-science";
  return "education";
}

const JOURNAL_LEVELS = [
  { id: 1, label: "Top: WoS / JCR", icon: "fa-trophy", hint: "Revistas con factor de impacto JCR" },
  { id: 2, label: "Scopus", icon: "fa-medal", hint: "Indexadas en Scopus, sin JCR" },
  { id: 3, label: "Regionales", icon: "fa-earth-europe", hint: "Dialnet, Latindex, MIAR, SciELO, Redalyc, FECYT" },
];

function renderLevelJournals(journals) {
  const container = document.getElementById("journals-level");
  if (!container) return;

  const byLevel = new Map(JOURNAL_LEVELS.map((level) => [level.id, []]));
  const unclassified = [];
  [...journals]
    .sort((a, b) => a.name.localeCompare(b.name, "es"))
    .forEach((journal) => {
      if (byLevel.has(journal.indexing_level)) byLevel.get(journal.indexing_level).push(journal);
      else unclassified.push(journal);
    });

  const sections = JOURNAL_LEVELS.map((level) => ({ ...level, items: byLevel.get(level.id) }));
  if (unclassified.length) {
    sections.push({ id: 0, label: "Sin clasificar", icon: "fa-circle-question", hint: "", items: unclassified });
  }

  container.innerHTML = sections
    .filter((section) => section.items.length)
    .map((section) => `
      <section class="journal-group">
        <div class="journal-group-header">
          <h3><i class="fa-solid ${section.icon}"></i> ${section.label}</h3>
          <span class="journal-group-count">${section.items.length}</span>
        </div>
        ${section.hint ? `<div class="source-meta" style="padding:0 1rem .5rem">${escHtml(section.hint)}</div>` : ""}
        <ul class="journal-group-list">
          ${section.items.map(renderGroupedJournal).join("")}
        </ul>
      </section>
    `).join("");
}

function renderGroupedJournals(journals) {
  const container = document.getElementById("journals-grouped");
  if (!container) return;

  const grouped = Object.fromEntries(JOURNAL_GROUPS.map((group) => [group.id, []]));
  [...journals]
    .sort((a, b) => a.name.localeCompare(b.name, "es"))
    .forEach((journal) => grouped[journalGroup(journal)].push(journal));

  container.innerHTML = JOURNAL_GROUPS.map((group) => `
    <section class="journal-group">
      <div class="journal-group-header">
        <h3><i class="fa-solid ${group.icon}"></i> ${group.label}</h3>
        <span class="journal-group-count">${grouped[group.id].length}</span>
      </div>
      <ul class="journal-group-list">
        ${grouped[group.id].map(renderGroupedJournal).join("")}
      </ul>
    </section>
  `).join("");
}

function renderScopusGroupedJournals(journals) {
  const container = document.getElementById("journals-scopus");
  if (!container) return;

  const grouped = new Map();
  journals.forEach((journal) => {
    const categories = journal.scopus_categories?.length
      ? journal.scopus_categories
      : ["Sin categoría Scopus+"];
    categories.forEach((category) => {
      if (!grouped.has(category)) grouped.set(category, []);
      grouped.get(category).push(journal);
    });
  });

  container.innerHTML = [...grouped.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "es"))
    .map(([category, items]) => `
      <section class="journal-group">
        <div class="journal-group-header journal-scopus-header">
          <h3><i class="fa-solid fa-tag"></i> ${escHtml(category)}</h3>
          <span class="journal-group-count">${items.length}</span>
        </div>
        <ul class="journal-group-list">
          ${items.sort((a, b) => a.name.localeCompare(b.name, "es")).map(renderGroupedJournal).join("")}
        </ul>
      </section>
    `).join("");
}

function renderGroupedJournal(journal) {
  const detailHref = journal.id
    ? `source-detail.html?type=journal&id=${encodeURIComponent(journal.id)}`
    : journal.url;
  const indexing = [
    journal.quartile,
    journal.scopus_active === true ? "Scopus" : "",
    journal.indexing_level === 1 ? "WoS" : "",
    ...(journal.indexing_level === 3 ? (journal.regional_indexes || []) : []),
  ].filter(Boolean);
  const meta = [journal.publisher, (journal.areas || []).slice(0, 3).join(", ")]
    .filter(Boolean)
    .join(" · ");
  return `
    <li class="journal-group-item">
      <div class="journal-group-main">
        <a class="journal-group-name" href="${escHtml(detailHref || journal.url)}">${escHtml(journal.name)}</a>
        ${journal.url ? `<a href="${escHtml(journal.url)}" target="_blank" rel="noopener" class="src-ext-link" title="Abrir sitio web"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ""}
        <span class="journal-group-badges">
          ${indexing.map((badge) => `<span class="source-if">${escHtml(badge)}</span>`).join("")}
        </span>
      </div>
      <div class="source-meta">${escHtml(meta)}</div>
    </li>
  `;
}

function initJournalViewToggle() {
  const level = document.getElementById("journals-level");
  const grouped = document.getElementById("journals-grouped");
  const scopus = document.getElementById("journals-scopus");
  const alphabetical = document.getElementById("journals-list");
  const buttons = document.querySelectorAll("[data-journal-view]");
  if (!level || !grouped || !scopus || !alphabetical || !buttons.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const view = button.dataset.journalView;
      level.hidden = view !== "level";
      grouped.hidden = view !== "grouped";
      alphabetical.hidden = view !== "alphabetical";
      scopus.hidden = view !== "scopus";
      buttons.forEach((candidate) => {
        const isActive = candidate === button;
        candidate.classList.toggle("is-active", isActive);
        candidate.setAttribute("aria-pressed", isActive ? "true" : "false");
      });
    });
  });
}

function renderConferences(conferences) {
  renderSourceList({
    listId: "conferences-list",
    items: conferences,
    keyPrefix: "c",
    detailLabel: "Detalles del congreso",
    detailType: "conference",
    badgeText: (conference) => [conference.acronym].filter(Boolean),
    metaText: (conference) =>
      [conference.periodicity, (conference.areas || []).slice(0, 3).join(", ")]
        .filter(Boolean)
        .join(" · "),
  });
}

function renderFundingSources(fundingSources) {
  renderSourceList({
    listId: "funding-list",
    items: fundingSources,
    keyPrefix: "f",
    detailLabel: "Detalles del programa",
    detailType: "funding_source",
    badgeText: (source) => [source.acronym, source.program_type].filter(Boolean),
    metaText: (source) => (source.areas || []).slice(0, 3).join(", "),
  });
}

const PREPRINT_SERVERS = [
  { name: "arXiv", url: "https://arxiv.org/", scope: "Ciencias e ingeniería",
    links: [
      ["cs.CY (Computers and Society)", "https://arxiv.org/list/cs.CY/recent"],
      ["cs.AI", "https://arxiv.org/list/cs.AI/recent"],
      ["cs.HC (Human-Computer Interaction)", "https://arxiv.org/list/cs.HC/recent"],
      ["cs.RO (Robotics)", "https://arxiv.org/list/cs.RO/recent"],
    ] },
  { name: "SSRN", url: "https://www.ssrn.com/", scope: "Ciencias sociales y humanidades" },
  { name: "OSF Preprints", url: "https://osf.io/preprints/", scope: "Multidisciplinar",
    links: [["EdArXiv (educación)", "https://osf.io/preprints/edarxiv"]] },
  { name: "Research Square", url: "https://www.researchsquare.com/", scope: "Multidisciplinar" },
  { name: "Zenodo", url: "https://zenodo.org/", scope: "Repositorio general (datos, software, preprints)" },
  { name: "Preprints.org", url: "https://www.preprints.org/", scope: "Multidisciplinar (MDPI)" },
];

function renderPreprints() {
  const list = document.getElementById("preprints-list");
  if (!list) return;
  list.innerHTML = PREPRINT_SERVERS.map((p) => `
    <li>
      <div class="source-name">
        <a href="${escHtml(p.url)}" target="_blank" rel="noopener" class="src-name-text">${escHtml(p.name)}</a>
      </div>
      <div class="source-meta">${escHtml(p.scope)}</div>
      ${(p.links || []).length ? `<div class="area-tags" style="margin:.35rem 0">${p.links.map(([label, href]) => `<a class="area-tag" href="${escHtml(href)}" target="_blank" rel="noopener">${escHtml(label)}</a>`).join("")}</div>` : ""}
    </li>`).join("");
}

function renderSourceList(config) {
  const list = document.getElementById(config.listId);
  if (!list) return;
  if (!config.items.length) {
    list.innerHTML = '<li class="empty-state">Sin elementos.</li>';
    return;
  }

  list.innerHTML = config.items
    .map((item, index) => {
      const badges = (config.badgeText(item) || [])
        .map((badge) => `<span class="source-if">${escHtml(badge)}</span>`)
        .join("");
      const detailHref = item.id
        ? `source-detail.html?type=${config.detailType}&id=${encodeURIComponent(item.id)}`
        : "";
      return `
        <li class="src-expandable" data-id="${config.keyPrefix}-${index}">
          <div class="source-name src-toggle-row">
            <span class="src-chevron"><i class="fa-solid fa-chevron-right"></i></span>
            <span class="src-name-text">${escHtml(item.name)}</span>
            ${item.url ? `<a href="${escHtml(item.url)}" target="_blank" rel="noopener" class="src-ext-link" title="Abrir sitio web"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ""}
            ${badges}
          </div>
          <div class="source-meta">${escHtml(config.metaText(item) || "")}</div>
          <div class="src-detail" id="src-detail-${config.keyPrefix}-${index}" style="display:none">
            ${item.notes ? `<p class="src-notes">${escHtml(item.notes)}</p>` : ""}
            ${detailHref ? `<div style="padding:.25rem 0 .5rem"><a href="${detailHref}" class="btn btn-xs btn-outline src-detail-btn"><i class="fa-solid fa-circle-info"></i> ${config.detailLabel} -&gt;</a></div>` : ""}
            ${(item.areas || []).length > 3 ? `<div class="area-tags" style="margin:.35rem 0">${item.areas.map((area) => `<span class="area-tag">${escHtml(area)}</span>`).join("")}</div>` : ""}
            <div class="src-articles-wrap" id="src-articles-${config.keyPrefix}-${index}">
              <p class="src-articles-loading"><i class="fa-solid fa-circle-notch fa-spin"></i> Cargando feed...</p>
            </div>
          </div>
        </li>
      `;
    })
    .join("");

  wireExpandable(config.listId);
}

function initTabs() {
  const tabs = document.querySelectorAll(".rw-tab");
  const panels = document.querySelectorAll(".rw-tab-panel");
  if (!tabs.length || !panels.length) return;

  const activate = (targetId) => {
    tabs.forEach((tab) => {
      const isActive = tab.dataset.tabTarget === targetId;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    panels.forEach((panel) => {
      const isActive = panel.id === targetId;
      panel.classList.toggle("is-active", isActive);
      panel.hidden = !isActive;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activate(tab.dataset.tabTarget));
  });
}

function wireExpandable(listId) {
  const list = document.getElementById(listId);
  if (!list) return;
  list.querySelectorAll(".src-toggle-row").forEach((row) => {
    row.addEventListener("click", (event) => {
      if (event.target.closest(".src-ext-link")) return;
      const item = row.closest(".src-expandable");
      const detail = item.querySelector(".src-detail");
      const chevron = item.querySelector(".src-chevron i");
      const isOpen = detail.style.display !== "none";
      detail.style.display = isOpen ? "none" : "";
      chevron.className = isOpen ? "fa-solid fa-chevron-right" : "fa-solid fa-chevron-down";
      item.classList.toggle("src-open", !isOpen);
      if (!isOpen) ensureSourcesLoaded();
    });
  });
}

function renderBlogspotSnippet() {
  const pre = document.getElementById("blogspot-snippet");
  if (!pre) return;

  const snippet = `<div id="rw-feed"></div>
<script>
(function () {
  var url = '${FEED_RAW_URL}';
  fetch(url)
    .then(function (r) { return r.json(); })
    .then(function (feed) {
      var html = '<h3>' + feed.title + '</h3><ul>';
      (feed.items || []).forEach(function (item) {
        html += '<li><strong>' + item.title + '</strong><br>' + item.summary + '</li>';
      });
      html += '</ul>';
      document.getElementById('rw-feed').innerHTML = html;
    })
    .catch(function () {
      document.getElementById('rw-feed').textContent = 'No se pudieron cargar los datos.';
    });
})();
<\/script>`;

  pre.textContent = snippet;
  document.getElementById("copy-snippet")?.addEventListener("click", () => {
    navigator.clipboard.writeText(snippet).then(() => {
      const button = document.getElementById("copy-snippet");
      button.innerHTML = '<i class="fa-solid fa-check"></i> Copiado';
      setTimeout(() => {
        button.innerHTML = '<i class="fa-regular fa-copy"></i> Copiar';
      }, 1500);
    });
  });
}

function ensureSourcesLoaded() {
  if (sourcesCache !== null) {
    if (sourcesCache) enrichOpenPanels(sourcesCache);
    return;
  }
  if (sourcesPromise) return;

  sourcesPromise = fetch(SOURCES_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      sourcesCache = data;
      enrichOpenPanels(data);
    })
    .catch(() => {
      sourcesCache = false;
    });
}

function enrichOpenPanels(data) {
  enrichList("journals-list", "j", data.journals || []);
  enrichList("conferences-list", "c", data.conferences || []);
  enrichList("funding-list", "f", data.funding_sources || []);
}

function enrichList(listId, prefix, items) {
  document.querySelectorAll(`#${listId} .src-expandable`).forEach((element, index) => {
    const wrap = document.getElementById(`src-articles-${prefix}-${index}`);
    if (!wrap || !wrap.querySelector(".src-articles-loading")) return;
    wrap.innerHTML = renderArticleList(items[index]?.recent_entries || []);
  });
}

function renderArticleList(entries) {
  if (!entries.length) return '<p class="src-no-entries">Sin articulos recientes en el feed.</p>';
  return `
    <ul class="src-articles">
      ${entries
        .map(
          (entry) => `
            <li>
              ${entry.url ? `<a href="${escHtml(entry.url)}" target="_blank" rel="noopener">${escHtml(entry.title)}</a>` : escHtml(entry.title)}
              ${entry.published ? `<span class="src-article-date">${escHtml(entry.published)}</span>` : ""}
              ${entry.summary ? `<p class="src-article-summary">${escHtml(entry.summary)}</p>` : ""}
            </li>
          `
        )
        .join("")}
    </ul>
  `;
}

function renderSourceLabel(source) {
  if (!source) return '<span class="text-muted">-</span>';
  const kind =
    source.type === "journal"
      ? "Revista"
      : source.type === "conference"
      ? "Congreso"
      : source.type === "external"
      ? "Agregador"
      : "Programa";
  return `<span title="${escHtml(source.name)}">${escHtml(source.name)} <span class="text-muted">(${kind})</span></span>`;
}

function getMainCalls(calls) {
  return (calls || []).filter(
    (call) => call.source && ["journal", "conference", "external"].includes(call.source.type)
  );
}

function daysBadge(days) {
  if (days === null || days === undefined) return '<span class="badge-days badge-none">-</span>';
  if (days < 0) return `<span class="badge-days badge-urgent">vencido</span>`;
  if (days <= 10) return `<span class="badge-days badge-urgent">${days}d</span>`;
  if (days <= 30) return `<span class="badge-days badge-warning">${days}d</span>`;
  return `<span class="badge-days badge-ok">${days}d</span>`;
}

function daysUntil(iso) {
  if (!iso) return null;
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return null;
  const deadline = Date.UTC(year, month - 1, day);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((deadline - today) / 86400000);
}

function typeBadge(type) {
  const label = TYPE_LABELS[type] || type;
  return `<span class="type-badge type-${type}">${escHtml(label)}</span>`;
}

function areaTags(areas) {
  if (!areas?.length) return "";
  return `<div class="area-tags">${areas
    .slice(0, 3)
    .map((area) => `<span class="area-tag">${escHtml(area)}</span>`)
    .join("")}</div>`;
}

function formatDate(iso) {
  if (!iso) return "-";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

function escHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) element.textContent = value;
}

function hideLoading() {
  document.getElementById("loading-overlay")?.classList.add("hidden");
}

function showError(message) {
  const banner = document.getElementById("error-banner");
  const error = document.getElementById("error-msg");
  if (banner) banner.style.display = "flex";
  if (error) error.textContent = message;
}
