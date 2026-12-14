// ============================================================
// IoT & Blockchain: exam question bank page (questions.html) for the seminar teachers and the course instructor.
// Uses assets/portal.js (sign-in, backend calls). The backend admits only the e-mails on its allow-list (Script property
// COLLABORATORS, set by the instructor); a collaborator reads and changes only his own questions.
// ============================================================
(function () {
    'use strict';
    const P = window.BA_PORTAL;
    const $ = id => document.getElementById(id);
    const esc = s => P.esc(s == null ? '' : s);
    const LETTERS = 'ABCDE';
    const KEY = 'qcred';
    let editing = null, data = null;

    const T = {
        disabled: 'The question bank is not configured yet.',
        signin: 'Sign in with the Google account that the course instructor added to the list of collaborators.',
        denied: 'This account is not on the list of collaborators. Ask the course instructor (danpele@ase.ro) to add it, then sign in again.',
        net: 'No connection to the server. Try again.',
        signedAs: 'Signed in as', logout: 'Sign out',
        part: p => `Your questions go to part <strong>${esc(p)}</strong> of the exam.`,
        instr: 'Instructor: you see the questions of every part.',
        saved: 'The question was saved.', deleted: 'The question was deleted.',
        confirmDel: 'Delete this question?', none: 'No questions yet.',
        edit: 'Edit', del: 'Delete', pair: 'pair', image: 'image', caseLbl: 'case',
        locked: 'The question bank is locked.', notfound: 'This question no longer exists.',
        add: 'Add a question', editTitle: 'Edit the question',
        count: n => `Your questions (${n})`, countAll: n => `Questions in the sheet (${n})`
    };

    function gate(msg) {
        const box = $('qb-gate');
        box.hidden = false;
        $('qb-main').hidden = true;
        if (!P.ENABLED) { box.innerHTML = `<p>${T.disabled}</p>`; return; }
        box.innerHTML = `<p>${T.signin}</p><div class="g-btn"></div><p class="login-msg" aria-live="polite">${msg || ''}</p>`;
        P.signInButton(box.querySelector('.g-btn'), cred => { P.store.set(KEY, cred); load(); });
    }

    function load(msg) {
        const u = P.user(KEY);
        if (!u) { gate(); return; }
        P.api({ action: 'bank_list', credential: u.credential }).then(j => {
            if (!j.ok) { P.store.del(KEY); gate(j.error === 'token' ? T.denied : T.net); return; }
            data = j;
            render(msg);
        }).catch(() => gate(T.net));
    }

    function optionRows(opts, answer) {
        $('qb-options').innerHTML = LETTERS.split('').map((L, i) => `<div class="qb-opt">
            <input type="radio" name="qb-ans" id="qb-ans-${i}" value="${i}" ${answer === i ? 'checked' : ''} aria-label="Option ${L} is correct">
            <label for="qb-o${i}" class="ex-letter">${L}</label>
            <input id="qb-o${i}" maxlength="600" value="${esc(opts[i] || '')}"${i < 2 ? ' required' : ''}></div>`).join('');
    }

    function resetForm() {
        editing = null;
        $('qb-form').reset();
        optionRows([], -1);
        $('qb-form-title').textContent = T.add;
        $('qb-cancel').hidden = true;
        $('qb-case-box').open = false;
        if (data && data.instructor && !$('qb-part').value) $('qb-part').value = '';
    }

    function fill(q) {
        editing = q.id;
        $('qb-form-title').textContent = T.editTitle;
        $('qb-cancel').hidden = false;
        $('qb-part').value = q.part;
        $('qb-stem').value = q.stem;
        optionRows(q.options, q.answer);
        $('qb-slot').value = q.slot || '';
        $('qb-image').value = q.image || '';
        $('qb-case').value = q.case || '';
        $('qb-case-title').value = q.caseTitle || '';
        $('qb-case-text').value = q.caseText || '';
        $('qb-case-box').open = !!q.case;
        $('qb-form').scrollIntoView({ behavior: 'smooth' });
    }

    function render(msg) {
        $('qb-gate').hidden = true;
        $('qb-main').hidden = false;
        $('qb-who').innerHTML = `${T.signedAs} <strong>${esc(data.email)}</strong>
            <button class="btn btn-outline btn-sm" id="qb-logout" type="button">${T.logout}</button><br>${data.instructor ? T.instr : T.part(data.part)}`;
        $('qb-logout').onclick = () => { P.store.del(KEY); gate(); };
        $('qb-lock').hidden = !data.locked;
        $('qb-part-row').hidden = !data.instructor;
        $('qb-part').required = !!data.instructor;
        [...$('qb-form').elements].forEach(el => { el.disabled = data.locked && el.id !== 'qb-cancel'; });
        if (!editing) resetForm();
        $('qb-msg').textContent = msg || '';
        $('qb-msg').className = 'att-msg' + (msg ? ' ok' : '');
        const qs = data.questions.slice().sort((a, b) => (a.part + (a.slot || '') + a.id).localeCompare(b.part + (b.slot || '') + b.id));
        $('qb-list-title').textContent = data.instructor ? T.countAll(qs.length) : T.count(qs.length);
        $('qb-list').innerHTML = qs.length ? qs.map((q, n) => `<div class="ex-q ex-rev qb-item">
            <div class="ex-num">${n + 1}. ${data.instructor ? esc(q.part) + ' · ' : ''}${q.slot ? `${T.pair} ${esc(q.slot)}` : ''}${q.case ? ` · ${T.caseLbl} ${esc(q.case)}` : ''}${q.image ? ` · <a href="${esc(q.image)}" target="_blank" rel="noopener">${T.image}</a>` : ''}</div>
            <div class="ex-stem">${esc(q.stem).replace(/\n/g, '<br>')}</div>
            ${q.options.map((o, i) => `<div class="ex-opt ${i === q.answer ? 'right' : ''}"><span class="ex-letter">${LETTERS[i]})</span> <span>${esc(o)}</span></div>`).join('')}
            <div class="qb-actions"><button class="btn btn-outline btn-sm" data-e="${esc(q.id)}" type="button" ${data.locked ? 'disabled' : ''}>${T.edit}</button>
              <button class="btn btn-outline btn-sm" data-d="${esc(q.id)}" type="button" ${data.locked ? 'disabled' : ''}>${T.del}</button></div></div>`).join('') : `<p>${T.none}</p>`;
        $('qb-list').querySelectorAll('button[data-e]').forEach(b => b.onclick = () => fill(data.questions.find(q => q.id === b.dataset.e)));
        $('qb-list').querySelectorAll('button[data-d]').forEach(b => b.onclick = () => del(b.dataset.d));
    }

    function err(j) {
        return j.error === 'invalid' ? j.detail : j.error === 'locked' ? T.locked : j.error === 'notfound' ? T.notfound : j.error === 'token' ? T.denied : T.net;
    }

    function save(ev) {
        ev.preventDefault();
        const u = P.user(KEY);
        if (!u) { gate(); return; }
        const opts = LETTERS.split('').map((_, i) => $('qb-o' + i).value.trim());
        const checked = document.querySelector('input[name="qb-ans"]:checked');
        // the options are sent without the empty ones; the answer index follows the options that remain
        const kept = opts.map((o, i) => [o, i]).filter(x => x[0]);
        const answer = checked ? kept.findIndex(x => x[1] === Number(checked.value)) : -1;
        const question = { stem: $('qb-stem').value, options: kept.map(x => x[0]), answer, slot: $('qb-slot').value.trim(),
                           image: $('qb-image').value.trim(), case: $('qb-case').value.trim(), caseTitle: $('qb-case-title').value, caseText: $('qb-case-text').value };
        $('qb-msg').className = 'att-msg';
        $('qb-msg').textContent = '…';
        P.api({ action: 'bank_save', credential: u.credential, id: editing, part: $('qb-part').value.trim(), question }).then(j => {
            if (!j.ok) { $('qb-msg').className = 'att-msg err'; $('qb-msg').textContent = err(j); return; }
            editing = null;
            load(T.saved);
        }).catch(() => { $('qb-msg').className = 'att-msg err'; $('qb-msg').textContent = T.net; });
    }

    function del(id) {
        if (!window.confirm(T.confirmDel)) return;
        const u = P.user(KEY);
        if (!u) { gate(); return; }
        P.api({ action: 'bank_delete', credential: u.credential, id }).then(j => {
            if (!j.ok) { $('qb-msg').className = 'att-msg err'; $('qb-msg').textContent = err(j); return; }
            if (editing === id) editing = null;
            load(T.deleted);
        }).catch(() => { $('qb-msg').textContent = T.net; });
    }

    document.addEventListener('DOMContentLoaded', () => {
        $('qb-form').onsubmit = save;
        $('qb-cancel').onclick = () => { resetForm(); $('qb-msg').textContent = ''; };
        optionRows([], -1);
        if (P.ENABLED && P.user(KEY)) load(); else gate();
    });
})();
