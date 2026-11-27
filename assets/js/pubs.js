// Author lists shortened with "..." can be expanded in place: click the "..." to
// show the hidden authors, click the revealed names to fold them away again.
document.addEventListener('click', function (event) {
    var target = event.target.closest('.et-al-toggle, .et-al-names');
    if (!target) {
        return;
    }
    var group = target.closest('.et-al');
    var toggle = group.querySelector('.et-al-toggle');
    var names = group.querySelector('.et-al-names');
    var expand = target === toggle;
    toggle.hidden = expand;
    names.hidden = !expand;
    toggle.setAttribute('aria-expanded', String(expand));
});

// Scrolling lists (news, awards): size each box to exactly data-rows whole rows,
// so no half-visible line shows before scrolling, even when rows wrap.
(function () {
    function fit() {
        document.querySelectorAll('.scroll[data-rows]').forEach(function (box) {
            var items = box.querySelectorAll('li');
            var rows = parseInt(box.dataset.rows, 10);
            if (items.length <= rows) {
                box.style.maxHeight = 'none';
                return;
            }
            var saved = box.scrollTop;
            box.scrollTop = 0;
            var height = items[rows - 1].getBoundingClientRect().bottom - items[0].getBoundingClientRect().top;
            // a little air between the last row and the bottom shadow (less than the next row's leading)
            box.style.maxHeight = (height + 8) + 'px';
            box.scrollTop = saved;
        });
    }
    fit();
    window.addEventListener('load', fit);
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(fit);
    }
    // rows can change height later (fonts swapping in, text wrapping differently)
    if (window.ResizeObserver) {
        var observer = new ResizeObserver(fit);
        document.querySelectorAll('.scroll[data-rows] ul').forEach(function (list) {
            observer.observe(list);
        });
    }
})();

// side navigation: highlight the section currently being read
(function () {
    var links = Array.prototype.slice.call(document.querySelectorAll('.sidenav a[href^="#"]')).filter(function (a) {
        return a.getAttribute('href').length > 1;
    });
    if (!links.length) { return; }
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var ticking = false;
    function update() {
        ticking = false;
        var current = -1;
        targets.forEach(function (el, i) {
            if (el && el.getBoundingClientRect().top <= 120) { current = i; }
        });
        links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
})();
