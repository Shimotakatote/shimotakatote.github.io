/* "Ask about me" box on the homepage. Sends the chat to the ask-roland Worker
   (worker/README.md) and shows the reply as plain text. No dependencies.
   The box stays hidden until data-endpoint on #ask holds the Worker URL. */
(function(){
  "use strict";
  var box = document.getElementById("ask");
  if (!box) return;

  var endpoint = box.getAttribute("data-endpoint") || "";
  // Local testing only: ?chat=http://localhost:8787 on a localhost page.
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    var o = new URLSearchParams(location.search).get("chat");
    if (o) endpoint = o;
  }
  if (!endpoint) return;
  endpoint = endpoint.replace(/\/+$/, "") + "/chat";

  var EMAIL = "rolandbonhuang@gmail.com";
  var MAX_CHARS = 500, MAX_TURNS = 6;
  var form = box.querySelector("form");
  var input = box.querySelector("input");
  var button = box.querySelector("button[type=submit]");
  var chips = box.querySelector(".ask-chips");
  var log = box.querySelector(".ask-log");
  var history = [];
  var busy = false;

  var MESSAGES = {
    too_long: "That question is too long. Please keep it under " + MAX_CHARS + " characters.",
    rate_limited: "That's a lot of questions at once. Please wait a minute and try again.",
    resting: "The bot is resting for today. Email Roland at " + EMAIL + " and he'll answer you himself.",
    network: "I couldn't reach the bot just now. Please try again, or email Roland at " + EMAIL + "."
  };

  function line(cls, text){
    var d = document.createElement("div");
    d.className = cls;
    d.textContent = text;
    log.appendChild(d);
    return d;
  }

  function setBusy(on){
    busy = on;
    button.disabled = on;
    input.setAttribute("aria-busy", on ? "true" : "false");
  }

  function ask(q){
    var text = (q || "").trim();
    if (!text || busy) return;
    if (text.length > MAX_CHARS) { line("ask-a ask-note", MESSAGES.too_long); return; }
    if (chips) { chips.remove(); chips = null; }
    line("ask-q", text);
    input.value = "";
    history.push({ role: "user", content: text });
    var thinking = line("ask-a ask-thinking", "Thinking…");
    setBusy(true);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history.slice(-MAX_TURNS) })
    }).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(body){ return { ok: r.ok, status: r.status, body: body }; });
    }).then(function(res){
      thinking.remove();
      if (res.ok && res.body.reply) {
        line("ask-a", res.body.reply);
        history.push({ role: "assistant", content: res.body.reply });
        return;
      }
      history.pop(); // the question got no answer, so don't send it again as context
      var key = res.body.error || (res.status === 429 ? "rate_limited" : "resting");
      line("ask-a ask-note", MESSAGES[key] || MESSAGES.resting);
    }).catch(function(){
      thinking.remove();
      history.pop();
      line("ask-a ask-note", MESSAGES.network);
    }).then(function(){
      setBusy(false);
      input.focus();
    });
  }

  form.addEventListener("submit", function(e){ e.preventDefault(); ask(input.value); });
  if (chips) chips.addEventListener("click", function(e){
    var b = e.target.closest("button");
    if (b) ask(b.textContent);
  });
  box.hidden = false;
})();
