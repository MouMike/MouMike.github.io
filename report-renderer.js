(() => {
  const input = document.querySelector("#report-markdown");
  const output = document.querySelector("#report-content");
  if (!input || !output) return;
  const escapeHtml = text => text.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

  function inlineMarkdown(text) {
    const parts = [];
    const hold = html => { const key = `§PART${parts.length}§`; parts.push(html); return key; };
    text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt, file) => { const imageName = file.split(/[\\/]/).pop(); const caption = alt || imageName; return hold(`<figure class="report-figure"><img src="source/${escapeHtml(imageName)}" alt="${escapeHtml(caption)}"><figcaption>${escapeHtml(caption)}</figcaption></figure>`); });
    text = text.replace(/`([^`]+)`/g, (_m, code) => hold(`<code>${escapeHtml(code)}</code>`));
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[^\s)]*)\)/g, (_m, title, url) => hold(`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a>`));
    text = escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/_([^_]+)_/g, "<em>$1</em>");
    return text.replace(/§PART(\d+)§/g, (_m, index) => parts[Number(index)]);
  }

  function render(markdown) {
    const lines = markdown.replace(/\r/g, "").split("\n");
    const html = [];
    let paragraph = [], listOpen = false, tableRows = [];
    const flushParagraph = () => { if (paragraph.length) { html.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`); paragraph = []; } };
    const closeList = () => { if (listOpen) { html.push("</ul>"); listOpen = false; } };
    const flushTable = () => {
      if (!tableRows.length) return;
      const rows = tableRows.filter(row => !/^\|?\s*:?-{2,}/.test(row));
      if (rows.length) {
        html.push("<div class=\"report-table-wrap\"><table>");
        rows.forEach((row, index) => {
          const cells = row.replace(/^\|/, "").replace(/\|$/, "").split("|").map(cell => cell.trim());
          html.push(`<tr>${cells.map(cell => index === 0 ? `<th>${inlineMarkdown(cell)}</th>` : `<td>${inlineMarkdown(cell)}</td>`).join("")}</tr>`);
        });
        html.push("</table></div>");
      }
      tableRows = [];
    };
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) { flushParagraph(); closeList(); flushTable(); continue; }
      const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (heading) { flushParagraph(); closeList(); flushTable(); const level = Math.min(heading[1].length + 1, 6); html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`); continue; }
      const image = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (image) { flushParagraph(); closeList(); flushTable(); html.push(inlineMarkdown(trimmed)); continue; }
      if (trimmed.startsWith("|")) { flushParagraph(); closeList(); tableRows.push(trimmed); continue; }
      const item = trimmed.match(/^-\s+(.+)$/);
      if (item) { flushParagraph(); flushTable(); if (!listOpen) { html.push("<ul>"); listOpen = true; } html.push(`<li>${inlineMarkdown(item[1])}</li>`); continue; }
      closeList(); flushTable(); paragraph.push(trimmed);
    }
    flushParagraph(); closeList(); flushTable();
    return html.join("\n");
  }
  output.innerHTML = render(input.value);
})();

