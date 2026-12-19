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

const catalog = document.getElementById('catalog');
const results = catalog.querySelector('.results');
const categories = [...catalog.querySelectorAll('.categories a')];
const types = [...catalog.querySelectorAll('input[type=checkbox]')];
const query = document.getElementById('query');
const entries = [...results.querySelectorAll('article')];

function filterEntries() {
    const active = types.filter(box => box.checked);
    const selected = active.length === 1 ? '#' + active[0].value : '#catalog';
    for (const link of categories) {
        link.toggleAttribute('aria-current', active.length > 0 && link.hash === selected);
        if (link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'true');
    }
    const term = query.value.trim().toLowerCase();
    let count = 0;
    for (const entry of entries) {
        entry.hidden = !active.some(box => entry.closest('#' + box.value)) ||
            !entry.textContent.toLowerCase().includes(term);
        if (!entry.hidden) count++;
    }
    document.getElementById('count').textContent = document.documentElement.lang === 'ru'
        ? 'Показано ' + count + ' из ' + entries.length
        : 'Now showing ' + count + ' of ' + entries.length;
}

function selectCategory(hash) {
    query.value = '';
    for (const box of types) box.checked = hash === '#catalog' || hash === '#' + box.value;
    filterEntries();
}

function followSection() {
    const hash = location.hash;
    if (categories.some(link => link.hash === hash)) {
        selectCategory(hash);
        catalog.scrollIntoView();
    } else if (hash === '#tmeet') {
        selectCategory('#projects');
        document.getElementById('tmeet').scrollIntoView();
    }
}

for (const button of catalog.querySelectorAll('[data-view]')) {
    button.onclick = () => {
        results.classList.toggle('grid', button.dataset.view === 'grid');
        for (const other of catalog.querySelectorAll('[data-view]')) {
            other.setAttribute('aria-pressed', other === button);
        }
    };
}
for (const button of buttons) button.addEventListener('click', filterEntries);
for (const box of types) box.onchange = filterEntries;
query.oninput = filterEntries;
catalog.querySelector('.reset').onclick = () => selectCategory('#catalog');
window.addEventListener('hashchange', followSection);
for (const link of document.querySelectorAll('a[href^="#"]')) {
    link.addEventListener('click', event => {
        if (link.hash === location.hash && (categories.some(item => item.hash === link.hash) || link.hash === '#tmeet')) {
            event.preventDefault();
            followSection();
        }
    });
}
catalog.querySelector('aside').hidden = false;
catalog.classList.add('ready');
filterEntries();
followSection();

// Static wireframe landscape for the board masthead.
function drawBanner(canvas) {
    const ctx = canvas.getContext('2d');
    const {width, height} = canvas;
    let seed = 1999;
    function random() {
        seed = seed * 16807 % 2147483647;
        return seed / 2147483647;
    }
    ctx.font = '10px Consolas, monospace';
    for (let x = 0; x < width; x += 10) {
        const peak = random() * height;
        for (let y = 8; y < height; y += 11) {
            ctx.fillStyle = 'rgba(105,230,85,' + random() * .36 * Math.exp(-Math.abs(peak-y)/45) + ')';
            ctx.fillText(random() > .5 ? '1' : '0', x, y);
        }
    }
    const hill = (a, b) => Math.exp(-a*a-b*b);
    function project(i, j) {
        const z = j / 28;
        const x = 780 + i * (9 + 13*z);
        const y = 97 + 78*z - 114*hill((i-5)/7, (z-.28)*4)
            - 77*hill((i+10)/8,(z-.42)*4) - 83*hill((i-17)/9,(z-.66)*5)
            + 6*Math.sin(i*.62+z*12) + 5*Math.sin(i*.33-z*21);
        return [x,y];
    }
    ctx.lineWidth = .75;
    for (let j=0;j<28;j++) {
        ctx.beginPath();
        for (let i=-55;i<=40;i++) ctx.lineTo(...project(i,j));
        ctx.lineTo(1500,190);
        ctx.lineTo(-100,190);
        ctx.fillStyle='#08150d';
        ctx.fill();
        ctx.beginPath();
        for(let i=-55;i<=40;i++) {
            ctx.lineTo(...project(i,j));
            ctx.lineTo(...project(i,j+1));
            ctx.moveTo(...project(i,j));
        }
        ctx.strokeStyle='rgba(102,243,74,' + (.85-j*.019) + ')';
        ctx.stroke();
    }
}
drawBanner(document.querySelector('.banner canvas'));

const menu = document.querySelector('.mobile-menu');
const sections = document.getElementById('sections');
menu.hidden = false;
function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
sections.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menu.focus();
    }
});
const smallScreen = matchMedia('(max-width: 740px)');
function adaptLayout() {
    closeMenu();
    catalog.querySelector('details').open = !smallScreen.matches;
}
smallScreen.addEventListener('change', adaptLayout);
adaptLayout();
