const $ = id => document.getElementById(id);
const load = f => fetch(f).then(r => r.ok ? r.json() : []).catch(() => []);
let done = [];
try { done = JSON.parse(localStorage.getItem('done')) || []; } catch {}

load('plan.json').then(plan => {
  const draw = () => {
    const next = plan.find(s => !done.includes(s.name));
    $('next').innerHTML = next
      ? `<h2>Next: ${next.name}</h2><ul>${next.meanwhile.map(t => `<li>${t}</li>`).join('')}</ul>`
      : '<h2>Everything on this list is cleared</h2>';
    $('steps').innerHTML = plan.map(s =>
      `<label><input type="checkbox" value="${s.name}" ${done.includes(s.name) ? 'checked' : ''}> ${s.name}</label>`).join('');
  };
  $('steps').onchange = e => {
    done = e.target.checked ? [...done, e.target.value] : done.filter(n => n !== e.target.value);
    try { localStorage.setItem('done', JSON.stringify(done)); } catch {}
    draw();
  };
  draw();
});

load('units.json').then(units => {
  const draw = () => {
    const q = $('search').value.toLowerCase();
    $('list').innerHTML = units.map((u, i) => u.title.toLowerCase().includes(q)
      ? `<li><a href="#units" data-i="${i}">${u.title}</a></li>` : '').join('')
      || '<li>No units found. Check units.json.</li>';
  };
  $('search').oninput = draw;
  $('list').onclick = e => {
    const u = units[e.target.dataset.i];
    if (!u) return;
    $('page').innerHTML = `<h2>${u.title}</h2>${u.html}<p>Adapted from <a href="${u.url}">The Battle Cats Wiki</a>,
      <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. Layout changed; images removed.</p>`;
    $('page').scrollIntoView();
  };
  draw();
});
