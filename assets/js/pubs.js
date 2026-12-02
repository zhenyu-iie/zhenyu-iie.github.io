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
            if (el && el.offsetParent !== null && el.getBoundingClientRect().top <= 120) { current = i; }
        });
        links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
    }
    window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
})();

// role filter (pubs.html): the legend doubles as toggle buttons. A role is read from
// the <sup> right after my name; a paper where my name opens the author list (it
// follows the title's <br>) also counts as first author, which covers solo first
// authorship. Groups, separators, headings and side-nav links with nothing left to
// show are hidden too, so the list stays tidy while a filter is on.
(function () {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('.role-filter button[data-role]'));
    if (!buttons.length) { return; }
    var row = buttons[0].closest('.row');

    function rolesOf(media) {
        var roles = {};
        media.querySelectorAll('.media-heading > strong:not(:first-child)').forEach(function (name) {
            if (name.textContent.trim() !== 'Zhenyu Zhang') { return; }
            var sup = name.nextSibling;
            var marks = sup && sup.nodeName === 'SUP' ? sup.textContent : '';
            var prev = name.previousSibling;
            while (prev && prev.nodeType === 3 && !prev.textContent.trim()) { prev = prev.previousSibling; }
            if (marks.indexOf('*') >= 0 || (prev && prev.nodeName === 'BR')) { roles.first = true; }
            if (marks.indexOf('†') >= 0) { roles.corresponding = true; }
            if (marks.indexOf('¡') >= 0) { roles.lead = true; }
        });
        return roles;
    }

    var sections = [], section = null, group = null;
    Array.prototype.forEach.call(row.children, function (el) {
        if (el.tagName === 'H4') {
            var before = el.previousElementSibling, after = el.nextElementSibling;
            section = { head: [before, el, after].filter(function (x) { return x && x.tagName === 'HR'; }).concat([el]), groups: [] };
            group = { sep: null, mark: null, items: [] };
            section.groups.push(group);
            sections.push(section);
        } else if (!section) {
            return;
        } else if (el.tagName === 'HR' && !el.className) {
            group = { sep: el, mark: null, items: [] };
            section.groups.push(group);
        } else if (el.classList.contains('year-mark')) {
            group.mark = el;
        } else if (el.classList.contains('media')) {
            group.items.push({ el: el, roles: rolesOf(el) });
        }
    });

    function show(el, visible) { if (el) { el.classList.toggle('filtered-out', !visible); } }

    function apply() {
        // multi-select: any number of roles may be on; no role on means show everything
        var active = {};
        buttons.forEach(function (b) {
            if (b.getAttribute('aria-pressed') === 'true') { active[b.dataset.role] = true; }
        });
        var filtering = Object.keys(active).length > 0;
        sections.forEach(function (s) {
            var any = false;
            s.groups.forEach(function (g) {
                var visible = 0;
                g.items.forEach(function (item) {
                    var on = !filtering || Object.keys(active).some(function (role) { return !!item.roles[role]; });
                    show(item.el, on);
                    if (on) { visible++; }
                });
                show(g.mark, visible > 0);
                show(g.sep, visible > 0 && any);
                if (visible) { any = true; }
            });
            s.head.forEach(function (el) { show(el, any); });
            var heading = s.head[s.head.length - 1];
            show(document.querySelector('.sidenav a[href="#' + heading.id + '"]'), any);
            s.groups.forEach(function (g) {
                if (g.mark && g.mark.id) {
                    show(document.querySelector('.sidenav a[href="#' + g.mark.id + '"]'), !g.mark.classList.contains('filtered-out'));
                }
            });
        });
        // let the side nav re-evaluate which section is active
        window.dispatchEvent(new Event('scroll'));
    }

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
            apply();
        });
    });
})();
