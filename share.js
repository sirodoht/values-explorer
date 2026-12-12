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
  const choices = {};
  const custom = [];
  for (const value of values) {
    const index = value.id - 1;
    const code = alphabet.indexOf(match[1][Math.floor(index / 3)]);
    const group = ratings[(code >> (4 - 2 * (index % 3))) & 3];
    if (group) choices[value.id] = group;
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
      const id = values.length + index + 1;
      custom.push({ id, name, description });
      choices[id] = group;
    }
  }
  if (!Object.keys(choices).length) throw new Error('Empty link');
  return { choices, custom };
}

function showSnapshot() {
  document.title = 'Shared values · Values Explorer';
  for (const el of document.querySelectorAll('header button, .progress')) el.hidden = true;
  $('#explore').hidden = false;
  try {
    ({ choices, custom } = decodeSnapshot(location.hash));
  } catch {
    $('.toolbar').hidden = true;
    $('h1').textContent = 'This link is invalid';
    $('.hero p').textContent = 'Ask the sender for a new link. Your own values are unchanged.';
    return;
  }
  $('h1').textContent = 'Shared values';
  $('.hero p').textContent = 'You’re viewing a read-only snapshot. Your own values are unchanged.';
  buildDeck();
}

function setupSharing() {
  const dialog = $('#sharing');
  const link = $('#link');
  const feedback = $('#feedback');
  const native = $('#native');
  const copy = $('#copy');

  $('#share').onclick = () => {
    const items = deck.filter(({value}) => choices[value.id])
      .map(({value}) => ({value, group: choices[value.id]}));
    link.value = items.length ? encodeSnapshot(items) : '';
    link.hidden = !items.length;
    native.disabled = copy.disabled = !items.length;
    $('#sharing p').hidden = !items.length;
    feedback.textContent = items.length ? '' : 'Sort a value first, then come back to share it.';
    dialog.showModal();
    link.scrollTop = 0;
  };
  link.onclick = () => link.select();
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(link.value);
      feedback.textContent = 'Link copied';
    } catch {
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
