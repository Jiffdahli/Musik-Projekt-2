// Settings Dropdown Toggle (an HTML angepasst: .settings-container / .settings-button)

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.settings-container').forEach(container => {
    const btn = container.querySelector('.settings-button');
    const dropdown = container.querySelector('.settings-dropdown');
    if (!btn || !dropdown) return;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      // Schließe andere offene Dropdowns
      document.querySelectorAll('.settings-dropdown.active').forEach(dd => {
        if (dd !== dropdown) dd.classList.remove('active');
      });
      dropdown.classList.toggle('active');
    });
  });

  // Dropdown schließen, wenn außerhalb geklickt wird
  document.addEventListener('click', (e) => {
    document.querySelectorAll('.settings-dropdown.active').forEach(dd => {
      if (!e.target.closest('.settings-container')) dd.classList.remove('active');
    });
  });

  // Dropdown per Escape schließen
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.settings-dropdown.active').forEach(dd => dd.classList.remove('active'));
    }
  });
});
