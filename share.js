// Version 1 uses the original 83 card IDs. Each URL character holds three two-bit ratings.
const ratings = [null, 'very', 'important', 'less'];
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function encodeSnapshot(items) {
  const codes = new Array(84).fill(0);
  const extras = [];
  for (const {value, group} of items) {
    if (value.id <= values.length) codes[value.id - 1] = ratings.indexOf(group);
    else extras.push([group, value.name, value.description]);
  }
  let hash = '#share=1.';
  for (let i = 0; i < codes.length; i += 3) {
    hash += alphabet[codes[i] * 16 + codes[i + 1] * 4 + codes[i + 2]];
  }
  if (extras.length) hash += '.' + encodeURIComponent(JSON.stringify(extras));
  return location.origin + location.pathname + hash;
}

function decodeSnapshot(hash) {
  const match = /^#share=1\.([A-Za-z0-9_-]{28})(?:\.(.+))?$/.exec(hash);
  if (!match) throw new Error('Invalid link');
  const items = [];
  for (const value of values) {
    const index = value.id - 1;
    const code = alphabet.indexOf(match[1][Math.floor(index / 3)]);
    const group = ratings[(code >> (4 - 2 * (index % 3))) & 3];
    if (group) items.push({ value, group });
  }
  if (match[2]) {
    const extras = JSON.parse(decodeURIComponent(match[2]));
    if (!Array.isArray(extras)) throw new Error('Invalid custom values');
    for (const [index, entry] of extras.entries()) {
      if (!Array.isArray(entry) || entry.length !== 3) throw new Error('Invalid value');
      const [group, name, description] = entry;
      if (!Object.hasOwn(groups, group) || typeof group !== 'string' ||
          typeof name !== 'string' || !name.trim() || name.length > 42 ||
          typeof description !== 'string' || description.length > 180) throw new Error('Invalid value');
      items.push({ value: { id: values.length + index + 1, name, description }, group });
    }
  }
  if (!items.length) throw new Error('Empty link');
  return items;
}

function showSnapshot() {
  document.title = 'Shared values · Values Explorer';
  for (const el of document.querySelectorAll('header button, .progress, .toolbar')) el.hidden = true;
  $('#explore').hidden = false;
  let items;
  try {
    items = decodeSnapshot(location.hash);
  } catch {
    $('h1').textContent = 'This link is invalid';
    $('.hero p').textContent = 'Ask the sender for a new link. Your own values are unchanged.';
    return;
  }
  $('h1').textContent = 'Shared values';
  $('.hero p').textContent = 'You’re viewing a read-only snapshot. Your own values are unchanged.';
  $('#cards').classList.add('snapshot');
  for (const [key, label] of Object.entries(groups)) {
    const cards = items.filter(item => item.group === key);
    if (!cards.length) continue;
    const heading = document.createElement('h2');
    heading.className = 'row';
    heading.dataset.group = key;
    heading.innerHTML = icon(key) + label + ' <small>' + cards.length + '</small>';
    $('#cards').append(heading, ...cards.map(item => makeCard(item.value)));
  }
}

function setupSharing() {
  const dialog = $('#sharing');
  const preview = $('#preview');
  const link = $('#link');
  const feedback = $('#feedback');
  const native = $('#native');
  const copy = $('#copy');

  function refresh() {
    const included = new Set([...dialog.querySelectorAll('input:checked')].map(input => input.value));
    const items = [];
    preview.replaceChildren();
    for (const [group, label] of Object.entries(groups)) {
      if (!included.has(group)) continue;
      const selected = values.filter(value => choices[value.id] === group);
      const extras = included.has('custom') ? custom.filter(value => choices[value.id] === group) : [];
      if (!selected.length && !extras.length) continue;
      const heading = document.createElement('strong');
      heading.textContent = label;
      preview.append(heading);
      if (selected.length) preview.append(selected.map(value => value.name).join(', '));
      for (const value of extras) {
        const line = document.createElement('div');
        line.textContent = value.name + (value.description ? ' — ' + value.description : '');
        preview.append(line);
      }
      for (const value of [...selected, ...extras]) items.push({value, group});
    }
    if (!items.length) {
      preview.textContent = Object.keys(choices).length
        ? 'Choose a group with sorted values. For custom values, include their group too.'
        : 'Sort a value first, then come back to share it.';
    }
    preview.scrollTop = 0;
    $('#previewTitle').textContent = 'Preview · ' + items.length + (items.length === 1 ? ' value' : ' values');
    link.value = items.length ? encodeSnapshot(items) : '';
    link.hidden = true;
    native.disabled = copy.disabled = !items.length;
    feedback.textContent = '';
  }

  $('#share').onclick = () => {
    for (const input of dialog.querySelectorAll('input[type=checkbox]')) input.checked = input.defaultChecked;
    $('#options input[value=custom]').parentElement.hidden = !custom.some(value => choices[value.id]);
    refresh();
    dialog.showModal();
  };
  $('#options').onchange = refresh;
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(link.value);
      feedback.textContent = 'Link copied';
    } catch {
      link.hidden = false;
      link.focus();
      link.select();
      feedback.textContent = 'Copy the selected link to share it.';
    }
  };
  native.hidden = !navigator.share;
  native.onclick = async () => {
    try {
      await navigator.share({ title: 'My values', url: link.value });
    } catch (error) {
      if (error.name !== 'AbortError') feedback.textContent = 'Couldn’t share. Try copying the link.';
    }
  };
}
