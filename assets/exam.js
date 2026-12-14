// ============================================================
// IoT & Blockchain: online exam page (exam.html). Uses assets/portal.js (sign-in, backend calls).
// The questions arrive from the backend after sign-in and the room code; answers are saved on the
// server while the student works and graded there.
// ============================================================
(function () {
    'use strict';
    const P = window.BA_PORTAL;
    const $ = id => document.getElementById(id);
    const T = {
        signin: 'Sign in with your ASE Google account (@stud.ase.ro), or with the Google account of the personal e-mail address you gave the faculty, to start or resume the exam. You will then type your family name and first name.',
        wrongDomain: 'This account is not admitted to the exam. Please sign in with your ASE account (@stud.ase.ro), or with the Google account of the e-mail address on the class list.',
        signedAs: 'Signed in as', logout: 'Sign out',
        nameLbl: 'Family name and first name', badName: 'Type your family name and your first name, as in the student register.',
        codeLbl: 'Exam code shown on the screen', start: 'Start the exam', starting: 'Starting…',
        closed: 'The exam is not open yet. Wait for the instructor, then try again.',
        badCode: 'This code is not valid now. Check it on the screen (it changes every 5 minutes) and try again.',
        expired: 'Your sign-in has expired. Sign out and sign in again.', net: 'No connection to the server. Try again.',
        disabled: 'The online exam is not configured yet.',
        orEmail: 'No Google account for the e-mail address on the class list (for example a Yahoo address)? Get a sign-in code by e-mail:',
        emailLbl: 'E-mail address on the class list', sendCode: 'Send me a code', codeSent: 'A 6-digit code was sent to this address (check also the spam folder). It is valid for 10 minutes.',
        mailCodeLbl: 'Code from the e-mail', verify: 'Sign in',
        notListed: 'This address is not on the class list. Use your @stud.ase.ro account, or the address you gave the faculty.',
        waitCode: 'A code was sent less than a minute ago. Wait a moment, then try again.', manyCodes: 'Too many codes were requested for this address. Try again in an hour, or use your @stud.ase.ro account.',
        badMailCode: 'This code is not right. Check the e-mail and try again.', noMailCode: 'This code has expired or was used too many times. Ask for a new one.',
        left: 'Time left', answered: (a, n) => `Answered ${a} / ${n}`,
        saved: t => `Saved ${t}`, saving: 'Saving…', unsaved: 'Not saved yet: retrying…',
        submit: 'Submit the exam', confirmQ: (a, n) => `You answered ${a} of ${n} questions. After submitting you cannot change your answers.`,
        confirmYes: 'Submit now', confirmNo: 'Back to the exam',
        other: 'This exam was opened in another window or device. Reload this page to continue here.',
        done: t => `Your answers were submitted at ${t}. You may close this page.`,
        score: s => `Score: ${s.correct} of ${s.n} answers correct, ${s.total} / 100 (grade ${(s.total / 10).toFixed(2)} out of 10).`,
        reviewTitle: 'Your answers and the correct answers', yours: 'your answer', right: 'correct answer', none: 'Not answered',
        timeUp: 'Time is over: your answers are being submitted.',
        question: 'Question', caseLbl: 'Case', navLbl: 'Go to question', navTitle: (n, a) => `Question ${n}${a ? ', answered' : ', not answered'}`
    };

    const state = { email: null, token: null, deadline: 0, skew: 0, paper: null, answers: {}, focus: 0,
                    dirty: false, saving: false, finished: false, timer: null, saveTimer: null };

    function fmtTime(ms) { return new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }

    // ---------------------------------------------------------- stage 1-2: sign-in and code
    function renderGate(msg) {
        const box = $('exam-gate');
        box.hidden = false;
        $('exam-paper').hidden = true;
        if (!P.ENABLED) { box.innerHTML = `<p>${T.disabled}</p>`; return; }
        const u = P.user('cred');
        if (!u) {
            box.innerHTML = `<p>${T.signin}</p><div class="g-btn"></div><p class="login-msg" aria-live="polite">${msg || ''}</p>
              <p>${T.orEmail}</p>
              <form class="att-form" id="em-form" autocomplete="off">
                <label for="em-addr">${T.emailLbl}</label>
                <input id="em-addr" type="email" maxlength="120" spellcheck="false" required>
                <button class="btn btn-outline" type="submit" id="em-send">${T.sendCode}</button>
                <div id="em-step2" hidden>
                  <label for="em-code">${T.mailCodeLbl}</label>
                  <input id="em-code" class="code-input" inputmode="numeric" maxlength="6" spellcheck="false">
                  <button class="btn btn-primary" type="button" id="em-verify">${T.verify}</button>
                </div>
              </form>
              <p class="att-msg" id="em-msg" aria-live="polite"></p>`;
            const em = () => $('em-addr').value.trim().toLowerCase(), emMsg = (t, err) => { const m = $('em-msg'); m.className = 'att-msg' + (err ? ' err' : ''); m.textContent = t; };
            $('em-form').onsubmit = ev => {
                ev.preventDefault();
                P.api({ action: 'email_code', email: em() }).then(j => {
                    if (j.ok) { $('em-step2').hidden = false; emMsg(T.codeSent); $('em-code').focus(); return; }
                    emMsg(j.error === 'notlisted' ? T.notListed : j.error === 'wait' ? T.waitCode : j.error === 'many' ? T.manyCodes : T.net, true);
                }).catch(() => emMsg(T.net, true));
            };
            $('em-verify').onclick = () => {
                P.api({ action: 'email_verify', email: em(), code: $('em-code').value.trim() }).then(j => {
                    if (j.ok && j.credential) { P.store.set('cred', j.credential); tryStart(''); return; }
                    emMsg(j.error === 'badcode' ? T.badMailCode : j.error === 'nocode' ? T.noMailCode : j.error === 'notlisted' ? T.notListed : T.net, true);
                }).catch(() => emMsg(T.net, true));
            };
            P.signInButton(box.querySelector('.g-btn'), cred => {
                const p = P.decodeJwt(cred);
                if (!p) { box.querySelector('.login-msg').textContent = T.wrongDomain; return; }
                P.store.set('cred', cred);
                tryStart('');
            });
            return;
        }
        box.innerHTML = `<p>${T.signedAs} <strong>${P.esc(u.name)}</strong> (${P.esc(u.email)})
              <button class="btn btn-outline btn-sm" id="ex-logout" type="button">${T.logout}</button></p>
            <form class="att-form" id="ex-form" autocomplete="off">
              <label for="ex-name">${T.nameLbl}</label>
              <input id="ex-name" maxlength="80" autocomplete="name" spellcheck="false" required value="${P.esc(P.store.get('fullName') || '')}">
              <label for="ex-code">${T.codeLbl}</label>
              <input id="ex-code" class="code-input" maxlength="6" autocapitalize="characters" spellcheck="false" required>
              <button class="btn btn-primary" type="submit">${T.start}</button>
            </form>
            <p class="att-msg err" id="ex-msg" aria-live="polite">${msg || ''}</p>`;
        $('ex-logout').onclick = () => { P.store.del('cred'); renderGate(); };
        $('ex-form').onsubmit = ev => { ev.preventDefault(); P.store.set('fullName', $('ex-name').value.trim()); tryStart($('ex-code').value); };
    }

    function tryStart(code) {
        const u = P.user('cred');
        if (!u) { renderGate(T.expired); return; }
        const m = $('ex-msg');
        if (m) { m.className = 'att-msg'; m.textContent = T.starting; }
        P.api({ action: 'exam_start', credential: u.credential, code, fullName: P.store.get('fullName') || '' }).then(j => {
            if (j.ok && j.finished) { showDone(j); return; }
            if (j.ok) { begin(j); return; }
            if (j.error === 'token') { P.store.del('cred'); renderGate(P.ALLOWED.includes(String(u.email).split('@')[1]) ? T.expired : T.wrongDomain); return; }
            renderGate(j.error === 'closed' ? T.closed : code === '' ? '' : j.error === 'code' ? T.badCode : j.error === 'name' ? T.badName : T.net);
        }).catch(() => renderGate(T.net));
    }

    // ---------------------------------------------------------- stage 3: the paper
    function begin(j) {
        Object.assign(state, { email: j.email, token: j.token, deadline: j.deadline, skew: j.now - Date.now(),
                               paper: j.paper, answers: j.answers || {}, finished: false });
        $('exam-gate').hidden = true;
        const root = $('exam-paper');
        root.hidden = false;
        const qs = j.paper.questions;
        let html = '', lastCase = undefined, n = 0, nCase = 0;
        qs.forEach(q => {
            if (q.case && q.case !== lastCase) {
                html += `<div class="ex-case"><h3>${T.caseLbl} ${++nCase}: ${j.paper.cases[q.case].title}</h3>${j.paper.cases[q.case].html}</div>`;
            }
            lastCase = q.case;
            n++;
            html += `<fieldset class="ex-q" id="q${q.k}"><legend><span class="ex-num">${T.question} ${n}</span></legend>
                <div class="ex-stem">${q.stem}</div>
                ${q.options.map((o, i) => `<label class="ex-opt"><input type="radio" name="a${q.k}" value="${i}" ${state.answers[q.k] === i ? 'checked' : ''}>
                    <span class="ex-letter">${'abcde'[i]})</span> <span>${o}</span></label>`).join('')}
              </fieldset>`;
        });
        html += `<div class="ex-end"><button class="btn btn-primary btn-lg" id="ex-submit" type="button">${T.submit}</button></div>`;
        $('ex-body').innerHTML = html;
        // question navigator: one button per question, filled once answered; a click scrolls to the question
        $('ex-nav').innerHTML = qs.map((q, i) => `<button type="button" class="ex-nav-btn" data-k="${q.k}">${i + 1}</button>`).join('');
        $('ex-nav').onclick = ev => {
            const b = ev.target.closest('.ex-nav-btn');
            if (b) document.getElementById('q' + b.dataset.k).scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
        $('ex-who').textContent = `${j.name} (${j.email})`;
        $('ex-body').onchange = ev => {
            const t = ev.target;
            if (t.type !== 'radio') return;
            state.answers[Number(t.name.slice(1))] = Number(t.value);
            state.dirty = true;
            progress();
            clearTimeout(state.saveTimer);
            state.saveTimer = setTimeout(save, 1200);
        };
        $('ex-submit').onclick = confirmSubmit;
        progress();
        clearInterval(state.timer);
        state.timer = setInterval(tick, 1000);
        tick();
        setInterval(() => { if (state.dirty) save(); }, 30000);
    }

    function progress() {
        const n = state.paper.questions.length, a = Object.keys(state.answers).filter(k => state.answers[k] !== null).length;
        $('ex-progress').textContent = T.answered(a, n);
        $('ex-nav').querySelectorAll('.ex-nav-btn').forEach(b => {
            const v = state.answers[b.dataset.k], done = v !== undefined && v !== null;
            b.classList.toggle('done', done);
            b.title = T.navTitle(b.textContent, done);
        });
        return [a, n];
    }

    function tick() {
        if (state.finished) return;
        const left = state.deadline - (Date.now() + state.skew);
        const s = Math.max(0, Math.floor(left / 1000));
        $('ex-timer').textContent = `${T.left} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
        $('ex-timer').classList.toggle('low', s < 300);
        if (left <= 0) { clearInterval(state.timer); $('ex-save').textContent = T.timeUp; save(true); }
    }

    function save(submit) {
        if (state.finished || (state.saving && !submit)) return;
        state.saving = true;
        state.dirty = false;
        $('ex-save').textContent = T.saving;
        P.api({ action: submit ? 'exam_submit' : 'exam_save', email: state.email, token: state.token,
                answers: state.answers, focus: state.focus }).then(j => {
            state.saving = false;
            if (j.ok && j.finished) { showDone(j); return; }
            if (j.ok) { $('ex-save').textContent = T.saved(fmtTime(j.saved)); $('ex-save').classList.remove('err'); return; }
            if (j.error === 'session') { state.finished = true; clearInterval(state.timer); $('ex-save').textContent = T.other; $('ex-save').classList.add('err'); return; }
            throw new Error(j.error);
        }).catch(() => {
            state.saving = false;
            state.dirty = true;
            $('ex-save').textContent = T.unsaved;
            $('ex-save').classList.add('err');
            setTimeout(() => save(submit), 5000);
        });
    }

    function confirmSubmit() {
        const [a, n] = progress();
        const dlg = $('ex-dialog');
        $('ex-dialog-text').textContent = T.confirmQ(a, n);
        $('ex-yes').textContent = T.confirmYes;
        $('ex-no').textContent = T.confirmNo;
        dlg.hidden = false;
        $('ex-no').onclick = () => { dlg.hidden = true; };
        $('ex-yes').onclick = () => { dlg.hidden = true; save(true); };
    }

    // ---------------------------------------------------------- stage 4: done
    // the submitted paper, read-only: the correct option in green, a wrong choice in red
    function reviewHtml(rv) {
        let html = '', lastCase, nCase = 0;
        rv.paper.questions.forEach((q, n) => {
            if (q.case && q.case !== lastCase) {
                html += `<div class="ex-case"><h3>${T.caseLbl} ${++nCase}: ${rv.paper.cases[q.case].title}</h3>${rv.paper.cases[q.case].html}</div>`;
            }
            lastCase = q.case;
            const a = rv.answers[q.k], key = rv.key[q.k], given = a !== undefined && a !== null;
            html += `<div class="ex-q ex-rev ${given && a === key ? 'ok' : 'bad'}"><div class="ex-num">${T.question} ${n + 1}${given ? '' : ` · ${T.none}`}</div>
                <div class="ex-stem">${q.stem}</div>
                ${q.options.map((o, i) => `<div class="ex-opt ${i === key ? 'right' : i === a ? 'wrong' : ''}">
                    <span class="ex-letter">${'abcde'[i]})</span> <span>${o}${i === key ? ` <em>(${T.right}${i === a ? ', ' + T.yours : ''})</em>` : i === a ? ` <em>(${T.yours})</em>` : ''}</span></div>`).join('')}
              </div>`;
        });
        return html;
    }

    function showDone(j) {
        state.finished = true;
        clearInterval(state.timer);
        $('exam-paper').hidden = true;
        const box = $('exam-gate');
        box.hidden = false;
        box.innerHTML = `<p class="ex-done">${T.done(fmtTime(j.submitted))}</p>` + (j.score ? `<p class="ex-score">${T.score(j.score)}</p>` : '');
        const rv = $('exam-review');
        rv.hidden = !j.review;
        if (j.review) rv.innerHTML = `<h2>${T.reviewTitle}</h2>` + reviewHtml(j.review);
        window.scrollTo(0, 0);
    }

    // while the paper is open: no copying, cutting, context menu or dragging of the questions (a deterrent, not a lock)
    ['copy', 'cut', 'contextmenu', 'dragstart'].forEach(ev => document.addEventListener(ev, e => {
        if (state.paper && !state.finished && e.target.closest && e.target.closest('#exam-paper')) e.preventDefault();
    }));

    document.addEventListener('visibilitychange', () => {
        if (document.hidden && state.paper && !state.finished) { state.focus++; state.dirty = true; }
    });
    window.addEventListener('beforeunload', ev => {
        if (state.paper && !state.finished && (state.dirty || state.saving)) { ev.preventDefault(); ev.returnValue = ''; }
    });

    document.addEventListener('DOMContentLoaded', () => {
        if (P.ENABLED && P.user('cred')) tryStart(''); else renderGate();
    });
})();
