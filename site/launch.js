/* Home Screen mode is a UI gate, not proof of installation or access control. */
(function () {
  "use strict";
  var query = window.matchMedia("(display-mode: standalone)");
  function isStandalone() { return navigator.standalone === true || query.matches; }
  function render() {
    var ready = isStandalone();
    document.getElementById("clip-landing").hidden = ready;
    document.getElementById("quiet-app").hidden = !ready;
    document.documentElement.dataset.quietMode = ready ? "standalone" : "browser";
    if (ready && window.location.hash === "#addquiet") window.location.hash = "#home";
  }
  window.QuietLaunch = {isStandalone: isStandalone};
  if (query.addEventListener) query.addEventListener("change", render);
  else if (query.addListener) query.addListener(render);
  window.addEventListener("pageshow", render);
  render();
})();
