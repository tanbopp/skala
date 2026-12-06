export function initCustomSelects() {
  const selects = document.querySelectorAll('select');
  const instances = [];

  selects.forEach((select) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('aria-expanded', 'false');

    const labelSpan = document.createElement('span');
    const arrowSpan = document.createElement('span');
    arrowSpan.className = 'custom-select-arrow';
    arrowSpan.textContent = '▼';
    trigger.appendChild(labelSpan);
    trigger.appendChild(arrowSpan);

    const menu = document.createElement('div');
    menu.className = 'custom-select-menu';

    const syncUI = () => {
      const selectedOpt = select.options[select.selectedIndex];
      labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';
      menu.querySelectorAll('.custom-select-option').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.value === select.value);
      });
    };

    Array.from(select.options).forEach((opt) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'custom-select-option';
      item.dataset.value = opt.value;
      item.textContent = opt.textContent;
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (select.value !== opt.value) {
          select.value = opt.value;
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        syncUI();
        wrapper.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
      });
      menu.appendChild(item);
    });

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrapper.classList.contains('open');
      instances.forEach((inst) => {
        inst.classList.remove('open');
        inst.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        wrapper.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    select.addEventListener('change', syncUI);

    select.parentNode.insertBefore(wrapper, select);
    wrapper.appendChild(select);
    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    select.classList.add('custom-select-native');

    syncUI();
    instances.push(wrapper);
  });

  const closeAll = () => {
    instances.forEach((inst) => {
      inst.classList.remove('open');
      inst.querySelector('.custom-select-trigger')?.setAttribute('aria-expanded', 'false');
    });
  };

  document.addEventListener('click', closeAll);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });

  document.querySelectorAll('.modal-card').forEach((card) => {
    card.addEventListener('scroll', closeAll, { passive: true });
  });
}
