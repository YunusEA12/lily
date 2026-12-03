const dedication = document.getElementById('dedication');
const letterName = document.getElementById('letter-name');
const signature = document.getElementById('signature');

function personalizeLetter() {
  const details = new URLSearchParams(location.hash.slice(1));
  const recipient = (details.get('fuer') || '').trim().slice(0, 40);
  const sender = (details.get('von') || '').trim().slice(0, 40);

  dedication.textContent = recipient ? `Für ${recipient}` : 'Für dich';
  letterName.textContent = recipient ? `, ${recipient}` : '';
  signature.textContent = sender ? `Dein ${sender} ♡` : '';
  signature.hidden = !sender;
}

personalizeLetter();
addEventListener('hashchange', personalizeLetter);

const letter = document.querySelector('.message details');

function loadLilyArtwork() {
  if (!letter.open) return;

  letter.removeEventListener('toggle', loadLilyArtwork);
  const script = document.createElement('script');
  script.src = 'lily.js';
  document.head.append(script);
}

letter.addEventListener('toggle', loadLilyArtwork);
loadLilyArtwork();
