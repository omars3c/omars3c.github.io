const buttons = document.querySelectorAll('[data-setlang]');
function setLanguage(lang) {
    document.documentElement.lang = lang;
    for (const button of buttons) {
        button.setAttribute('aria-pressed', button.dataset.setlang === lang);
    }
}
for (const button of buttons) {
    button.onclick = () => {
        setLanguage(button.dataset.setlang);
        try { localStorage.setItem('portfolio-lang', button.dataset.setlang); } catch {}
    };
}
try {
    if (localStorage.getItem('portfolio-lang') === 'ru') setLanguage('ru');
} catch {}
