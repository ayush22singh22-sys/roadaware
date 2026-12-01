// Copy contact email
(function () {
  var btn = document.getElementById("cp");
  var em = document.getElementById("em");
  if (!btn || !em) return;
  function done() {
    btn.textContent = "Copied";
    setTimeout(function () { btn.textContent = "Copy"; }, 1600);
  }
  btn.addEventListener("click", function () {
    var text = em.textContent.trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var r = document.createRange();
      r.selectNodeContents(em);
      var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      try { document.execCommand("copy"); } catch (e) {}
      s.removeAllRanges(); done();
    }
  });
})();

// Only one clip plays at a time
document.querySelectorAll(".clip video").forEach(function (v, _, all) {
  v.addEventListener("play", function () {
    all.forEach(function (o) { if (o !== v) o.pause(); });
  });
});
