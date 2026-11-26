/* Staff Chrome extension demo. A look-alike of the side panel with made-up data.
   It plays a short loop on its own, pauses while you hover or click, and every
   button works. No network calls, no libraries. Mounts into [data-panel-demo]. */
(function(){
  "use strict";

  var H = 3600, M = 60;
  var START = 14*H + 16*M;            // demo clock starts at 14:16
  var MEET = 14*H + 30*M;             // "Planning call" at 14:30
  var EMAIL = "dana@example.com";
  var TASKS = [
    {id:"fix", name:"Fix mailbox sync", proj:"Helpdesk"},
    {id:"rel", name:"Write release notes", proj:"Website"},
    {id:"bak", name:"Review backup alerts", proj:"Ops"}
  ];
  var EVENTS = [
    {t:"Focus time: write-ups", s:12*H+30*M, e:13*H+30*M},
    {t:"Support handover", s:13*H+45*M, e:14*H},
    {t:"Planning call, 14:30", s:MEET, e:15*H+30*M, next:true},
    {t:"Weekly sync", s:16*H, e:16*H+30*M}
  ];
  var GRID_FROM = 12, GRID_HOURS = 5, HOUR_PX = 28;
  var WEEK = [7.5, 6.8, 8.1, 7.2];    // Mon to Thu, in hours. Friday is "logged today".

  var IC = {
    refresh:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    gear:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    play:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    stop:'<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>',
    bell:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    video:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/></svg>',
    out:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
    pin:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.8V4h6v6.8l3 3.2H6z"/></svg>',
    close:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  function taskById(id){ for (var i = 0; i < TASKS.length; i++) if (TASKS[i].id === id) return TASKS[i]; return null; }
  function two(n){ return (n < 10 ? "0" : "") + n; }
  function hhmm(sec){ return two(Math.floor(sec / H) % 24) + ":" + two(Math.floor(sec % H / M)); }
  function clock(sec){ sec = Math.max(0, Math.floor(sec)); return Math.floor(sec / H) + ":" + two(Math.floor(sec % H / M)) + ":" + two(sec % M); }
  function hm(sec){ var m = Math.floor(sec / M); return Math.floor(m / 60) + "h " + two(m % 60) + "m"; }
  function mins(sec){ return Math.max(1, Math.round(sec / M)) + "m"; }

  var SHELL =
    '<div class="pd-frame">' +
      '<div class="pd-chrome" aria-hidden="true"><span class="pd-logo">S</span><b>Staff panel</b><span class="pd-sp"></span>' + IC.pin + IC.close + '</div>' +
      '<div class="pd-body" data-r="body">' +
        '<div class="pd-head"><p class="pd-date">Fri 9 Oct</p>' +
          '<button type="button" class="pd-ib" data-a="refresh" aria-label="Refresh">' + IC.refresh + '</button>' +
          '<button type="button" class="pd-ib" data-a="settings" aria-label="Settings">' + IC.gear + '</button></div>' +
        '<div class="pd-now">' +
          '<div class="pd-row pd-meet"><span class="pd-bell">' + IC.bell + '</span>' +
            '<div class="pd-tx"><strong data-r="meetT">Planning call</strong><small data-r="meetS"></small></div>' +
            '<span class="pd-clock" data-r="meetC" hidden></span>' +
            '<button type="button" class="pd-btn" data-a="join">' + IC.video + 'Join</button></div>' +
          '<div class="pd-row" data-r="timer"></div>' +
          '<div class="pd-row pd-claude" data-r="claude"><span class="pd-dot" aria-hidden="true"></span>' +
            '<div class="pd-tx"><strong>Claude Code</strong><small>Working on <span data-r="clTask"></span></small></div>' +
            '<button type="button" class="pd-btn pd-btn-2" data-a="keep">Keep</button>' +
            '<button type="button" class="pd-btn" data-a="switch">Switch</button></div>' +
        '</div>' +
        '<div class="pd-card"><div class="pd-card-h"><b>Schedule</b><button type="button" class="pd-link" data-a="link">Calendar</button></div><div class="pd-grid" data-r="grid"></div></div>' +
        '<div class="pd-card"><div class="pd-card-h"><b>Today</b><span>' + TASKS.length + ' tasks</span></div><div data-r="tasks"></div></div>' +
        '<div class="pd-card"><div class="pd-card-h"><b>Logged today</b><span data-r="last"></span></div>' +
          '<div class="pd-time"><div class="pd-tx"><span class="pd-clock" data-r="logged"></span><small>Mon to Fri</small></div><div class="pd-week" data-r="week" aria-hidden="true"></div></div></div>' +
        '<div class="pd-card" data-r="viewCard"><div class="pd-card-h"><b>View as customer</b></div>' +
          '<div class="pd-view"><input type="text" data-r="email" placeholder="name@company.com" aria-label="Customer email" autocomplete="off" spellcheck="false">' +
          '<button type="button" class="pd-btn" data-a="view">View</button></div></div>' +
        '<div class="pd-card"><div class="pd-card-h"><b>Links</b></div>' +
          '<button type="button" class="pd-lk" data-a="link">Customer portal' + IC.out + '</button>' +
          '<button type="button" class="pd-lk" data-a="link">Task board' + IC.out + '</button>' +
          '<button type="button" class="pd-lk" data-a="link">Support inbox' + IC.out + '</button></div>' +
      '</div>' +
      '<div class="pd-toast" data-r="toast" aria-hidden="true"></div>' +
      '<div class="pd-sr" data-r="say" role="status"></div>' +
    '</div>' +
    '<div class="pd-ctl"><span data-r="state"></span><span class="pd-ctl-b">' +
      '<button type="button" data-c="toggle">Pause</button><button type="button" data-c="replay">Replay</button></span></div>';

  function Demo(mount){
    var self = this;
    this.root = mount;
    this.reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    mount.classList.add("pd");
    mount.setAttribute("role", "group");
    mount.setAttribute("aria-label", "Interactive demo of the staff Chrome extension, with made-up data");
    if (mount.getAttribute("data-height")) mount.style.setProperty("--pd-h", mount.getAttribute("data-height") + "px");
    mount.innerHTML = SHELL;
    this.r = {};
    Array.prototype.forEach.call(mount.querySelectorAll("[data-r]"), function(el){ self.r[el.getAttribute("data-r")] = el; });
    this.frame = mount.querySelector(".pd-frame");

    this.playing = false; this.pausedBy = null; this.touched = false;
    this.visible = true; this.clockT = null; this.scriptT = null; this.toastT = null; this.timers = [];

    mount.addEventListener("click", function(e){ self.onClick(e); });
    this.r.email.addEventListener("input", function(){ self.touch(); });
    this.r.email.addEventListener("keydown", function(e){ if (e.key === "Enter") { e.preventDefault(); self.view(true); } });
    this.frame.addEventListener("pointerenter", function(e){ if (e.pointerType === "mouse") self.softPause(); });
    this.frame.addEventListener("pointerleave", function(e){ if (e.pointerType === "mouse" && !self.frame.matches(":focus-within")) self.softResume(); });
    this.frame.addEventListener("focusin", function(){ self.softPause(); });
    this.frame.addEventListener("focusout", function(e){ if (!self.frame.contains(e.relatedTarget) && !self.frame.matches(":hover")) self.softResume(); });
    var fig = mount.closest("figure"), cap = fig && fig.querySelector("figcaption");

    if (this.reduced){
      this.stillFrame();
      this.r.state.textContent = "Motion is off on your device, so this is a still view. The buttons still work.";
      mount.querySelector(".pd-ctl-b").hidden = true;
      if (cap) cap.textContent = "A still view of the extension with made-up data. The buttons work.";
      return;
    }
    if (cap && mount.getAttribute("data-caption")) cap.textContent = mount.getAttribute("data-caption");

    this.reset();
    this.playing = true;
    this.updateCtl();
    if ("IntersectionObserver" in window){
      new IntersectionObserver(function(entries){
        self.visible = entries[0].isIntersecting;
        self.schedule();
      }, {threshold:0.2}).observe(mount);
    }
    document.addEventListener("visibilitychange", function(){ self.schedule(); });
    this.schedule();
  }

  var P = Demo.prototype;

  // ---------- state ----------
  P.fresh = function(){
    return {now:START, run:null, resume:"bak", logged:225*M, lastAt:START - 25*M, claude:null, typing:-1, alertWas:false};
  };
  P.reset = function(){
    this.clearTimers();
    this.s = this.fresh();
    this.t = 0; this.step = 0; this.touched = false;
    this.r.email.value = "";
    this.r.body.scrollTop = 0;
    this.root.classList.remove("pd-fade");
    this.render();
  };
  P.stillFrame = function(){
    var s = this.s = this.fresh();
    s.now = MEET - 75;
    s.run = {id:"rel", start:s.now - 6*M - 12, via:"Claude Code"};
    s.logged = 225*M + 5*M; s.lastAt = s.now - 6*M - 12; s.resume = "fix";
    this.render();
  };

  P.startRun = function(id, via, quiet){
    var s = this.s;
    if (s.run && s.run.id === id) return;
    var note = s.run ? this.stopRun(true) : "";
    s.run = {id:id, start:s.now, via:via || ""};
    if (!quiet) this.toast((note ? note + " " : "") + "Timer on " + taskById(id).name + ".");
    this.render();
  };
  P.stopRun = function(quiet){
    var s = this.s;
    if (!s.run) return "";
    var took = s.now - s.run.start, t = taskById(s.run.id);
    s.logged += took; s.lastAt = s.now; s.resume = s.run.id; s.run = null;
    this.bump();
    var note = "Logged " + mins(took) + " to " + t.name + ".";
    if (!quiet) { this.toast(note); this.render(); }
    return note;
  };
  P.showClaude = function(id){ this.s.claude = id; this.render(); };
  P.switchToClaude = function(){
    var id = this.s.claude;
    if (!id) return;
    this.s.claude = null;
    this.startRun(id, "Claude Code");
  };

  // ---------- rendering ----------
  P.render = function(){
    var s = this.s, r = this.r, act = document.activeElement, keep = null;
    if (act && this.root.contains(act) && (r.timer.contains(act) || r.tasks.contains(act))) keep = {a:act.getAttribute("data-a"), id:act.getAttribute("data-id"), timer:r.timer.contains(act)};
    // timer row
    var html;
    if (s.run){
      var t = taskById(s.run.id);
      html = '<div class="pd-tx"><strong>' + t.name + '</strong><small>' + (s.run.via ? "via " + s.run.via : t.proj) + ' · since ' + hhmm(s.run.start) + '</small></div>' +
        '<span class="pd-clock" data-r="runC">' + clock(s.now - s.run.start) + '</span>' +
        '<button type="button" class="pd-round pd-stop" data-a="stop" aria-label="Stop timer">' + IC.stop + '</button>';
      r.timer.className = "pd-row";
    } else {
      html = '<div class="pd-tx"><strong>No timer running</strong><small>Resume ' + taskById(s.resume).name + '</small></div>' +
        '<span class="pd-key" aria-hidden="true">S</span>' +
        '<button type="button" class="pd-round pd-play" data-a="resume" aria-label="Resume ' + taskById(s.resume).name + '">' + IC.play + '</button>';
      r.timer.className = "pd-row pd-idle";
    }
    r.timer.innerHTML = html;
    r.runC = r.timer.querySelector("[data-r=runC]");
    // Claude Code row
    r.claude.classList.toggle("pd-on", !!s.claude);
    r.claude.inert = !s.claude;
    r.claude.setAttribute("aria-hidden", s.claude ? "false" : "true");
    r.clTask.textContent = s.claude ? taskById(s.claude).name : "";
    // tasks
    var rows = "";
    TASKS.forEach(function(t){
      var on = s.run && s.run.id === t.id;
      rows += '<div class="pd-task' + (on ? " pd-running" : "") + '" data-task="' + t.id + '"><div class="pd-tx"><strong>' + t.name + '</strong><small>' + t.proj + '</small></div>' +
        '<button type="button" class="pd-round ' + (on ? "pd-stop" : "pd-play") + '" data-a="task" data-id="' + t.id + '" aria-label="' + (on ? "Stop " : "Start ") + t.name + '">' + (on ? IC.stop : IC.play) + '</button></div>';
    });
    r.tasks.innerHTML = rows;
    // logged + week
    r.logged.textContent = hm(s.logged);
    var bars = "", max = 8.5;
    WEEK.concat([s.logged / H]).forEach(function(h, i){
      bars += '<i' + (i === 4 ? ' class="pd-today"' : '') + ' style="height:' + Math.max(3, Math.round(h / max * 32)) + 'px"></i>';
    });
    r.week.innerHTML = bars;
    // schedule grid
    var g = "";
    for (var h = 0; h <= GRID_HOURS; h++) g += '<div class="pd-hr" style="top:' + (h * HOUR_PX) + 'px"><span>' + two(GRID_FROM + h) + ':00</span></div>';
    EVENTS.forEach(function(ev, i){
      var top = (ev.s - GRID_FROM * H) / H * HOUR_PX, hgt = Math.max(16, (ev.e - ev.s) / H * HOUR_PX - 2);
      g += '<div class="pd-ev' + (ev.next ? " pd-ev-next" : "") + '" data-ev="' + i + '" style="top:' + top.toFixed(1) + 'px;height:' + hgt.toFixed(1) + 'px">' + ev.t + '</div>';
    });
    g += '<div class="pd-nowline" data-r="nowline"></div>';
    r.grid.innerHTML = g;
    r.nowline = r.grid.querySelector("[data-r=nowline]");
    r.evs = r.grid.querySelectorAll(".pd-ev");
    if (keep){
      var back = keep.timer ? r.timer.querySelector("button") : r.tasks.querySelector('[data-a=task][data-id="' + keep.id + '"]');
      if (back) back.focus();
    }
    this.paintClock();
  };

  // the parts that change every second
  P.paintClock = function(){
    var s = this.s, r = this.r, d = MEET - s.now;
    if (r.runC && s.run) r.runC.textContent = clock(s.now - s.run.start);
    var alert = d > 0 && d <= 120;
    this.root.classList.toggle("pd-alert", alert);
    r.meetC.hidden = !alert;
    if (alert){
      r.meetS.textContent = "starts in under 2 minutes";
      r.meetC.textContent = Math.floor(d / M) + ":" + two(d % M);
    } else if (d > 0){
      r.meetS.textContent = "starts in " + Math.ceil(d / M) + " min";
    } else {
      r.meetS.textContent = "started " + hhmm(MEET);
    }
    var ago = s.now - s.lastAt;
    r.last.textContent = "Last entry " + (ago < M ? "just now" : Math.floor(ago / M) + "m ago");
    var top = (s.now - GRID_FROM * H) / H * HOUR_PX;
    r.nowline.style.top = Math.min(GRID_HOURS * HOUR_PX, Math.max(0, top)).toFixed(1) + "px";
    EVENTS.forEach(function(ev, i){ if (r.evs[i]) r.evs[i].classList.toggle("pd-past", ev.e <= s.now); });
  };

  P.bump = function(){
    var el = this.r.logged;
    el.style.color = "var(--pd-accent)";
    this.later(function(){ el.style.color = ""; }, 900, true);
  };

  P.toast = function(msg){
    var el = this.r.toast;
    if (this.fromUser) this.r.say.textContent = msg;
    el.textContent = msg;
    el.classList.add("pd-on");
    clearTimeout(this.toastT);
    this.toastT = setTimeout(function(){ el.classList.remove("pd-on"); }, 2600);
  };

  // ---------- clicks ----------
  P.onClick = function(e){
    var c = e.target.closest("[data-c]");
    if (c){ c.getAttribute("data-c") === "replay" ? this.replay() : this.toggle(); return; }
    var b = e.target.closest("[data-a]");
    if (!b || !this.root.contains(b)) return;
    if (e.isTrusted) this.touch();
    this.fromUser = e.isTrusted;
    this.act(b.getAttribute("data-a"), b);
    this.fromUser = false;
  };
  P.act = function(a, b){
    var s = this.s, self = this;
    if (a === "task"){
      var id = b.getAttribute("data-id");
      if (s.run && s.run.id === id) this.stopRun(); else this.startRun(id, "");
    } else if (a === "stop") this.stopRun();
    else if (a === "resume") this.startRun(s.resume, "");
    else if (a === "switch") this.switchToClaude();
    else if (a === "keep"){ s.claude = null; this.render(); this.toast(s.run ? "Kept the timer on " + taskById(s.run.id).name + "." : "Okay."); }
    else if (a === "join") this.toast("Joining Planning call.");
    else if (a === "view") this.view(false);
    else if (a === "refresh"){
      b.classList.add("pd-spin");
      setTimeout(function(){ b.classList.remove("pd-spin"); self.toast("Everything is up to date."); }, 800);
    }
    else if (a === "settings") this.toast("Settings are off in this demo.");
    else if (a === "link") this.toast("Links are off in this demo.");
  };
  P.view = function(fromKey){
    if (fromKey) this.touch();
    var v = this.r.email.value.trim();
    this.toast(v ? "Opening the customer view for " + v + "." : "Type a customer's email first.");
  };

  // ---------- the loop ----------
  // each step: [second, action]
  P.STEPS = [
    [1.5,  function(d){ d.press(d.taskBtn("fix"), function(){ d.startRun("fix", ""); }); }],
    [7,    function(d){ d.showClaude("rel"); }],
    [9.5,  function(d){ d.s.now += 5*M; d.paintClock(); }],
    [10.6, function(d){ d.press(d.root.querySelector("[data-a=switch]"), function(){ d.switchToClaude(); }); }],
    [14.5, function(d){ d.scrollTo(d.r.viewCard); }],
    [15.4, function(d){ d.s.typing = 0; }],
    [17.9, function(d){ d.press(d.root.querySelector("[data-a=view]"), function(){ d.view(false); }); }],
    [20.6, function(d){ d.scrollTo(null); }],
    [22.5, function(d){ d.s.now = MEET - 120; d.paintClock(); }],
    [32.5, function(d){ d.press(d.root.querySelector("[data-a=join]"), function(){ d.toast("Joining Planning call."); }); }],
    [35,   function(d){ d.root.classList.add("pd-fade"); }],
    [35.6, function(d){ d.reset(); d.root.classList.remove("pd-fade"); }]
  ];

  P.taskBtn = function(id){ return this.root.querySelector('[data-a=task][data-id="' + id + '"]'); };
  P.press = function(el, fn){
    if (!el) { fn(); return; }
    el.classList.add("pd-pressed");
    this.later(function(){ el.classList.remove("pd-pressed"); fn(); }, 220);
  };
  P.scrollTo = function(card){
    var body = this.r.body;
    var top = card ? Math.max(0, card.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 12) : 0;
    if (body.scrollTo) body.scrollTo({top:top, behavior:"smooth"}); else body.scrollTop = top;
  };
  // timeouts that a replay or pause can cancel (keep = survive a reset)
  P.later = function(fn, ms, keep){
    var self = this, id = setTimeout(function(){ self.timers = self.timers.filter(function(x){ return x !== id; }); fn(); }, ms);
    if (!keep) this.timers.push(id);
  };
  P.clearTimers = function(){
    this.timers.forEach(clearTimeout); this.timers = [];
    Array.prototype.forEach.call(this.root.querySelectorAll(".pd-pressed"), function(e){ e.classList.remove("pd-pressed"); });
  };

  P.scriptTick = function(){
    this.t += 0.1;
    var s = this.s;
    if (s.typing >= 0){
      s.typing++;
      this.r.email.value = EMAIL.slice(0, s.typing);
      if (s.typing >= EMAIL.length) s.typing = -1;
    }
    while (this.step < this.STEPS.length && this.STEPS[this.step][0] <= this.t){
      var fn = this.STEPS[this.step][1];
      this.step++;
      fn(this);
    }
  };
  P.clockTick = function(){ this.s.now += 1; this.paintClock(); };

  // start or stop the two intervals to match visibility and play state
  P.schedule = function(){
    var self = this, live = this.visible && !document.hidden;
    if (live && !this.clockT) this.clockT = setInterval(function(){ self.clockTick(); }, 1000);
    if (!live && this.clockT){ clearInterval(this.clockT); this.clockT = null; }
    var run = live && this.playing;
    if (run && !this.scriptT) this.scriptT = setInterval(function(){ self.scriptTick(); }, 100);
    if (!run && this.scriptT){ clearInterval(this.scriptT); this.scriptT = null; }
  };

  // ---------- controls ----------
  P.softPause = function(){
    if (this.reduced || !this.playing) return;
    this.playing = false; this.pausedBy = "hover";
    this.schedule(); this.updateCtl();
  };
  P.softResume = function(){
    if (this.reduced || this.pausedBy !== "hover") return;
    this.playing = true; this.pausedBy = null;
    this.schedule(); this.updateCtl();
  };
  P.touch = function(){
    if (this.reduced) return;
    this.touched = true; this.playing = false; this.pausedBy = "user";
    this.clearTimers(); this.s.typing = -1;
    this.root.classList.remove("pd-fade");
    this.schedule(); this.updateCtl();
  };
  P.toggle = function(){
    if (this.reduced) return;
    if (this.playing){ this.playing = false; this.pausedBy = "user"; this.schedule(); this.updateCtl(); return; }
    if (this.touched) { this.replay(); return; }
    this.playing = true; this.pausedBy = null; this.schedule(); this.updateCtl();
  };
  P.replay = function(){
    if (this.reduced) return;
    this.reset();
    this.playing = true; this.pausedBy = null;
    this.schedule(); this.updateCtl();
  };
  P.updateCtl = function(){
    var st = this.r.state, btn = this.root.querySelector("[data-c=toggle]");
    if (this.playing){ st.textContent = "Playing a demo with made-up data"; btn.textContent = "Pause"; }
    else if (this.pausedBy === "hover"){ st.textContent = "Paused while you look"; btn.textContent = "Play"; }
    else if (this.touched){ st.textContent = "Your turn: the buttons work"; btn.textContent = "Play"; }
    else { st.textContent = "Paused"; btn.textContent = "Play"; }
  };

  function init(){
    Array.prototype.forEach.call(document.querySelectorAll("[data-panel-demo]"), function(m){
      if (!m.__pd) m.__pd = new Demo(m);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
