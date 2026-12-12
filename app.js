const defaultAnswers = [
  'Beri sedikit waktu lagi.',
  'Kamu sudah tahu jawabannya.',
  'Tidak semua hal perlu dipaksakan.',
  'Coba lihat dari sudut pandang lain.',
  'Mungkin sekarang bukan waktunya.',
  'Berani mengambil langkah kecil.',
  'Tidak perlu terburu-buru.',
  'Ada hal yang perlu kamu lepaskan.',
  'Coba tidur dulu.',
  'Biarkan waktu menjawab.',
  'Pertimbangkan kembali.',
  'Kejutan bisa datang dari arah lain.',
  'Dengarkan dirimu sendiri.',
  'Belum tentu seperti yang kamu bayangkan.',
  'Tidak apa-apa untuk berubah pikiran.',
  'Mulailah dari yang bisa kamu lakukan.'
];

const answersPool = (typeof window !== 'undefined' && Array.isArray(window.ANSWERS) && window.ANSWERS.length > 0)
  ? window.ANSWERS
  : defaultAnswers;

const yesRegex = /^(ya\b|oke—ya\b|jawabannya: ya\b|cenderung ya\b|lebih ke ya\b|secara umum: ya\b|untuk pertanyaan itu: ya\b|kalau pertanyaannya “apakah”: ya\b|kalau kamu butuh jawaban singkat: ya\b)/i;
const noRegex = /^(tidak\b|sepertinya tidak\b|jawabannya: tidak\b|cenderung tidak\b|lebih baik tidak\b|untuk sekarang: tidak\b|tidak dulu\b|belum—jangan\b|sebaiknya jangan\b|lebih aman tidak\b|jawaban paling bijak: tidak\b|tidak—)/i;
const maybeRegex = /^(mungkin\b|bisa jadi\b|tergantung\b|belum jelas\b|belum tentu\b|masih 50:50\b|kemungkinannya ada\b|jawabannya: mungkin\b|cenderung mungkin\b|belum sekarang\b|bisa ya\b|masih terlalu cepat\b|tunggu sedikit\b|perlu satu info\b|kita lihat\b|coba tanya lagi\b|ada peluang\b)/i;

const yesPool = answersPool.filter((text) => yesRegex.test(text));
const noPool = answersPool.filter((text) => noRegex.test(text));
const maybePool = answersPool.filter((text) => maybeRegex.test(text));
const otherPool = answersPool.filter((text) => !yesRegex.test(text) && !noRegex.test(text) && !maybeRegex.test(text));

let availableYes = [];
let availableNo = [];
let availableMaybe = [];
let availableOther = [];

function refillIfEmpty() {
  if (availableYes.length === 0) availableYes = [...yesPool];
  if (availableNo.length === 0) availableNo = [...noPool];
  if (availableMaybe.length === 0) availableMaybe = [...maybePool];
  if (availableOther.length === 0) availableOther = [...otherPool];
}

function pickFrom(list) {
  const index = Math.floor(Math.random() * list.length);
  const [chosen] = list.splice(index, 1);
  return chosen;
}

function getRandomAnswer() {
  // Agar cocok untuk pertanyaan acak berawalan "Apakah..." / "Kira-kira...",
  // kita seimbangkan jawaban Ya/Tidak/Mungkin, dengan sedikit bias ke Ya.
  refillIfEmpty();

  const hasYes = availableYes.length > 0;
  const hasNo = availableNo.length > 0;
  const hasMaybe = availableMaybe.length > 0;
  const hasOther = availableOther.length > 0;

  const buckets = [];
  if (hasYes) buckets.push({ name: 'yes', weight: 0.40, list: availableYes });
  if (hasMaybe) buckets.push({ name: 'maybe', weight: 0.33, list: availableMaybe });
  if (hasNo) buckets.push({ name: 'no', weight: 0.27, list: availableNo });
  if (hasOther) buckets.push({ name: 'other', weight: 0.10, list: availableOther });

  if (buckets.length === 0) return '';

  const total = buckets.reduce((sum, b) => sum + b.weight, 0);
  let r = Math.random() * total;
  for (const b of buckets) {
    r -= b.weight;
    if (r <= 0) return pickFrom(b.list);
  }

  return pickFrom(buckets[buckets.length - 1].list);
}

const book = document.querySelector('#book');
const answer = document.querySelector('#answer');
const reset = document.querySelector('#reset');
const hint = document.querySelector('#hint');

let busy = false;
let timers = [];

function clearTimers() {
  timers.forEach((id) => clearTimeout(id));
  timers = [];
}

function showReset(visible) {
  reset.classList.toggle('visible', visible);
  reset.setAttribute('aria-hidden', String(!visible));
  reset.tabIndex = visible ? 0 : -1;
}

book.addEventListener('click', () => {
  if (busy) return;
  busy = true;
  clearTimers();

  book.classList.add('touched');
  hint.classList.add('is-hidden');
  answer.textContent = getRandomAnswer();

  timers.push(
    setTimeout(() => {
      book.classList.add('opening');
    }, 600)
  );

  timers.push(
    setTimeout(() => {
      book.classList.add('revealed');
      showReset(true);
    }, 3000)
  );
});

reset.addEventListener('click', () => {
  clearTimers();
  showReset(false);
  book.classList.add('closing');
  book.classList.remove('revealed');

  // Biarkan teks jawaban memudar dulu, lalu tutup buku sambil tetap menahan animasi float (.touched)
  timers.push(
    setTimeout(() => {
      book.classList.remove('opening');
    }, 350)
  );

  // Aktifkan kembali animasi float hanya setelah transisi tutup buku (1.5s) benar-benar selesai
  timers.push(
    setTimeout(() => {
      book.classList.remove('touched', 'closing');
      answer.textContent = '';
      hint.classList.remove('is-hidden');
      busy = false;
    }, 1900)
  );
});
