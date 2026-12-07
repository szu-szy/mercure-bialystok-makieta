const MIN_FILL_MS = 3000;

const rules = {
  imie: (v) => (v.trim().length < 2 ? 'Wpisz imię i nazwisko.' : ''),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Wpisz poprawny adres e-mail, np. jan@firma.pl.'),
  wiadomosc: (v) => (v.trim().length < 10 ? 'Napisz kilka słów o zapytaniu (min. 10 znaków).' : ''),
};

export function initForm() {
  const form = document.getElementById('formularz');
  if (!form) return;
  const status = form.querySelector('.form__status');
  const startedAt = Date.now();

  const setError = (input, message) => {
    const field = input.closest('.field');
    const box = field.querySelector('.field__error');
    field.toggleAttribute('data-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (box) box.textContent = message;
  };

  const validate = (input) => {
    if (input.type === 'checkbox') {
      const msg = input.checked ? '' : 'Zaznacz zgodę, abyśmy mogli odpowiedzieć.';
      setError(input, msg);
      return !msg;
    }
    const rule = rules[input.name];
    if (!rule) return true;
    const msg = rule(input.value);
    setError(input, msg);
    return !msg;
  };

  form.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('blur', () => { if (input.value || input.type === 'checkbox') validate(input); });
    input.addEventListener('input', () => { if (input.closest('[data-invalid]')) validate(input); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.textContent = '';
    const fields = [...form.querySelectorAll('[name="imie"], [name="email"], [name="wiadomosc"], [name="zgoda"]')];
    const invalid = fields.filter((f) => !validate(f));
    if (invalid.length) { invalid[0].focus(); return; }
    const honeypot = form.querySelector('[name="www"]').value;
    if (honeypot || Date.now() - startedAt < MIN_FILL_MS) return;
    form.reset();
    status.textContent = 'Dziękujemy! Odpowiemy najszybciej, jak to możliwe. (Makieta: wiadomość nie została wysłana).';
  });
}
