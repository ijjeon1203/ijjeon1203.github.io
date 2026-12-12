(() => {
  const tree = document.getElementById("section-tree");
  const button = document.querySelector(".tree-toggle");
  const layout = tree?.closest(".tree-layout");
  if (!tree || !button || !layout) return;

  const visibilityKey = "section-tree-visible";
  const collapsedKey = "section-tree-collapsed";
  const read = (key) => {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* 저장이 막혀도 현재 화면의 조작은 유지한다. */ }
  };
  const savedCollapsed = read(collapsedKey);
  const collapsed = new Set(Array.isArray(savedCollapsed)
    ? savedCollapsed.filter((path) => typeof path === "string" && path.startsWith("/"))
    : []);
  tree.querySelectorAll("details[data-tree-path]").forEach((details) => {
    const path = details.dataset.treePath;
    if (collapsed.has(path)) details.open = false;
    const summary = details.querySelector(":scope > summary");
    summary.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;
      event.preventDefault();
      details.open = !details.open;
      if (details.open) collapsed.delete(path);
      else collapsed.add(path);
      write(collapsedKey, [...collapsed]);
    });
  });

  const isNarrow = () => getComputedStyle(layout).getPropertyValue("--tree-narrow").trim() === "1";
  const savedVisibility = read(visibilityKey);
  let wideVisible = typeof savedVisibility === "boolean" ? savedVisibility : true;
  let narrow = isNarrow();
  let visible = narrow ? false : wideVisible;
  const render = () => {
    layout.classList.toggle("tree-hidden", !visible);
    tree.setAttribute("aria-hidden", String(!visible));
    button.setAttribute("aria-expanded", String(visible));
    const label = visible ? "목록 숨기기" : "목록 보이기";
    button.setAttribute("aria-label", label);
    button.title = label;
  };
  layout.classList.add("tree-ready");
  button.hidden = false;
  render();
  button.addEventListener("click", () => {
    visible = !visible;
    if (!narrow) {
      wideVisible = visible;
      write(visibilityKey, wideVisible);
    }
    render();
  });
  tree.addEventListener("click", (event) => {
    if (narrow && event.target.closest("a")) {
      visible = false;
      render();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && narrow && visible) {
      visible = false;
      render();
      button.focus();
    }
  });
  window.addEventListener("resize", () => {
    const nextNarrow = isNarrow();
    if (nextNarrow === narrow) return;
    narrow = nextNarrow;
    visible = narrow ? false : wideVisible;
    render();
  });
})();
