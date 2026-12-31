/* ============================================================================
 * projects.js - renderizado de las tarjetas/paneles de proyectos
 * ==========================================================================*/
import { createArrowLink, mediaFromEntry, mountImage } from "./utils.js";
import { siteLabel } from "./site.js";

function youtubeThumb(url) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  return m ? `https://img.youtube.com/vi/${m[1]}/hqdefault.jpg` : null;
}

function makeProjectVisual(work, thumb) {
  const visual = document.createElement("div");
  visual.className = "project-visual";
  if (thumb) {
    visual.classList.add("project-visual--image", "media-frame");
    /* La imagen (con su <picture> AVIF/WebP) se construye solo cuando el
       panel entra en el viewport; el esqueleto ocupa su hueco mientras
       tanto y `thumbAspect` evita el salto de layout. */
    const media = mediaFromEntry({
      file: thumb,
      width: work.width,
      fileFallback: work.thumbnailFallback,
      alt: work.thumbnailAlt || work.title || ""
    });
    mountImage(visual, media, {
      sizes: "(min-width: 701px) 788px, 92vw",
      className: "project-image",
      aspect: work.thumbAspect || null
    });
    return visual;
  }

  const empty = document.createElement("div");
  empty.className = "project-fallback";
  if (work.icon) {
    const glyph = document.createElement("img");
    glyph.src = work.icon;
    glyph.alt = "";
    empty.appendChild(glyph);
  }
  visual.appendChild(empty);
  return visual;
}

function buildWorks(list) {
  const rail = document.getElementById("projects-rail");
  const stage = document.getElementById("projects-stage");
  if (!rail || !stage || !list.length) return;

  const tabs = [];
  const panels = [];
  const selectWork = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    const activeTab = tabs[index];
    activeTab.scrollIntoView?.({
      block: "nearest",
      inline: "center",
      behavior: focus ? "smooth" : "auto"
    });
    if (focus) activeTab.focus();
  };

  list.forEach((work, index) => {
    const { title = "", description = "", url = "#" } = work;
    const thumb = work.thumbnail || youtubeThumb(url) || "";
    const tabId = `project-tab-${index}`;
    const panelId = `project-panel-${index}`;

    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = tabId;
    tab.className = "project-rail-item";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panelId);
    tab.setAttribute("aria-selected", "false");
    tab.tabIndex = -1;
    const indexLabel = document.createElement("span");
    indexLabel.className = "project-rail-index";
    indexLabel.textContent = String(index + 1).padStart(2, "0");
    const tabCopy = document.createElement("span");
    tabCopy.className = "project-rail-copy";
    const tabTitle = document.createElement("span");
    tabTitle.className = "project-rail-title";
    tabTitle.textContent = title;
    tabCopy.appendChild(tabTitle);
    tab.append(indexLabel, tabCopy);
    tab.addEventListener("click", () => selectWork(index));
    rail.appendChild(tab);
    tabs.push(tab);

    const panel = document.createElement("article");
    panel.id = panelId;
    panel.className = "project-panel";
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabId);
    panel.hidden = true;
    panel.appendChild(makeProjectVisual(work, thumb));

    const details = document.createElement("div");
    details.className = "project-details";
    const summary = document.createElement("div");
    summary.className = "project-summary";
    const heading = document.createElement("h3");
    heading.className = "project-title";
    heading.textContent = title;
    summary.appendChild(heading);
    if (description) {
      const text = document.createElement("p");
      text.className = "project-description";
      text.textContent = description;
      summary.appendChild(text);
    }
    summary.appendChild(
      createArrowLink({
        className: "project-link",
        href: url,
        label: work.linkLabel || siteLabel("actions.viewProject", "View project")
      })
    );
    details.appendChild(summary);

    const spec = document.createElement("dl");
    spec.className = "project-spec";
    const addSpec = (label, value) => {
      if (!value) return;
      const row = document.createElement("div");
      row.className = "project-spec-row";
      const term = document.createElement("dt");
      term.textContent = label;
      const detail = document.createElement("dd");
      detail.textContent = value;
      row.append(term, detail);
      spec.appendChild(row);
    };
    addSpec("Type", work.kind || "Project");
    addSpec("Status", work.status);
    if (Array.isArray(work.tags) && work.tags.length) addSpec("Made with", work.tags.join(", "));
    if (spec.children.length) details.appendChild(spec);

    panel.appendChild(details);
    stage.appendChild(panel);
    panels.push(panel);
  });

  rail.addEventListener("keydown", (event) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let next;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (current + 1) % tabs.length;
    else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
      next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectWork(next, true);
  });

  selectWork(0);
}

let worksLoaded = false;
export function loadWorks() {
  if (worksLoaded) return;
  worksLoaded = true;
  buildWorks(window.WORKS || []);
}
