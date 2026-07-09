/**
 * CRM WINDOW COMPONENT
 * Source: Blueprint §3.3, §2 Screens 10-11 (Act 1), Screen 28 (Act 4)
 * Immersion pass: now a genuine slide-in overlay panel with backdrop,
 * matching real CRM/helpdesk software chrome, rather than an inline
 * block that just appears in document flow. Backdrop click, close
 * button, and Escape key all dismiss it consistently (standard app
 * modal conventions the learner already knows from every other tool).
 *
 * Un-gated per Blueprint §2 Screen 10 recommendation: the learner can
 * jump to "Continue to Call" at any point — skipping tabs is a real,
 * trackable, legitimate choice, not blocked. The wayfinding line
 * (Learning Science Review §2.3) nudges toward checking all three
 * tabs without forcing it.
 */

(function (HAC) {
  const { div, span, button, p } = HAC.dom;

  /**
   * @param {object} config
   *   customerName, accountLabel
   *   tabs: [{ id, label, render: () => Node }]
   *   viewedTabIds: Set of tab ids already viewed (for the dot indicator)
   *   onTabView: (tabId) => void  — called when a tab is opened
   *   onContinue: () => void — "Continue to Call" / "Return to Call"
   *   continueLabel: string
   *   insight: { afterTabId, text } | null — renders once that tab is viewed
   *   mode: 'inline' | 'overlay' — 'inline' (default) renders as the
   *     screen's main content (Screen 10, where the CRM IS the screen).
   *     'overlay' wraps it in a backdrop + slide-in panel (Screen 27/28,
   *     where it's popping up OVER an already-live call, and the
   *     backdrop is what sells "the call is still there underneath").
   * @returns {Node}
   */
  function renderCRMWindow(config) {
    const {
      customerName, accountLabel, tabs, viewedTabIds, onTabView,
      onContinue, continueLabel, insight, wayfindingText, mode = 'inline',
    } = config;

    let activeTabId = tabs[0].id;
    const bodyEl = div({ class: 'crm-window__body' });
    const tabButtons = {};

    function renderTabContent(tabId) {
      bodyEl.innerHTML = '';
      const tab = tabs.find((t) => t.id === tabId);
      bodyEl.appendChild(tab.render());

      if (insight && viewedTabIds.has(insight.afterTabId)) {
        bodyEl.appendChild(
          div({ class: 'crm-insight-tag' }, [
            span({ 'aria-hidden': 'true' }, '💡'),
            span({}, insight.text),
          ])
        );
      }
    }

    function setActiveTab(tabId) {
      activeTabId = tabId;
      viewedTabIds.add(tabId);
      onTabView(tabId);
      Object.entries(tabButtons).forEach(([id, btn]) => {
        btn.classList.toggle('crm-tab--active', id === tabId);
        btn.setAttribute('aria-selected', String(id === tabId));
      });
      renderTabContent(tabId);
      renderWayfinding();
    }

    const wayfindingEl = div({ class: 'crm-window__wayfinding' });
    function renderWayfinding() {
      wayfindingEl.innerHTML = '';
      const remaining = tabs.length - viewedTabIds.size;
      if (remaining > 0 && wayfindingText) {
        wayfindingEl.appendChild(p({}, wayfindingText(remaining)));
      } else {
        wayfindingEl.remove();
      }
    }

    const tabBar = div({ class: 'crm-tabs', role: 'tablist' }, tabs.map((tab) => {
      const btn = button({
        class: `crm-tab ${tab.id === activeTabId ? 'crm-tab--active' : ''}`,
        role: 'tab',
        'aria-selected': String(tab.id === activeTabId),
        onClick: () => setActiveTab(tab.id),
      }, [
        tab.label,
        viewedTabIds.has(tab.id) ? span({ class: 'crm-tab__viewed-dot', 'aria-hidden': 'true' }) : null,
      ]);
      tabButtons[tab.id] = btn;
      return btn;
    }));

    viewedTabIds.add(activeTabId);
    onTabView(activeTabId);
    renderTabContent(activeTabId);

    const footerButton = button({ class: 'btn btn--primary', onClick: () => {} }, continueLabel);

    const node = div({ class: `crm-window ${mode === 'inline' ? 'crm-window--inline' : ''}`.trim() }, [
      div({ class: 'crm-window__header' }, [
        div({}, [
          div({ class: 'crm-window__title' }, accountLabel),
          div({ class: 'crm-window__customer' }, customerName),
        ]),
        mode === 'overlay' ? button({ class: 'crm-window__close', 'aria-label': 'Close and return to call' }, '✕') : null,
      ]),
      tabBar,
      wayfindingEl,
      bodyEl,
      div({ class: 'crm-window__footer' }, [footerButton]),
    ]);

    renderWayfinding();

    if (mode === 'inline') {
      footerButton.addEventListener('click', onContinue);
      return node;
    }

    // ---- Overlay mode: backdrop + sliding panel ----
    // CRITICAL: append to document.body, NOT to the content-column.
    // The content-column now has backdrop-filter which creates a new
    // stacking context — any fixed-position descendant paints inside
    // that context and its z-index cannot escape it. Body-level
    // placement ensures the overlay truly sits above everything.
    const panelWrap = div({ class: 'crm-panel-wrap' }, [node]);
    const backdrop = div({ class: 'crm-backdrop' });
    const overlayRoot = div({ style: 'position:fixed;inset:0;z-index:var(--z-modal-backdrop);pointer-events:none;' });
    overlayRoot.style.pointerEvents = 'none'; // let events pass to backdrop/panel which have their own pointer-events
    overlayRoot.appendChild(backdrop);
    overlayRoot.appendChild(panelWrap);
    // backdrop and panelWrap need pointer-events for clicks
    backdrop.style.pointerEvents = 'auto';
    panelWrap.style.pointerEvents = 'auto';
    document.body.appendChild(overlayRoot);
    const closeBtn = node.querySelector('.crm-window__close');

    function closeWithAnimation(afterClose) {
      panelWrap.classList.add('crm-panel-wrap--closing');
      backdrop.style.animation = 'none';
      backdrop.style.opacity = '0';
      backdrop.style.transition = 'opacity 200ms ease-in-out';
      setTimeout(() => {
        if (overlayRoot.parentNode) overlayRoot.parentNode.removeChild(overlayRoot);
        document.removeEventListener('keydown', escHandler);
        if (afterClose) afterClose();
      }, 200);
    }

    function escHandler(e) {
      if (e.key === 'Escape') closeWithAnimation(onContinue);
    }
    document.addEventListener('keydown', escHandler);
    backdrop.addEventListener('click', () => closeWithAnimation(onContinue));
    footerButton.addEventListener('click', () => closeWithAnimation(onContinue));
    if (closeBtn) closeBtn.addEventListener('click', () => closeWithAnimation(onContinue));

    setTimeout(() => (closeBtn || footerButton).focus(), 80);

    // Return an empty sentinel so call sites using container.appendChild()
    // don't break — the real overlay is already body-mounted above.
    return div({ style: 'display:none;', 'aria-hidden': 'true' });
  }

  /**
   * @param {string} meta
   * @param {string} content
   * @param {boolean} highlighted - flags this as the one significant
   *   data point on the tab (Learning Science Review-adjacent: surfaces
   *   what matters rather than a flat undifferentiated list)
   */
  function renderCRMRow(meta, content, highlighted = false) {
    return div({ class: `crm-row ${highlighted ? 'crm-row--highlighted' : ''}`.trim() }, [
      div({ class: 'crm-row__meta' }, meta),
      div({ class: 'crm-row__content' }, content),
    ]);
  }

  HAC.CRMWindow = { renderCRMWindow, renderCRMRow };
})(window.HAC);
