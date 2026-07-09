/**
 * DOM — small declarative helper for building screen markup.
 * No framework (per Blueprint tech-stack constraint: vanilla JS only).
 * This is intentionally minimal — a hyperscript-style `el()` function,
 * not a virtual-DOM diffing system, since screens are replaced wholesale
 * on navigation (Router.render in router.js), not incrementally patched.
 *
 * NOTE ON MODULE PATTERN: this project runs from a plain `file://` open
 * (double-click index.html) and gets packaged via SCORM Wrap, both of
 * which are incompatible with ES module `import`/`export` (CORS blocks
 * the module graph under file://). Every file in src/js/ instead attaches
 * to the shared `window.HAC` namespace and is loaded via ordered <script>
 * tags in index.html. Load order matters — see index.html comments.
 */

window.HAC = window.HAC || {};

(function (HAC) {
  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);

    Object.entries(props || {}).forEach(([key, value]) => {
      if (value === null || value === undefined || value === false) return;
      if (key.startsWith('on') && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === 'class') {
        node.className = value;
      } else if (key === 'html') {
        node.innerHTML = value;
      } else if (key in node && key !== 'list') {
        try {
          node[key] = value;
        } catch {
          node.setAttribute(key, value);
        }
      } else {
        node.setAttribute(key, value);
      }
    });

    const kids = Array.isArray(children) ? children : [children];
    kids.forEach((child) => {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });

    return node;
  }

  HAC.dom = {
    el,
    div: (props, children) => el('div', props, children),
    span: (props, children) => el('span', props, children),
    button: (props, children) => el('button', props, children),
    p: (props, children) => el('p', props, children),
    h2: (props, children) => el('h2', props, children),
    section: (props, children) => el('section', props, children),
    textarea: (props, children) => el('textarea', props, children),
    input: (props, children) => el('input', props, children),
    img: (props, children) => el('img', props, children),
    table: (props, children) => el('table', props, children),
    thead: (props, children) => el('thead', props, children),
    tbody: (props, children) => el('tbody', props, children),
    tr: (props, children) => el('tr', props, children),
    th: (props, children) => el('th', props, children),
    td: (props, children) => el('td', props, children),
  };
})(window.HAC);
