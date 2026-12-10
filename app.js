'use strict';

const filters = [...document.querySelectorAll('.filter')];
const cards = [...document.querySelectorAll('#projects .project-card')];
function filterProjects(category) {
  filters.forEach(filter => {
    const active = filter.dataset.filter === category;
    filter.classList.toggle('active', active);
    filter.setAttribute('aria-pressed', String(active));
  });
  cards.forEach(card => { card.hidden = category !== 'all' && card.dataset.category !== category; });
  const visible = cards.filter(card => !card.hidden).length;
  document.querySelector('#filter-status').textContent = `${visible} ${visible === 1 ? 'project' : 'projects'} shown.`;
}
filters.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter)));

const legacyProjectHashes = {
  '#supersound': '#wavelenghts',
  '#creative-tools': '#relativity-render'
};
function revealLinkedProject(hash) {
  const canonicalHash = legacyProjectHashes[hash] || hash;
  const target = document.getElementById(canonicalHash.slice(1));
  if (!cards.includes(target) || !target.hidden) return;
  filterProjects('all');
  return target;
}
document.querySelectorAll('a[href^="/dml/#"],a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => revealLinkedProject(link.hash));
});
function revealCurrentProject() {
  const replacement = legacyProjectHashes[window.location.hash];
  if (replacement) history.replaceState(null, '', replacement);
  const revealed = revealLinkedProject(window.location.hash);
  if (replacement || revealed) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener('hashchange', revealCurrentProject);
revealCurrentProject();

const projectContent = {
  logosforge: {
    category: 'CREATIVE WRITING', title: 'Logosforge', state: 'In development',
    description: 'A creative writing workspace shaped around your voice.',
    details: [
      ['The focus', 'Develop stories, characters and worlds.'],
      ['The intention', 'Your judgment guides the work.']
    ]
  },
  supervillained: {
    category: 'VIDEOGAMES', title: 'SUPERVILLAINED', state: 'In development',
    description: 'A bullied Maltese seeks dignity in a medieval dream.',
    details: [
      ['The world', 'From neighborhood life to the Fourth Crusade.'],
      ['The craft', 'Author-led storytelling, with images made partly using AI.']
    ]
  },
  production: {
    category: 'SHARING EXPERIENCES', title: 'I tell you a story', state: 'Research & development',
    description: 'Means to tell a story. Tools for graphic novels, animation and VFX. Teaching you to use AI just as an advanced Swiss Army knife: don’t lose direction.',
    details: [
      ['The work', 'Graphic novels, animation and VFX.'],
      ['The direction', 'A consistent visual language, guided by the author.']
    ]
  }
};
const dialog = document.querySelector('#project-dialog');
let lastProjectTrigger;
function closeDialog() { dialog.close(); }
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => {
  const project = projectContent[button.dataset.project];
  if (!project) return;
  lastProjectTrigger = button;
  document.querySelector('#dialog-category').textContent = project.category;
  document.querySelector('#dialog-title').textContent = project.title;
  const state = document.querySelector('#dialog-state');
  state.textContent = project.state || '';
  state.hidden = !project.state;
  document.querySelector('#dialog-description').textContent = project.description;
  const details = document.querySelector('#dialog-details');
  details.replaceChildren(...project.details.map(([title, text]) => {
    const item = document.createElement('div');
    const heading = document.createElement('h3');
    const body = document.createElement('p');
    heading.textContent = title;
    body.textContent = text;
    item.append(heading, body);
    return item;
  }));
  document.body.classList.add('dialog-open');
  dialog.showModal();
  dialog.scrollTop = 0;
}));
document.querySelector('.dialog-close').addEventListener('click', closeDialog);
document.querySelector('.dialog-back').addEventListener('click', closeDialog);
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (lastProjectTrigger) lastProjectTrigger.focus({ preventScroll: true });
});

const navigationLinks = [...document.querySelectorAll('.desktop-nav a')];
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navigationLinks.forEach(link => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
    });
  }, { rootMargin: '-15% 0px -55% 0px' });
  document.querySelectorAll('#projects, #lab, #approach').forEach(section => observer.observe(section));
}

// Pause the line drawing when it is off-screen or the browser tab is hidden.
const hypersphere = document.querySelector('.hypersphere');
if (hypersphere) {
  let artworkVisible = true;
  const syncArtwork = () => hypersphere.toggleAttribute('data-paused', !artworkVisible || document.hidden);
  document.addEventListener('visibilitychange', syncArtwork);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      artworkVisible = entry.isIntersecting;
      syncArtwork();
    }, { rootMargin: '100px' }).observe(hypersphere);
  }
  syncArtwork();
}


// Keep the uploaded video in its native muted autoplay loop.
const spiritVideo = document.querySelector('.spirit-video');
if (spiritVideo) {
  spiritVideo.muted = true;
  const playVideo = () => {
    const attempt = spiritVideo.play();
    if (attempt) attempt.catch(() => {});
  };
  spiritVideo.addEventListener('canplay', playVideo, { once: true });
  window.addEventListener('pageshow', playVideo);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) playVideo();
  });
  playVideo();
}
