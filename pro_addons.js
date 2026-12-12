(function () {
  const LANG_NAMES = [
    ['uz', "O'zbekcha"],
    ['ru', 'Русский'],
    ['en', 'English'],
    ['tr', 'Türkçe'],
    ['de', 'Deutsch'],
    ['ko', '한국어'],
    ['ar', 'العربية']
  ];

  S.habits = Store.get('habits', []);
  S.note = Store.get('note', '');
  S.daily = Store.get('daily', [
    { id: 1, time: '07:30', title: 'Ertalabki reja va chigalyozdi', cat: 'health', done: false },
    { id: 2, time: '09:00', title: 'Asosiy loyiha ustida chuqur fokus', cat: 'work', done: false },
    { id: 3, time: '14:00', title: "Yangi bilim va ko'nikmalar o'rganish", cat: 'study', done: false }
  ]);
  S.vision = Store.get('vision', [
    { id: 101, title: 'Shaxsiy texnologik loyihani ishga tushirish', year: '2027', why: 'Foydali raqamli mahsulot yaratish va jamoa tuzish', pct: 35 }
  ]);

  const saveHabits = () => Store.set('habits', S.habits);
  const saveDaily  = () => Store.set('daily', S.daily);
  const saveVision = () => Store.set('vision', S.vision);

  function getRank() {
    const doneTasks = S.tasks.filter(t => t.done).length * 25;
    const doneDaily = S.daily.filter(d => d.done).length * 20;
    const focusMin = Object.values(S.focus).reduce((a, b) => a + (b.min || 0), 0) * 2;
    const habitHits = S.habits.reduce((a, h) => a + (h.days ? h.days.length : 0), 0) * 15;
    const xp = doneTasks + doneDaily + focusMin + habitHits;
    const lvl = Math.floor(xp / 200) + 1;
    const titles = ['Cadet', 'Pilot', 'Navigator', 'Captain', 'Admiral', 'Galactic Master'];
    const title = titles[Math.min(titles.length - 1, Math.floor((lvl - 1) / 2))];
    return { xp, lvl, title, pct: Math.round(((xp % 200) / 200) * 100) };
  }

  // Insert Daily Schedule, Future Vision, Habits into main navigation
  NAV.splice(1, 0, 'daily', 'vision', 'habits');

  // 1) APPLE-STYLE DAILY SCHEDULE VIEW
  views.daily = function (v) {
    const blockColors = {
      work: '#0a84ff',
      study: '#bf5af2',
      health: '#30d158',
      personal: '#ff9f0a'
    };
    const blockLabels = {
      work: T().bWork,
      study: T().bStudy,
      health: T().bHealth,
      personal: T().bPersonal
    };

    v.innerHTML = `
      <div class="card" style="margin-bottom:18px">
        <div class="card-head">
          <div class="card-title">${iconBadge('daily')}<div><div>${T().daily}</div><small style="color:var(--mu);font-weight:400">${T().dailySub}</small></div></div>
          <span class="tag p-low" id="dlCount"></span>
        </div>
        <div class="row">
          <input id="dlTime" type="time" value="09:00" style="flex:0;min-width:115px">
          <input id="dlTitle" placeholder="${T().dailyPh}" maxlength="100">
          <select id="dlCat" style="flex:0;min-width:135px">
            <option value="work">${T().bWork}</option>
            <option value="study">${T().bStudy}</option>
            <option value="health">${T().bHealth}</option>
            <option value="personal">${T().bPersonal}</option>
          </select>
          <button class="btn pri" id="dlAdd">${T().add}</button>
        </div>
      </div>
      <div id="dlList"></div>`;

    const draw = () => {
      const sorted = [...S.daily].sort((a, b) => (a.time || '').localeCompare(b.time || ''));
      const doneN = sorted.filter(x => x.done).length;
      $('#dlCount').textContent = `${doneN} / ${sorted.length}`;
      $('#dlList').innerHTML = sorted.map(item => `
        <div class="sched-item ${item.done ? 'done' : ''}">
          <div class="sched-time">${esc(item.time || '--:--')}</div>
          <span class="sched-bar" style="background:${blockColors[item.cat] || '#38bdf8'}"></span>
          <div>
            <div class="sched-title">${esc(item.title)}</div>
            <div class="sched-sub">${esc(blockLabels[item.cat] || item.cat)}</div>
          </div>
          <div class="row" style="gap:6px">
            <input type="checkbox" data-dc="${item.id}" ${item.done ? 'checked' : ''} style="width:18px;height:18px;min-width:18px;cursor:pointer">
            <button class="btn sm" data-de="${item.id}">${rawIcon('edit')}</button>
            <button class="btn sm" data-dd="${item.id}">${rawIcon('trash')}</button>
          </div>
        </div>`).join('') || `<div class="card"><div class="empty">${T().empty}</div></div>`;

      $('#dlList').querySelectorAll('[data-dc]').forEach(cb => cb.onchange = () => {
        const it = S.daily.find(x => x.id == cb.dataset.dc);
        it.done = cb.checked;
        saveDaily();
        Sound.beep(cb.checked ? 880 : 480);
        draw();
      });

      $('#dlList').querySelectorAll('[data-dd]').forEach(btn => btn.onclick = () => {
        S.daily = S.daily.filter(x => x.id != btn.dataset.dd);
        saveDaily();
        Sound.beep(320);
        draw();
      });

      $('#dlList').querySelectorAll('[data-de]').forEach(btn => btn.onclick = async () => {
        const it = S.daily.find(x => x.id == btn.dataset.de);
        const r = await modal(T().edit, [
          { k: 'time', label: T().time, type: 'time', value: it.time },
          { k: 'title', label: T().dailyPh, value: it.title },
          { k: 'cat', label: T().dailyBlock, value: it.cat, opts: Object.entries(blockLabels) }
        ]);
        if (r && r.title.trim()) {
          Object.assign(it, { time: r.time || it.time, title: r.title.trim().slice(0, 100), cat: r.cat });
          saveDaily();
          draw();
        }
      });
    };

    const addItem = () => {
      const title = $('#dlTitle').value.trim();
      if (!title) return;
      S.daily.push({ id: Date.now(), time: $('#dlTime').value || '09:00', title, cat: $('#dlCat').value, done: false });
      saveDaily();
      $('#dlTitle').value = '';
      Sound.beep(740);
      draw();
    };

    $('#dlAdd').onclick = addItem;
    $('#dlTitle').onkeydown = e => { if (e.key === 'Enter') addItem(); };
    draw();
  };

  // 2) FUTURE VISION / GOALS VIEW (Kelajakda nima qilmoqchi ekanligini yozish)
  views.vision = function (v) {
    v.innerHTML = `
      <div class="card" style="margin-bottom:18px">
        <div class="card-head">
          <div class="card-title">${iconBadge('vision')}<div><div>${T().vision}</div><small style="color:var(--mu);font-weight:400">${T().visionSub}</small></div></div>
        </div>
        <div class="grid" style="grid-template-columns:2fr 1fr 1fr">
          <input id="vsTitle" placeholder="${T().visionTitle}" maxlength="100">
          <input id="vsYear" placeholder="${T().visionWhen}" value="2027" maxlength="20">
          <input id="vsPct" type="number" min="0" max="100" value="10" placeholder="${T().visionProg}">
        </div>
        <div class="row" style="margin-top:10px">
          <input id="vsWhy" placeholder="${T().visionWhy}" maxlength="180">
          <button class="btn pri" id="vsAdd">${T().add}</button>
        </div>
      </div>
      <div class="grid" id="vsGrid"></div>`;

    const draw = () => {
      $('#vsGrid').innerHTML = S.vision.map(g => {
        const pct = Math.min(100, Math.max(0, Number(g.pct) || 0));
        return `
          <div class="goal-card">
            <div class="goal-top">
              <div class="card-title">${iconBadge('trophy', true)}<span>${esc(g.title)}</span></div>
              <span class="goal-year">${esc(g.year || '2030')}</span>
            </div>
            <p style="margin:0;color:var(--mu);font-size:0.9rem;line-height:1.45">${esc(g.why || '')}</p>
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:4px">
                <span>Progress</span><b>${pct}%</b>
              </div>
              <div class="bar" style="margin:0"><i style="width:${pct}%"></i></div>
            </div>
            <div class="row" style="justify-content:flex-end;margin-top:4px">
              <button class="btn sm" data-vp="${g.id}">+10%</button>
              <button class="btn sm" data-ve="${g.id}">${rawIcon('edit')}</button>
              <button class="btn sm" data-vd="${g.id}">${rawIcon('trash')}</button>
            </div>
          </div>`;
      }).join('') || `<div class="card"><div class="empty">${T().empty}</div></div>`;

      $('#vsGrid').querySelectorAll('[data-vp]').forEach(btn => btn.onclick = () => {
        const g = S.vision.find(x => x.id == btn.dataset.vp);
        g.pct = Math.min(100, (Number(g.pct) || 0) + 10);
        saveVision();
        Sound.beep(840);
        draw();
      });

      $('#vsGrid').querySelectorAll('[data-vd]').forEach(btn => btn.onclick = () => {
        S.vision = S.vision.filter(x => x.id != btn.dataset.vd);
        saveVision();
        Sound.beep(320);
        draw();
      });

      $('#vsGrid').querySelectorAll('[data-ve]').forEach(btn => btn.onclick = async () => {
        const g = S.vision.find(x => x.id == btn.dataset.ve);
        const r = await modal(T().edit, [
          { k: 'title', label: T().visionTitle, value: g.title },
          { k: 'why', label: T().visionWhy, value: g.why },
          { k: 'year', label: T().visionWhen, value: g.year },
          { k: 'pct', label: T().visionProg, type: 'number', value: g.pct }
        ]);
        if (r && r.title.trim()) {
          Object.assign(g, {
            title: r.title.trim().slice(0, 100),
            why: (r.why || '').trim().slice(0, 180),
            year: (r.year || '').trim().slice(0, 20),
            pct: Math.min(100, Math.max(0, Number(r.pct) || 0))
          });
          saveVision();
          draw();
        }
      });
    };

    const addGoal = () => {
      const title = $('#vsTitle').value.trim();
      if (!title) return;
      S.vision.unshift({
        id: Date.now(),
        title,
        year: $('#vsYear').value.trim() || '2027',
        why: $('#vsWhy').value.trim(),
        pct: Math.min(100, Math.max(0, Number($('#vsPct').value) || 0))
      });
      saveVision();
      $('#vsTitle').value = '';
      $('#vsWhy').value = '';
      Sound.beep(780);
      draw();
    };

    $('#vsAdd').onclick = addGoal;
    $('#vsTitle').onkeydown = e => { if (e.key === 'Enter') addGoal(); };
    draw();
  };

  // 3) HABITS TRACKER
  views.habits = function (v) {
    const today = day();
    v.innerHTML = `
      <div class="card">
        <div class="card-title">${iconBadge('habits', true)}<span>${T().habits}</span></div>
        <div class="row">
          <input id="hbIn" placeholder="${T().habitPh}" maxlength="80">
          <button class="btn pri" id="hbAdd">${T().add}</button>
        </div>
        <div id="hbList" style="margin-top:12px"></div>
      </div>`;

    const draw = () => {
      $('#hbList').innerHTML = S.habits.map(h => {
        const days = h.days || [];
        const checked = days.includes(today);
        return `
          <div class="task ${checked ? 'done' : ''}">
            <input type="checkbox" data-hi="${h.id}" ${checked ? 'checked' : ''}>
            <span class="t">${esc(h.title)}</span>
            <span class="tag p-med">${days.length} d</span>
            <button class="btn sm" data-hd="${h.id}">${rawIcon('trash')}</button>
          </div>`;
      }).join('') || `<div class="empty">${T().empty}</div>`;

      $('#hbList').querySelectorAll('[data-hi]').forEach(cb => cb.onchange = () => {
        const h = S.habits.find(x => x.id == cb.dataset.hi);
        h.days = h.days || [];
        if (cb.checked && !h.days.includes(today)) h.days.push(today);
        if (!cb.checked) h.days = h.days.filter(d => d !== today);
        saveHabits();
        Sound.beep(cb.checked ? 880 : 440);
        draw();
      });

      $('#hbList').querySelectorAll('[data-hd]').forEach(btn => btn.onclick = () => {
        S.habits = S.habits.filter(x => x.id != btn.dataset.hd);
        saveHabits();
        draw();
      });
    };

    const addH = () => {
      const val = $('#hbIn').value.trim();
      if (!val) return;
      S.habits.unshift({ id: Date.now(), title: val, days: [] });
      saveHabits();
      $('#hbIn').value = '';
      Sound.beep(720);
      draw();
    };

    $('#hbAdd').onclick = addH;
    $('#hbIn').onkeydown = e => { if (e.key === 'Enter') addH(); };
    draw();
  };

  // Dashboard additions: Rank/XP + Quick Notes + Future Vision preview
  const prevDash = views.dash;
  views.dash = function (v) {
    prevDash(v);
    const rk = getRank();
    const grid = v.querySelector('.grid');

    const rankCard = document.createElement('div');
    rankCard.className = 'card';
    rankCard.innerHTML = `
      <div class="card-title">${iconBadge('crown', true)}<span>${T().rank}: LVL ${rk.lvl}</span></div>
      <div class="big">${rk.title}</div>
      <div class="bar"><i style="width:${rk.pct}%"></i></div>
      <small>${rk.xp} XP</small>`;

    const noteCard = document.createElement('div');
    noteCard.className = 'card';
    noteCard.innerHTML = `
      <div class="card-title">${iconBadge('note', true)}<span>${T().notes}</span></div>
      <textarea id="quickNote" rows="3" placeholder="${T().notePh}">${esc(S.note)}</textarea>`;

    grid.append(rankCard, noteCard);
    $('#quickNote').oninput = e => {
      S.note = e.target.value;
      Store.set('note', S.note);
    };
  };

  // Focus additions: Cosmic Breath 4-4-4-4
  const prevFocus = views.focus;
  views.focus = function (v) {
    prevFocus(v);
    const box = document.createElement('div');
    box.className = 'card';
    box.style.cssText = 'max-width:480px;margin:16px auto 0;text-align:center';
    box.innerHTML = `
      <div class="card-title" style="justify-content:center">${iconBadge('planet', true)}<span>${T().breath}</span></div>
      <div id="brOrb" style="width:96px;height:96px;margin:16px auto;border-radius:50%;border:2px solid var(--ac);display:grid;place-items:center;transition:transform 4s ease-in-out,box-shadow 4s ease-in-out">
        <b id="brTxt" class="mono">4s</b>
      </div>
      <button class="btn pri" id="brBtn">${T().start}</button>`;
    v.append(box);

    let brTimer = null, step = 0;
    const phases = [
      { key: 'inhale', scale: 'scale(1.32)', glow: '0 0 32px rgba(56,189,248,0.55)' },
      { key: 'hold',   scale: 'scale(1.32)', glow: '0 0 32px rgba(192,132,252,0.55)' },
      { key: 'exhale', scale: 'scale(0.88)', glow: '0 0 12px rgba(56,189,248,0.2)' },
      { key: 'hold',   scale: 'scale(0.88)', glow: '0 0 12px rgba(192,132,252,0.2)' }
    ];

    $('#brBtn').onclick = () => {
      if (brTimer) {
        clearInterval(brTimer);
        brTimer = null;
        $('#brBtn').textContent = T().start;
        $('#brOrb').style.transform = 'scale(1)';
        $('#brTxt').textContent = '4s';
        return;
      }
      $('#brBtn').textContent = T().pause;
      const runStep = () => {
        const p = phases[step % 4];
        $('#brTxt').textContent = T()[p.key];
        $('#brOrb').style.transform = p.scale;
        $('#brOrb').style.boxShadow = p.glow;
        Sound.beep(step % 2 === 0 ? 620 : 480, 0.06);
        step++;
      };
      runStep();
      brTimer = setInterval(runStep, 4000);
      timers.push(brTimer);
    };
  };

  // Settings additions: 7 languages + JSON Export/Import
  const prevSettings = views.settings;
  views.settings = function (v) {
    prevSettings(v);
    const sel = $('#sl');
    if (sel) {
      sel.innerHTML = LANG_NAMES.map(([k, l]) => `<option value="${k}" ${S.lang === k ? 'selected' : ''}>${l}</option>`).join('');
    }
    const g = v.querySelector('.card .grid');
    const bk = document.createElement('div');
    bk.innerHTML = `
      <h3>${T().backup}</h3>
      <div class="row">
        <button class="btn" id="expJson">${T().exportBtn}</button>
        <button class="btn" id="impJson">${T().importBtn}</button>
        <input type="file" id="impFile" accept=".json" hidden>
      </div>`;
    g.append(bk);

    $('#expJson').onclick = () => {
      const data = { tasks: S.tasks, daily: S.daily, vision: S.vision, events: S.events, rems: S.rems, habits: S.habits, focus: S.focus, note: S.note };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = `timebox2090-backup-${day()}.json`;
      a.click();
    };

    $('#impJson').onclick = () => $('#impFile').click();
    $('#impFile').onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (d.tasks) { S.tasks = d.tasks; Store.set('tasks', S.tasks); }
        if (d.daily) { S.daily = d.daily; saveDaily(); }
        if (d.vision) { S.vision = d.vision; saveVision(); }
        if (d.events) { S.events = d.events; Store.set('events', S.events); }
        if (d.rems) { S.rems = d.rems; Store.set('rems', S.rems); }
        if (d.habits) { S.habits = d.habits; saveHabits(); }
        if (d.focus) { S.focus = d.focus; Store.set('focus', S.focus); }
        if (typeof d.note === 'string') { S.note = d.note; Store.set('note', S.note); }
        toast(T().saved);
        render();
      } catch (err) {
        toast('JSON Error');
      }
    };
  };
})();
