const $ = selector => document.querySelector(selector);
const storageKey = 'values-explorer.v1';
const groups = { very: 'Very important', important: 'Important', less: 'Not important' };
const labels = { all: 'All values', unsorted: 'Unsorted', ...groups };
let filter = 'all';
let choices = {};
let custom = [];
let editing = null;

const shared = location.hash.startsWith('#share');
window.addEventListener('hashchange', () => {
  if (shared || location.hash.startsWith('#share')) location.reload();
});

function save() {
  if (shared) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify({ choices, custom }));
    $('#warning').hidden = true;
  } catch {
    $('#warning').hidden = false;
  }
}

document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
for (const [key, label] of Object.entries(labels)) {
  if (shared && key === 'unsorted') continue;
  const button = document.createElement('button');
  button.dataset.group = key;
  button.innerHTML = (groups[key] ? icon(key) : '') + label + ' <small></small>';
  button.onclick = () => {
    filter = key;
    update(true);
  };
  $('#filters').append(button);
  if (groups[key]) {
    $('#legend').insertAdjacentHTML('beforeend',
      `<div class="row" data-group="${key}">${icon(key)}${label} to me</div>`);
  }
}

function makeCard(value) {
  const {id, name, description} = value;
  const card = document.createElement('article');
  const [tone, tint] = palettes[(id - 1) % palettes.length];
  const art = illustrations[id - 1] || 'shine';
  card.innerHTML = `
    <div class="row">
      <span class="symbol" style="--tone:${tone};--tint:${tint}">${icon(art)}</span>
      ${id <= values.length ? '<span class="number">' + String(id).padStart(2,'0') + '</span>'
        : shared ? '' : '<button aria-label="Edit value">' + icon('edit') + '</button>'}
    </div>
    <h2 id="value-${id}"></h2><p></p>`;
  card.querySelector('h2').textContent = name;
  card.querySelector('p').textContent = id > values.length ? description :
    description[0].toUpperCase() + description.slice(1) + '.';

  if (!shared && id > values.length) card.querySelector('button').onclick = () => openEditor(value);
  card.insertAdjacentHTML('beforeend', `<div class="choices" role="group" aria-labelledby="value-${id}"></div>`);
  for (const [key, label] of Object.entries(groups)) {
    const button = document.createElement('button');
    button.dataset.group = key;
    button.setAttribute('aria-label', label);
    button.innerHTML = icon(key);
    card.querySelector('.choices').append(button);
    if (shared) {
      button.disabled = true;
      continue;
    }
    button.onclick = () => {
      if (choices[id] === key) delete choices[id];
      else choices[id] = key;
      save();
      const next = card.nextElementSibling || card.previousElementSibling;
      update();
      $('#status').textContent = name + ', ' + labels[choices[id] || 'unsorted'] + '. ' + $('#count').textContent;
      if (card.hidden) {
        const sibling = next && !next.hidden ? next.querySelector('[data-group="' + key + '"]') : null;
        (sibling || $('#filters [aria-pressed=true]')).focus({preventScroll:true});
      }
    };
  }
  return card;
}

let deck;
function buildDeck() {
  deck = [...custom, ...values]
    .filter(value => !shared || choices[value.id])
    .map(value => ({ value, card: makeCard(value) }));
  $('#cards').replaceChildren(...deck.map(item => item.card));
  update();
}

function update(rewind = false) {
  const query = $('#search').value.trim().toLowerCase();
  const counts = { all: deck.length, unsorted: 0, very: 0, important: 0, less: 0 };
  let shown = 0;
  for (const {value, card} of deck) {
    const group = choices[value.id] || 'unsorted';
    counts[group]++;
    card.hidden = (filter !== 'all' && filter !== group) ||
      ![value.name, value.description].some(s => s.toLowerCase().includes(query));
    if (!card.hidden) shown++;
    for (const option of card.querySelectorAll('[data-group]')) {
      option.setAttribute('aria-pressed', option.dataset.group === group);
    }
  }
  for (const button of $('#filters').children) {
    button.setAttribute('aria-pressed', button.dataset.group === filter);
    button.querySelector('small').textContent = counts[button.dataset.group];
  }
  const sorted = deck.length - counts.unsorted;
  $('progress').max = deck.length;
  $('progress').value = sorted;
  $('#count').textContent = sorted + ' of ' + deck.length + ' sorted';
  $('#reset').hidden = shared || !sorted;
  $('#empty').hidden = shown > 0;
  $('#empty h2').textContent = query ? 'No values match your search' :
    filter === 'unsorted' ? 'All values sorted' : 'No values in this group yet';
  if (rewind && $('.hero').getBoundingClientRect().bottom < 0) {
    $('.toolbar').scrollIntoView();
  }
}

function showAll() {
  filter = 'all';
  $('#search').value = '';
  update(true);
}

$('#search').oninput = () => update(true);
$('#showAll').onclick = showAll;
$('#help').onclick = () => $('#guide').showModal();
document.querySelectorAll('.close, .done').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});

function confirmChange(title, message, action, onConfirm) {
  const dialog = $('#confirm');
  $('#question').textContent = title;
  $('#confirm p').textContent = message;
  $('#confirm .primary').textContent = action;
  dialog.returnValue = '';
  dialog.onclose = () => {
    if (dialog.returnValue === 'ok') onConfirm();
  };
  dialog.showModal();
}

$('#reset').onclick = () => confirmChange('Reset sorting?',
  'All cards will return to Unsorted. Your custom values will stay in the deck.', 'Reset', () => {
    choices = {};
    save();
    showAll();
  });

const form = $('#editor form');
function openEditor(value) {
  editing = value;
  $('#editorTitle').textContent = value ? 'Edit value' : 'Add a value';
  $('#editor .primary').textContent = value ? 'Save changes' : 'Add value';
  $('#remove').hidden = !value;
  form.elements.title.value = value?.name || '';
  form.elements.description.value = value?.description || '';
  $('#editor').showModal();
}

$('#add').onclick = () => openEditor(null);
form.onsubmit = event => {
  event.preventDefault();
  const name = form.elements.title.value.trim();
  const description = form.elements.description.value.trim();
  if (editing) Object.assign(editing, { name, description });
  else custom.unshift({ id: Date.now(), name, description });
  $('#editor').close();
  save();
  buildDeck();
  showAll();
};
$('#remove').onclick = () => confirmChange('Delete value?',
  'This will permanently remove “' + editing.name + '” from your deck.', 'Delete', () => {
    delete choices[editing.id];
    custom = custom.filter(v => v.id !== editing.id);
    $('#editor').close();
    save();
    buildDeck();
  });

if (shared) {
  showSnapshot();
} else {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) ({ choices, custom } = saved);
  } catch {
    $('#warning').hidden = false;
  }
  buildDeck();
  setupSharing();
}
