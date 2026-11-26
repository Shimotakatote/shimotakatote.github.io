/* Release ruler for the Staff Chrome extension write-up. No dependencies.
   Colours come from site.css (.ruler svg line, .ruler text), so it follows light and dark. */
(function(){
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function el(name, attrs, parent){
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var ruler = document.getElementById("ruler");
  if (!ruler) return;
  var x0 = 4, x1 = 296, yb = 28;
  el("line", {x1:x0, y1:yb, x2:x1, y2:yb, "stroke-width":1}, ruler);
  for (var v = 1; v <= 56; v++){
    var x = x0 + (v - 1) * (x1 - x0) / 55, tall = (v === 1 || v === 56) ? 18 : (v % 5 === 0 ? 11 : 6);
    el("line", {x1:x.toFixed(2), y1:yb, x2:x.toFixed(2), y2:yb - tall, "stroke-width":(v === 1 || v === 56) ? 1.6 : .8}, ruler);
  }
  var a = el("text", {x:x0, y:yb + 20}, ruler); a.textContent = "v0.3.1";
  var b = el("text", {x:x1, y:yb + 20, "text-anchor":"end"}, ruler); b.textContent = "v0.3.56";
  var c = el("text", {x:x0, y:yb + 40}, ruler); c.textContent = "55 releases in about a month";
})();
