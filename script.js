// This destination is already configured by GTM-5LNLWG59. GTM owns page views.
const ga4MeasurementId = 'G-2V481KTH2L';

function trackInteraction(eventName, control, parameters = {}) {
  if (typeof window.gtag !== 'function') return;

  window.gtag('event', eventName, {
    send_to: ga4MeasurementId,
    button_id: control.dataset.analyticsId,
    button_text: control.dataset.analyticsLabel,
    section: control.dataset.analyticsSection,
    ...parameters
  });
}

function trackLinkClick(event) {
  if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
  if (event.type === 'click' && event.button !== 0) return;

  const link = event.target.closest('a[data-analytics-event]');
  if (!link) return;

  const parameters = {};
  const href = link.getAttribute('href');
  if (href.startsWith('#')) parameters.target_section = href.slice(1);
  if (link.dataset.analyticsMethod) parameters.method = link.dataset.analyticsMethod;
  if (link.dataset.analyticsEvent === 'resume_open') {
    parameters.file_name = 'DaniilGrachev_CV.pdf';
  }

  // Keep normal navigation and new-tab behavior; Google's tag handles transport.
  trackInteraction(link.dataset.analyticsEvent, link, parameters);
}

document.addEventListener('click', trackLinkClick);
document.addEventListener('auxclick', trackLinkClick);

document.querySelectorAll('details').forEach(details => {
  const summary = details.querySelector('summary[data-analytics-event]');
  if (!summary) return;

  // Native toggle also covers Enter/Space activation and reports the actual state.
  details.addEventListener('toggle', () => {
    trackInteraction(summary.dataset.analyticsEvent, summary, {
      content_id: summary.dataset.analyticsContent,
      action: details.open ? 'open' : 'close'
    });
  });
});

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  navLinks.classList.remove('is-open');
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  navLinks.classList.toggle('is-open', !isOpen);
  trackInteraction('menu_toggle', menuToggle, { action: isOpen ? 'close' : 'open' });
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuToggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.navigation')) closeMenu();
});
window.matchMedia('(max-width: 700px)').addEventListener('change', closeMenu);

const processTabs = [...document.querySelectorAll('[role="tab"]')];
function selectProcessTab(tab, moveFocus = false) {
  const hasChanged = tab.getAttribute('aria-selected') !== 'true';
  processTabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    item.querySelector('.tab-indicator').textContent = selected ? '−' : '+';
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (moveFocus) tab.focus();
  if (hasChanged) {
    trackInteraction('process_tab_select', tab, {
      content_id: tab.getAttribute('aria-controls').replace('panel-', '')
    });
  }
}
processTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectProcessTab(tab));
  tab.addEventListener('keydown', event => {
    let nextIndex;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (index + 1) % processTabs.length;
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (index - 1 + processTabs.length) % processTabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = processTabs.length - 1;
    if (nextIndex !== undefined) {
      event.preventDefault();
      selectProcessTab(processTabs[nextIndex], true);
    }
  });
});
document.getElementById('year').textContent = new Date().getFullYear();
