const grid = document.querySelector("#projects-grid");
const projects = window.PORTFOLIO_PROJECTS || [];
document.querySelector("#project-count").textContent = String(projects.length).padStart(2, "0");
document.querySelector("#year").textContent = new Date().getFullYear();

function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function renderProject(project) {
  const card = document.createElement("article");
  card.className = "project-card";
  const repoTab = project.githubUrl
    ? `<a class="project-tab github-tab" href="${esc(project.githubUrl)}" target="_blank" rel="noopener noreferrer">Github Repo <span>↗</span></a>`
    : "";
  card.innerHTML = `
    <div class="project-top">
      <a class="project-thumb project-card-link" href="${esc(project.pageUrl)}" aria-label="Open ${esc(project.title)} project page"><span class="thumb-index">PROJECT / ${esc(project.number)}</span><img src="${esc(project.thumbnail)}" alt="${esc(project.title)} thumbnail"></a>
      <div class="project-summary"><div class="project-meta"><span>${esc(project.category)}</span></div><h3><a class="project-title-link" href="${esc(project.pageUrl)}">${esc(project.title)}</a></h3><p>${esc(project.description)}</p><div class="language-list">${project.languages.map(x => `<span>${esc(x)}</span>`).join("")}</div></div>
    </div>
    <nav class="project-tabs" aria-label="${esc(project.title)} project links">
      ${repoTab}
      <button class="project-tab live-tab" type="button" aria-expanded="false" data-panel="live">${esc(project.liveLabel || "Live App")}</button>
    </nav>
    <section class="project-panel live-panel"><iframe class="live-frame" title="${esc(project.title)} project preview" loading="lazy"></iframe><div class="live-note">${esc(project.liveNote || "Open the interactive project in your browser.")}</div></section>`;
  grid.appendChild(card);
  const frame = card.querySelector(".live-frame");
  const liveTab = card.querySelector(".live-tab");
  let frameLoaded = false;
  liveTab.addEventListener("click", () => {
    const panel = card.querySelector(".live-panel");
    const isActive = panel.classList.toggle("active");
    liveTab.setAttribute("aria-expanded", isActive ? "true" : "false");
    if (isActive && !frameLoaded) { frame.src = project.liveUrl; frameLoaded = true; }
  });
}

if (projects.length) projects.forEach(renderProject);
else grid.innerHTML = '<div class="empty-state">Add your first project in projects.js to get started.</div>';






