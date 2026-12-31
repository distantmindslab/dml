// The native disclosures remain usable if scripts are disabled.
const course = document.querySelector('.stages');
const stages = Array.from(course.querySelectorAll('details'));
const tabs = document.createElement('div');
tabs.className = 'stage-tabs';
tabs.setAttribute('role', 'tablist');
tabs.setAttribute('aria-label', 'Accelerators');
const panels = stages.map(stage => stage.querySelector('.stage-copy'));

function selectStage(index) {
  panels.forEach((panel, i) => {
    const current = i === index;
    tabs.children[i].setAttribute('aria-selected', String(current));
    tabs.children[i].tabIndex = current ? 0 : -1;
    panel.hidden = !current;
  });
}

stages.forEach((stage, index) => {
  const button = document.createElement('button');
  const panel = panels[index];
  button.type = 'button';
  button.id = 'accelerator-' + index;
  button.textContent = stage.querySelector('summary').textContent;
  panel.id = 'tunnels-' + index;
  panel.tabIndex = 0;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', button.id);
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', panel.id);
  const color = stage.style.getPropertyValue('--stage-color');
  [button, panel].forEach(el => el.style.setProperty('--stage-color', color));
  button.addEventListener('click', () => selectStage(index));
  button.addEventListener('keydown', event => {
    const last = stages.length - 1;
    const moves = { ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const next = moves[event.key];
    selectStage(next);
    tabs.children[next].focus();
  });
  tabs.append(button);
});
selectStage(0);
course.replaceChildren(tabs, ...panels);
