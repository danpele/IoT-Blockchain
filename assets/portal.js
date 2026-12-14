// ============================================================
// IoT & Blockchain: Google sign-in, online exam, question bank and instructor panel.
// Backend: Google Apps Script web app (assets/config.js, BACKEND_URL). The backend verifies every
// Google token and takes name and e-mail from it; the exam key never reaches the students' browsers.
// Used by index.html (exam section + instructor panel), exam.html (exam) and questions.html (question bank).
// Values starting with 'YOUR_' in config.js are treated as not configured: the exam section stays hidden.
// ============================================================
(function () {
    'use strict';
    const CFG = window.BA_CONFIG || {};
    const LANG = window.MFM_LANG || 'en';
    const configured = v => !!v && !/^YOUR_/.test(v);
    const ENABLED = configured(CFG.GOOGLE_CLIENT_ID) && configured(CFG.BACKEND_URL);
    const ALLOWED = ['ase.ro', 'stud.ase.ro'];
    const DEV = !!window.BA_DEV && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

    const TXT = {
        en: {
            title: 'Online Exam',
            intro: 'Attendance: scan the QR code shown on the screen with your phone and sign in with your ASE Google account (@stud.ase.ro). Your attendance is then recorded.',
            scan: 'Scan the QR code shown on the screen to record your attendance.', signinQr: 'Sign in with your ASE account to record your attendance.',
            examLink: 'Open the exam page', examNote: 'Final exam: Tuesday 15 December 2026, 17:30, room 4102, on the exam page of this website (ASE Google account).',
            signin: 'Sign in with your ASE account to continue.', signedAs: 'Signed in as', logout: 'Sign out',
            wrongDomain: 'Please use your ASE account (@stud.ase.ro or @ase.ro).',
            code: 'Code shown on the screen', send: 'Record my attendance', sending: 'Sending…',
            attOk: s => `Attendance recorded: ${s}.`, attAlready: s => `Already recorded: ${s}.`,
            errCode: 'This QR code has expired. Scan the code on the screen again.',
            errToken: 'Your sign-in has expired. Sign out and sign in again.', errNet: 'No connection to the server. Try again.',
            teacherBtn: 'Instructor access', teacherPrompt: 'Instructor sign-in:', teacherDenied: 'This account is not an instructor account.',
            session: 'Session', showCode: 'Show code', full: 'Full screen', changes: s => `New code in ${s} s`,
            examOpen: 'Exam open', examClosed: 'Exam closed', openExam: 'Open the exam', closeExam: 'Close the exam',
            closeAt: 'Latest end (optional, today, hh:mm)', showScore: 'Show students their score and the correct answers after submitting',
            finalize: 'Grade unfinished attempts whose time is over', refresh: 'Refresh counts',
            results: 'Grades and report', resTitle: 'Exam results', resCsv: 'Download CSV', resBack: 'Back to the list', resView: 'Report', resNone: 'No attempts yet.',
            resCols: ['Name', 'E-mail', 'Grade (of 10)', 'Adjusted grade', 'Correct', 'Answered', 'Left the page', 'Started', 'Submitted', 'Minutes', ''], resPart: k => `Correct, part ${k}`,
            resRule: 'Adjusted grade: up to 3 exits from the exam page are tolerated; 4 to 10 exits cost 1 point, more than 10 cost 2 points.',
            resOpen: 'not submitted', resLeft: n => `Left the exam page ${n} time(s).`, resQ: 'Question', resNoAns: 'no answer', resRight: 'correct answer', resYours: 'student\'s answer', resCase: 'Case',
            counts: (st, sb) => `Exam: ${st} started, ${sb} submitted.`,
            bankTitle: 'Question bank and draw', bankLocked: 'Question editing is locked (the exam is open or has been opened).', bankOpen: 'Question editing is open to the collaborators.',
            lock: 'Lock editing', unlock: 'Unlock editing', collabLbl: 'Collaborators (comma-separated; "e-mail=Part" or just the e-mail)', saveCollab: 'Save collaborators',
            drawCols: ['Part', 'Questions', 'Pairs without a case', 'Cases', 'With a chart', 'With a table', 'Drawn (without a case)', 'Cases drawn'],
            saveDraw: 'Save the draw', drawShort: 'The exam cannot be opened: the bank is short for the draw.', paperLen: n => `A paper has ${n} questions with this draw.`, addPart: 'Add a part (name)', openBank: 'Open the question bank page',
            finalized: n => `${n} attempt(s) graded.`
        }
    }.en;   // English only

    const $ = id => document.getElementById(id);
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const store = {
        get(k) { try { return sessionStorage.getItem('ba-' + k); } catch (e) { return null; } },
        set(k, v) { try { sessionStorage.setItem('ba-' + k, v); } catch (e) { /* private mode */ } },
        del(k) { try { sessionStorage.removeItem('ba-' + k); } catch (e) { /* private mode */ } }
    };

    function decodeJwt(t) {
        try {
            const b = t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
            return JSON.parse(decodeURIComponent(atob(b).split('').map(c =>
                '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')));
        } catch (e) { return null; }
    }

    function user(key) {
        const cred = store.get(key);
        const u = cred && decodeJwt(cred);
        if (!u || u.exp * 1000 < Date.now()) return null;
        return { name: u.name || u.email, email: String(u.email).toLowerCase(), credential: cred };
    }

    // text/plain avoids a CORS preflight; the backend parses the JSON body
    function api(body) {
        return fetch(CFG.BACKEND_URL, {
            method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body)
        }).then(r => r.json());
    }

    // ---------------------------------------------------------- Google sign-in
    // one GIS initialisation; the callback goes to whichever box asked for the sign-in
    let pending = null;
    function gisReady() {
        if (gisReady.done) return true;
        if (!(window.google && google.accounts && google.accounts.id)) return false;
        google.accounts.id.initialize({ client_id: CFG.GOOGLE_CLIENT_ID, auto_select: false,
            callback: resp => pending && pending(resp.credential) });
        gisReady.done = true;
        return true;
    }

    // draws a sign-in button in el; onCred(credential) when the person signs in
    function signInButton(el, onCred) {
        if (DEV) {
            el.innerHTML = `<input type="email" placeholder="dev e-mail" style="padding:0.4rem"> <button class="btn btn-outline" type="button">Dev sign-in</button>`;
            el.querySelector('button').onclick = () => {
                const email = el.querySelector('input').value.trim().toLowerCase();
                const pl = { email, name: email.split('@')[0], email_verified: true, aud: CFG.GOOGLE_CLIENT_ID, exp: Math.floor(Date.now() / 1000) + 3600 };
                onCred('dev.' + btoa(unescape(encodeURIComponent(JSON.stringify(pl)))).replace(/=+$/, '') + '.dev');
            };
            return;
        }
        const draw = () => {
            if (el.dataset.drawn || !gisReady()) return;
            el.dataset.drawn = '1';
            google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: 'signin_with', locale: LANG, width: 280,
                click_listener: () => { pending = onCred; } });
        };
        draw();
        if (!el.dataset.drawn) {
            const t = setInterval(() => { draw(); if (el.dataset.drawn) clearInterval(t); }, 300);
            setTimeout(() => clearInterval(t), 15000);
        }
    }

    // ---------------------------------------------------------- attendance box (index pages)
    // Attendance only through the QR code shown on the screen (as on the MFM site): the QR opens this page
    // with ?att=<code>; after sign-in the attendance is sent automatically. There is no code field.
    const QR_CODE = (new URLSearchParams(location.search).get('att') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    let qrSent = false;

    function renderAttendance(result) {
        const box = $('att-box');
        const u = user('cred');
        box.style.display = QR_CODE || result ? '' : 'none';   // nothing to show until a QR code is scanned
        if (!QR_CODE && !result) return;
        if (!u) {
            box.innerHTML = `<p>${TXT.signinQr}</p><div class="g-btn"></div><p class="login-msg" aria-live="polite"></p>`;
            signInButton(box.querySelector('.g-btn'), cred => {
                const p = decodeJwt(cred);
                if (!p || !ALLOWED.includes(String(p.email).split('@')[1])) {
                    box.querySelector('.login-msg').textContent = TXT.wrongDomain;
                    return;
                }
                store.set('cred', cred);
                renderAttendance();
            });
            return;
        }
        box.innerHTML = `<p>${TXT.signedAs} <strong>${esc(u.name)}</strong> (${esc(u.email)})
            <button class="btn btn-outline btn-sm" id="att-logout" type="button">${TXT.logout}</button></p>
            <p class="att-msg ${result ? result.cls : ''}" id="att-msg" aria-live="polite">${result ? esc(result.text) : TXT.sending}</p>`;
        $('att-logout').onclick = () => { store.del('cred'); renderAttendance(result); };
        if (result || qrSent) return;
        qrSent = true;
        api({ action: 'attend', credential: u.credential, code: QR_CODE }).then(j => {
            history.replaceState(null, '', location.pathname + location.hash);
            if (j.ok) renderAttendance({ cls: 'ok', text: j.already ? TXT.attAlready(j.session) : TXT.attOk(j.session) });
            else if (j.error === 'token') { store.del('cred'); qrSent = false; renderAttendance(); }
            else renderAttendance({ cls: 'err', text: j.error === 'code' ? TXT.errCode : TXT.errNet });
        }).catch(() => { qrSent = false; renderAttendance({ cls: 'err', text: TXT.errNet }); });
    }

    // ---------------------------------------------------------- instructor panel (index pages)
    const isInstructor = email => (CFG.INSTRUCTORS || []).map(e => e.toLowerCase()).includes(String(email || '').toLowerCase());
    let codeTimer = null, clockTimer = null, examInfo = null, clockSkew = 0;
    const hhmm = ms => new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    // big clock on the projected code screen: current time and, while the exam is open, the closing time and the time left
    function clockTick() {
        const c = $('tp-clock');
        if (!c) { clearInterval(clockTimer); return; }
        const now = Date.now() + clockSkew;
        let html = `<div class="cd-now">${new Date(now).toLocaleTimeString('en-GB')}</div>`;
        if (examInfo && examInfo.open && examInfo.closeAt) {
            const s = Math.max(0, Math.round((examInfo.closeAt - now) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
            html += `<div class="cd-left${s < 300 ? ' low' : ''}">Exam closes at ${hhmm(examInfo.closeAt)} · time left ${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(sec).padStart(2, '0')}</div>`;
        }
        c.innerHTML = html;
    }

    function renderTeacher() {
        const box = $('teacher-box'), btn = $('teacher-btn');
        clearInterval(codeTimer);
        const t = user('teacher');
        if (!t || !isInstructor(t.email)) {
            box.hidden = true;
            btn.textContent = TXT.teacherBtn;
            btn.onclick = () => {
                if (!box.hidden) { box.hidden = true; return; }
                box.hidden = false;
                box.innerHTML = `<p>${TXT.teacherPrompt}</p><div class="g-btn"></div><p class="login-msg" aria-live="polite"></p>`;
                signInButton(box.querySelector('.g-btn'), cred => {
                    const p = decodeJwt(cred);
                    if (!p || !isInstructor(p.email)) { box.querySelector('.login-msg').textContent = TXT.teacherDenied; return; }
                    store.set('teacher', cred);
                    renderTeacher();
                });
            };
            return;
        }
        btn.textContent = `${TXT.logout} (${t.email})`;
        btn.onclick = () => { store.del('teacher'); renderTeacher(); };
        box.hidden = false;
        box.innerHTML = `<div class="tp-row"><label for="tp-session">${TXT.session}</label> <select id="tp-session"></select>
              <button class="btn btn-primary btn-sm" id="tp-show" type="button">${TXT.showCode}</button>
              <button class="btn btn-outline btn-sm" id="tp-full" type="button">${TXT.full}</button></div>
            <div class="code-display" id="tp-display" hidden>
              <div class="cd-label" id="tp-label"></div>
              <div class="cd-main"><div class="cd-code" id="tp-code"></div><div class="cd-qr" id="tp-qr"></div></div>
              <div class="cd-url" id="tp-url"></div><div class="cd-next" id="tp-next"></div>
              <div class="cd-clock" id="tp-clock" aria-live="off"></div>
            </div>
            <div class="tp-exam" id="tp-exam"></div>
            <p class="login-msg" id="tp-msg" aria-live="polite"></p>
            <div id="tp-res"></div>`;
        $('tp-full').onclick = () => { const d = $('tp-display'); if (!d.hidden && d.requestFullscreen) d.requestFullscreen(); };
        $('tp-show').onclick = () => showCode();
        status();
    }

    function teacherCall(body) {
        const t = user('teacher');
        if (!t) { renderTeacher(); return Promise.reject(new Error('expired')); }
        return api(Object.assign({ credential: t.credential }, body)).then(j => {
            if (!j.ok && j.error === 'token') { store.del('teacher'); renderTeacher(); throw new Error('token'); }
            return j;
        });
    }

    function fillSessions(sessions) {
        const sel = $('tp-session');
        if (!sel || sel.options.length) return;
        sel.innerHTML = sessions.map(([id, label]) => `<option value="${esc(id)}">${esc(label)}</option>`).join('');
        const today = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '');
        const hit = sessions.find(([, label]) => label.includes(today.split(' ').slice(0, 2).join(' ')));
        if (hit) sel.value = hit[0];
    }

    function loadQr() {
        if (window.QRCode) return Promise.resolve();
        return new Promise((res, rej) => {
            const s = document.createElement('script');
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
            s.onload = res; s.onerror = rej;
            document.head.appendChild(s);
        });
    }

    function showCode() {
        clearInterval(codeTimer);
        const session = $('tp-session').value;
        teacherCall({ action: 'code', session }).then(j => {
            if (!j.ok) { $('tp-msg').textContent = j.error; return; }
            const skew = j.now - Date.now();
            clockSkew = skew; clearInterval(clockTimer); clockTick(); clockTimer = setInterval(clockTick, 1000);
            const base = location.origin + location.pathname.replace(/[^/]*$/, '');
            const url = session === 'EXAM' ? `${base}exam.html` : `${base}?att=${j.code}#attendance`;
            $('tp-display').hidden = false;
            $('tp-label').textContent = j.label;
            $('tp-code').textContent = j.code;
            $('tp-url').textContent = base.replace(/^https?:\/\//, '') + '  →  ' + TXT.title;
            loadQr().then(() => {
                const q = $('tp-qr');
                q.innerHTML = '';
                new QRCode(q, { text: url, width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M });
            }).catch(() => { $('tp-qr').textContent = ''; });
            const tick = () => {
                const left = Math.max(0, Math.round((j.next - (Date.now() + skew)) / 1000));
                $('tp-next').textContent = TXT.changes(left);
                if (left <= 0) showCode();
            };
            tick();
            codeTimer = setInterval(tick, 1000);
            renderExamCtl(j);
        }).catch(() => { $('tp-msg').textContent = TXT.errNet; });
    }

    function status() {
        return teacherCall({ action: 'status' }).then(j => {
            fillSessions(j.sessions || []);
            renderExamCtl(j);
        }).catch(() => { /* handled in teacherCall */ });
    }

    function renderExamCtl(j) {
        if (j.sessions) fillSessions(j.sessions);
        if (!j.attendance && !j.exam) return;
        if (typeof j.exam === 'boolean') { status(); return; }
        const ex = j.exam, box = $('tp-exam');
        examInfo = ex; clockTick();
        box.innerHTML = `<p><strong class="${ex.open ? 'ok' : 'err'}">${ex.open ? TXT.examOpen : TXT.examClosed}</strong> · ${TXT.counts(ex.started, ex.submitted)}</p>
            <div class="tp-row">
              <label for="tp-close">${TXT.closeAt}</label> <input id="tp-close" type="time" value="${ex.closeAt ? new Date(ex.closeAt).toTimeString().slice(0, 5) : ''}">
              <label><input type="checkbox" id="tp-score" ${ex.showScore ? 'checked' : ''}> ${TXT.showScore}</label>
            </div>
            <div class="tp-row">
              <button class="btn ${ex.open ? 'btn-outline' : 'btn-secondary'} btn-sm" id="tp-toggle" type="button">${ex.open ? TXT.closeExam : TXT.openExam}</button>
              <button class="btn btn-outline btn-sm" id="tp-final" type="button">${TXT.finalize}</button>
              <button class="btn btn-outline btn-sm" id="tp-refresh" type="button">${TXT.refresh}</button>
              <button class="btn btn-secondary btn-sm" id="tp-results" type="button">${TXT.results}</button>
            </div>
            <div id="tp-bank"></div>`;
        renderBank(j.bank);
        $('tp-results').onclick = showResults;
        $('tp-toggle').onclick = () => {
            const hm = $('tp-close').value;
            let closeAt = null;
            if (hm) { const d = new Date(); const [h, m] = hm.split(':'); d.setHours(+h, +m, 0, 0); closeAt = d.getTime(); }
            teacherCall({ action: 'exam_toggle', open: !ex.open, closeAt, showScore: $('tp-score').checked }).then(r => {
                renderExamCtl(r);
                $('tp-msg').textContent = r.ok ? '' : r.error === 'draw' ? TXT.drawShort + ' ' + r.detail.join(' ') : r.error;
            });
        };
        $('tp-score').onchange = () => teacherCall({ action: 'exam_toggle', open: ex.open, closeAt: ex.closeAt, showScore: $('tp-score').checked }).then(renderExamCtl);
        $('tp-final').onclick = () => teacherCall({ action: 'finalize' }).then(r => { $('tp-msg').textContent = TXT.finalized(r.finalized || 0); status(); });
        $('tp-refresh').onclick = status;
    }

    // ---------------------------------------------------------- instructor: question bank, collaborators and the draw per part
    function renderBank(b) {
        const box = $('tp-bank');
        if (!box || !b) return;
        const parts = [...new Set([...Object.keys(b.counts), ...Object.keys(b.config.draw), ...Object.keys(b.config.cases)])];
        const C = TXT.drawCols;
        const row = k => { const c = b.counts[k] || { questions: 0, slots: 0, cases: 0, chart: 0, table: 0 };
            return `<tr><td><strong>${esc(k)}</strong></td><td>${c.questions}</td><td>${c.slots}</td><td>${c.cases}</td><td>${c.chart}</td><td>${c.table}</td>
                <td><input type="number" min="0" max="200" class="tp-num" data-k="${esc(k)}" data-f="draw" value="${b.config.draw[k] || 0}"></td>
                <td><input type="number" min="0" max="20" class="tp-num" data-k="${esc(k)}" data-f="cases" value="${b.config.cases[k] || 0}"></td></tr>`; };
        box.innerHTML = `<h3>${TXT.bankTitle}</h3>
            <p><strong class="${b.locked ? 'err' : 'ok'}">${b.locked ? TXT.bankLocked : TXT.bankOpen}</strong>
               <button class="btn btn-outline btn-sm" id="tp-lock" type="button">${b.locked ? TXT.unlock : TXT.lock}</button>
               <a class="btn btn-outline btn-sm" href="questions.html">${TXT.openBank}</a></p>
            <div class="tp-scroll"><table class="tp-table"><thead><tr>${C.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${parts.map(row).join('')}</tbody></table></div>
            <div class="tp-row"><label for="tp-newpart">${TXT.addPart}</label> <input id="tp-newpart" maxlength="30" size="12">
              <button class="btn btn-secondary btn-sm" id="tp-draw" type="button">${TXT.saveDraw}</button></div>
            <p>${TXT.paperLen(b.paperLength)}</p>
            ${b.warnings.map(w => `<p class="err">${esc(w)}</p>`).join('')}
            <div class="tp-row tp-col"><label for="tp-collab">${TXT.collabLbl}</label>
              <textarea id="tp-collab" rows="3">${esc(b.collaborators)}</textarea>
              <button class="btn btn-outline btn-sm" id="tp-collab-save" type="button">${TXT.saveCollab}</button></div>`;
        $('tp-lock').onclick = () => teacherCall({ action: 'bank_unlock', lock: !b.locked }).then(j => j.ok ? renderExamCtl(j) : ($('tp-msg').textContent = j.error));
        $('tp-draw').onclick = () => {
            const cfg = { draw: {}, cases: {} };
            box.querySelectorAll('.tp-num').forEach(i => { cfg[i.dataset.f][i.dataset.k] = Number(i.value) || 0; });
            const np = $('tp-newpart').value.trim().replace(/[^A-Za-z0-9_-]/g, '');
            if (np && !(np in cfg.draw)) { cfg.draw[np] = 0; cfg.cases[np] = 0; }
            teacherCall({ action: 'config_set', config: cfg }).then(renderExamCtl);
        };
        $('tp-collab-save').onclick = () => teacherCall({ action: 'config_set', collaborators: $('tp-collab').value }).then(renderExamCtl);
    }

    // ---------------------------------------------------------- instructor: grades and per-student report
    const hm = t => t ? new Date(t).toTimeString().slice(0, 5) : '';
    const grade = r => (r.score / 10).toFixed(2);
    // exits from the exam page: up to 3 tolerated, 4 to 10 cost 1 point, more than 10 cost 2 points
    const penalty = r => r.focus > 10 ? 2 : r.focus > 3 ? 1 : 0;
    const adjusted = r => Math.max(0, r.score / 10 - penalty(r)).toFixed(2);
    const mins = r => Math.round(((r.submitted || Math.min(Date.now(), r.deadline)) - r.started) / 60000);

    function showResults() {
        teacherCall({ action: 'results' }).then(j => {
            const box = $('tp-res');
            if (!j || !j.ok || !box) return;
            const rows = j.rows.slice().sort((a, b) => a.name.localeCompare(b.name));
            if (!rows.length) { box.innerHTML = `<p>${TXT.resNone}</p>`; return; }
            const P = (j.parts || []).map(p => p[0]);
            const C = [...TXT.resCols.slice(0, 5), ...P.map(TXT.resPart), ...TXT.resCols.slice(5)];
            const bp = r => P.map(k => (r.byPart || {})[k] || 0);
            box.innerHTML = `<h3>${TXT.resTitle} (${rows.length})</h3>
                <p><button class="btn btn-outline btn-sm" id="tp-csv" type="button">${TXT.resCsv}</button></p>
                <p>${TXT.resRule}</p>
                <div class="tp-scroll"><table class="tp-table"><thead><tr>${C.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>
                ${rows.map((r, i) => `<tr class="${r.submitted ? '' : 'open'}"><td>${esc(r.name)}</td><td>${esc(r.email)}</td><td>${grade(r)}</td><td class="${penalty(r) ? 'warn' : ''}"><strong>${adjusted(r)}</strong></td>
                    <td>${r.correct} / ${r.n}</td>${bp(r).map(v => `<td>${v}</td>`).join('')}<td>${r.answered} / ${r.n}</td><td class="${r.focus ? 'warn' : ''}">${r.focus}</td>
                    <td>${hm(r.started)}</td><td>${r.submitted ? hm(r.submitted) : TXT.resOpen}</td><td>${mins(r)}</td>
                    <td><button class="btn btn-outline btn-sm" data-i="${i}" type="button">${TXT.resView}</button></td></tr>`).join('')}
                </tbody></table></div>`;
            box.querySelectorAll('button[data-i]').forEach(b => b.onclick = () => showReport(rows[+b.dataset.i].email));
            $('tp-csv').onclick = () => {
                const q = v => `"${String(v).replace(/"/g, '""')}"`;
                const csv = [C.slice(0, C.length - 1).map(q).join(',')].concat(rows.map(r => [r.name, r.email, grade(r), adjusted(r), r.correct, ...bp(r), r.answered, r.focus,
                    hm(r.started), r.submitted ? hm(r.submitted) : TXT.resOpen, mins(r)].map(q).join(','))).join('\r\n');
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' }));
                a.download = 'exam_results.csv';
                a.click();
            };
        });
    }

    function showReport(email) {
        teacherCall({ action: 'results', email }).then(j => {
            const box = $('tp-res');
            if (!j || !j.ok || !box) return;
            const rv = j.review;
            let html = '', lastCase, nCase = 0;
            rv.paper.questions.forEach((q, n) => {
                if (q.case && q.case !== lastCase) html += `<div class="ex-case"><h3>${TXT.resCase} ${++nCase}: ${rv.paper.cases[q.case].title}</h3>${rv.paper.cases[q.case].html}</div>`;
                lastCase = q.case;
                const a = rv.answers[q.k], key = rv.key[q.k], given = a !== undefined && a !== null;
                html += `<div class="ex-q ex-rev ${given && a === key ? 'ok' : 'bad'}"><div class="ex-num">${TXT.resQ} ${n + 1}${given ? '' : ` · ${TXT.resNoAns}`}</div>
                    <div class="ex-stem">${q.stem}</div>
                    ${q.options.map((o, i) => `<div class="ex-opt ${i === key ? 'right' : i === a ? 'wrong' : ''}">
                        <span class="ex-letter">${'abcde'[i]})</span> <span>${o}${i === key ? ` <em>(${TXT.resRight}${i === a ? ', ' + TXT.resYours : ''})</em>` : i === a ? ` <em>(${TXT.resYours})</em>` : ''}</span></div>`).join('')}
                  </div>`;
            });
            box.innerHTML = `<p><button class="btn btn-outline btn-sm" id="tp-back" type="button">${TXT.resBack}</button></p>
                <h3>${esc(j.name)} (${esc(j.email)})</h3>
                <p><strong>${TXT.resCols[2]}: ${grade(j)} · ${TXT.resCols[3]}: ${adjusted(j)}</strong> · ${TXT.resCols[4]}: ${j.correct} / ${j.n}${Object.keys(j.byPart || {}).map(k => ` · ${esc(k)}: ${j.byPart[k]}`).join('')}
                   · ${hm(j.started)}–${j.submitted ? hm(j.submitted) : TXT.resOpen} · ${TXT.resLeft(j.focus)}</p>
                <div class="tp-report">${html}</div>`;
            $('tp-back').onclick = showResults;
            box.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // ---------------------------------------------------------- entry
    window.BA_PORTAL = { ENABLED, DEV, TXT, LANG, CFG, api, user, store, decodeJwt, signInButton, esc, ALLOWED };

    document.addEventListener('DOMContentLoaded', () => {
        const sec = $('attendance');
        if (!sec) return;
        if (!ENABLED) { sec.hidden = true; document.querySelectorAll('a[href="#attendance"]').forEach(a => a.parentElement.hidden = true); return; }
        sec.hidden = false;
        $('att-title').textContent = TXT.title;
        $('exam-note').textContent = TXT.examNote;
        $('exam-link').textContent = TXT.examLink;
        renderTeacher();   // the site has no attendance: only the exam and the instructor panel
    });
})();
