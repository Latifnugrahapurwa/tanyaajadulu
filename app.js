const answers = [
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
  answer.textContent = answers[Math.floor(Math.random() * answers.length)];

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
