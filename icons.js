// Local line drawings, on a 24 × 24 grid.
const paths = {
  plus: 'M5 12h14M12 5v14',
  share: 'M12 15V2m-5 5 5-5 5 5M5 10H3v10q0 1 1 1h16q1 0 1-1V10h-2',
  copy: 'M9 8h10q2 0 2 2v10q0 2-2 2H9q-2 0-2-2V10q0-2 2-2ZM16 5V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2',
  close: 'M6 6l12 12M6 18L18 6',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 2 8',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  edit: 'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1ZM15 5l4 4',
  plainHeart: 'M12 21 3.8 13A5.6 5.6 0 0 1 12 5.4 5.6 5.6 0 0 1 20.2 13Z',
  star: 'M12 2.4 15 8.6 22 9.6 17 14.5 18.2 21.5 12 18.2 5.8 21.5 7 14.5 2 9.6 9 8.6Z',
  less: 'M5 12H19',
  heart: 'M12 22 4 14A4.9 4.9 0 0 1 12 8.5 4.9 4.9 0 0 1 20 14ZM12 1v2M5 2.4l1.3 1.7M19 2.4l-1.3 1.7',
  target: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l6-6M17 7V4l4-3v3h2l-3 3Z',
  cup: 'M6 3H18V9a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v4M7 22l1-2h8l1 2Z',
  peak: 'M1 20 9 5l8 15ZM13 12l3-5 7 13h-6M6.1 10.5 9 13l2.9-2.5M21 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  shine: 'M9 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM18 1q0 5 4 5-4 0-4 5 0-5-4-5 4 0 4-5ZM18 19h4M20 17v4',
  crown: 'M4 17 2 6l6 5 4-8 4 8 6-5-2 11ZM5 21h14',
  bird: 'M2 21l6-8q-5-3-5-10 5 1 10 7l2-3q3-4 6 0l2 1-3 1q-2 9-11 9ZM8 13l3 1M5 7l3 2',
  bloom: 'M12 20Q3 13 12 2q9 11 0 18ZM8 9 3 6q-1 11 9 14Q22 17 21 6l-5 3M2 16q3 6 10 4 7 2 10-4',
  flag: 'M5 22V3q3-2 7 0t8 0v10q-4 2-8 0t-7 0',
  sprout: 'M12 22v-8Q1 15 2 5q10-1 10 9 0-12 10-12 1 10-10 10M8 22h8',
  home: 'M2 11 12 2l10 9M5 9v12h14V9M10 21v-8h4v8',
  sun: 'M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  people: 'M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M1 21q0-7 7-7t7 7M16 4q6 3 0 7M17 15q5 1 5 6',
  shield: 'M12 2 3 6q0 12 9 16 9-4 9-16ZM8 12l3 3 5-6',
  leaf: 'M3 22 15 10M6 19Q-2 5 14 5q4 0 7-3 2 20-15 17',
  bolt: 'M14 1 3 14h8l-1 9 11-13h-8Z',
  smile: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 9v1M16 9v1M7 14q5 7 10 0',
  book: 'M12 6q-5-3-10-2v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15',
  balance: 'M12 2v19M7 21h10M3 6h18M5 6l-4 9q4 4 8 0ZM19 6l-4 9q4 4 8 0Z',
  rings: 'M14 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M22 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7Z',
  gift: 'M2 8h20v4H2zM4 12v9h16v-9M12 21V8C-2 8 8-5 12 8c14 0 4-13 0 0',
  moon: 'M21 14A10 10 0 0 1 10 2q-4 14 11 12ZM15 6h6M18 3v6',
  wave: 'M2 7q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 17q2 2 5 0t5 0 5 0 5 0',
};

const illustrations = [
  'heart target cup peak shine crown bird bloom plainHeart flag',
  'wave home rings heart gift people smile shine shield flag',
  'leaf bolt rings star home bolt wave bird people smile',
  'gift bloom sun sprout heart people shield sun leaf smile',
  'bird flag moon rings balance book wave heart plainHeart cup',
  'bloom balance rings bolt sprout sun book heart smile people',
  'crown compass balance target shield peak heart plainHeart shield target',
  'sun book gift heart leaf moon bloom home people book',
  'shield gift bird',
].join(' ').split(' ');
const palettes = [
  ['#b45d4c', '#fae9e1'], ['#36765e', '#e4f0e5'], ['#ab7523', '#fcf0d4'],
  ['#466d8e', '#e4eef6'], ['#956498', '#f3e8f4'], ['#ac6c28', '#faecd8'],
  ['#387674', '#e0efeb'], ['#b66278', '#f9e6eb'],
];

function icon(key) {
  if (key === 'very') key = 'star';
  if (key === 'important') key = 'plainHeart';
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
}
