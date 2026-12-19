'use strict';

const form = document.querySelector('#birthday-form');
const date = document.querySelector('#date');
const slot = document.querySelector('#slot');
const age = document.querySelector('#age');
const children = document.querySelector('#children');
const notes = document.querySelector('#notes');
const dateHint = document.querySelector('#date-hint');
const ageHint = document.querySelector('#age-hint');
const draft = document.querySelector('#draft');
const draftText = document.querySelector('#draft-text');
const status = document.querySelector('#copy-status');
const sarajevoDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Sarajevo', year: 'numeric', month: '2-digit', day: '2-digit',
});

function updateDate() {
  const fields = Object.fromEntries(sarajevoDate.formatToParts(new Date()).map(({type, value}) => [type, value]));
  date.min = `${fields.year}-${fields.month}-${fields.day}`;
  const weekday = new Date(`${date.value}T12:00:00Z`).getUTCDay();
  const needsWeekend = Boolean(date.value) && weekday !== 0 && weekday !== 6;
  const warning = needsWeekend ? 'Rođendani se dogovaraju vikendom. Odaberite subotu ili nedjelju.' : '';
  date.setCustomValidity(warning);
  dateHint.textContent = warning || 'Odaberite subotu ili nedjelju, ili ostavite datum prazan.';
}

function updateAge() {
  ageHint.hidden = !age.validity.valid || age.valueAsNumber >= 8;
  ageHint.textContent = ageHint.hidden ? '' : 'U najavi je naveden uzrast 8+. Pitajte studio postoji li opcija za mlađu djecu.';
}

date.addEventListener('focus', updateDate);
date.addEventListener('input', updateDate);
age.addEventListener('input', updateAge);
updateDate();
updateAge();
document.querySelector('#form-card').hidden = false;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateDate();
  if (!form.reportValidity()) return;

  let requestedDate = 'Fleksibilan vikend';
  if (date.value) {
    const [year, month, day] = date.value.split('-');
    requestedDate = `${day}.${month}.${year}.`;
  }
  const lines = [
    'Pozdrav, zanimaju me detalji za Fly Birthday Party.', '',
    `Željeni termin: ${requestedDate}${slot.value ? ' · ' + slot.value.toLowerCase() : ''}`,
    `Uzrast slavljenika: ${age.value} god.`,
    `Broj djece: ${children.value}`,
  ];
  if (notes.value.trim()) lines.push(`Napomena: ${notes.value.trim()}`);
  lines.push('', 'Možete li potvrditi termin, uzrast, trajanje i cijenu proslave? Hvala!');
  draftText.textContent = lines.join('\n');
  status.textContent = '';
  form.hidden = true;
  draft.hidden = false;
  draft.querySelector('h3').focus();
});

document.querySelector('#edit').addEventListener('click', () => {
  form.hidden = false;
  draft.hidden = true;
  date.focus();
});
document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText.textContent);
    status.textContent = 'Poruka je kopirana. Zalijepite je u razgovor sa studijem.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(draftText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Poruka je označena za kopiranje.';
  }
});
const map = document.querySelector('#map');
const canvas = document.querySelector('#map-canvas');
map.addEventListener('toggle', () => {
  if (!map.open || canvas.childElementCount) return;
  const frame = document.createElement('iframe');
  frame.title = 'Fly Yoga Sarajevo, Grbavica';
  frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=18.3872%2C43.8456%2C18.3982%2C43.8519&layer=mapnik&marker=43.8487606%2C18.3927957';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  canvas.append(frame);
});
