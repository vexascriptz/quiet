/* Quiet DNS setup: screens, settings and the profile download. Depends on core.js. */
(function () {
  var TOGGLES = ["enabled", "block_ads", "block_adult", "use_tls", "bootstrap_ips", "failover"];
  var SCREENS = ["home", "guide", "filters", "connection", "profile", "install", "privacy", "settings"];
  var THEME_KEY = "quiet.theme";
  var KEYS_KEY = "quiet.showKeys";
  var FILTER_LABEL = {"default": "Standard", "family": "Family", "unfiltered": "Unfiltered"};
  var ACTIVE_SUB = {
    "default": "Designed to block ads and trackers after installation.",
    "family": "Designed to block ads, trackers and adult sites after installation.",
    "unfiltered": "Encryption-only configuration."
  };
  var state = {enabled: true, block_ads: true, block_adult: false, use_tls: false, bootstrap_ips: true, failover: false};

  function $(id) { return document.getElementById(id); }

  // What the profile will contain. Adult blocking always includes ad blocking.
  function normalized() {
    var s = {};
    TOGGLES.forEach(function (k) { s[k] = state[k]; });
    if (s.block_adult) { s.block_ads = true; }
    return s;
  }

  function hostOf(url) {
    return url.replace(/^https:\/\//, "").replace(/\/dns-query$/, "");
  }

  function fileName(s) {
    var base = s.enabled ? FILTER_LABEL[QuietCore.resolverKey(s)] : "Paused";
    if (s.use_tls) { base += "-TLS"; }
    if (s.failover) { base += "-Failover"; }
    return "Quiet-DNS-" + base + ".mobileconfig";
  }

  function render() {
    var s = normalized();
    var key = QuietCore.resolverKey(s);
    var r = QuietCore.RESOLVERS[key];
    var transport = s.use_tls ? "TLS" : "HTTPS";

    TOGGLES.forEach(function (id) { $(id).checked = s[id]; });
    $("block_ads").disabled = state.block_adult;
    $("note-block_ads").hidden = !state.block_adult;

    // Home screen widget
    $("widget").classList.toggle("is-on", s.enabled);
    $("w-title").textContent = s.enabled ? "Quiet DNS configuration" : "Pause profile selected";
    $("w-sub").textContent = s.enabled ? ACTIVE_SUB[key] : "The generated profile is configured to pause DNS.";
    $("w-meta").textContent = s.enabled
      ? FILTER_LABEL[key] + " filter, using " + transport
      : "Your settings are kept in the paused profile.";

    // Profile screen
    var host = s.use_tls ? r.dot + " on port 853" : hostOf(r.doh) + " on port 443";
    $("summary").textContent = QuietCore.summary(s);
    $("fact-state").textContent = s.enabled
      ? "Configured for the " + FILTER_LABEL[key] + " filter"
      : "Paused. Your network's normal DNS is used.";
    $("fact-host").textContent = s.enabled ? host : host + " (off while paused)";
    $("fact-proto").textContent = s.use_tls ? "DNS over TLS" : "DNS over HTTPS";
    $("fact-ips").textContent = s.bootstrap_ips
      ? (r.ipv4.length + r.ipv6.length) + " addresses included"
      : "Not included";
    $("warn").hidden = !(s.enabled && s.failover);
    var standard = s.enabled && key === "default" && !s.use_tls && s.bootstrap_ips && !s.failover;
    $("standard-download").hidden = !standard;
    $("download").hidden = standard;
    $("download").textContent = s.enabled ? "Download custom profile" : "Download paused profile";
    $("next-step").textContent = s.enabled
      ? "Install in Settings. Verify the profile is listed and test DNS afterwards."
      : "Install it to pause Quiet DNS. Install the normal profile again to turn it back on.";
    $("consent").textContent = QuietCore.consentText(s);
    $("xml").textContent = QuietCore.profileXML(s, 1);
  }

  function download() {
    if (!window.QuietLaunch || !QuietLaunch.isStandalone()) return;
    var s = normalized();
    var name = fileName(s);
    // Apple profile format version is fixed at 1.
    var xml = QuietCore.profileXML(s, 1);
    try {
      var blob = new Blob([xml], {type: "application/x-apple-aspen-config"});
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      $("download-status").textContent = "Requested download of " + name +
        ". If nothing happens, allow downloads for this site.";
    } catch (err) {
      $("download-status").textContent = "The download didn't start. Try Safari.";
    }
  }

  // Screens are chosen by the URL hash, so every tile is a real link and works without a page reload.
  function current() {
    var name = (window.location.hash || "").replace(/^#/, "");
    return SCREENS.indexOf(name) >= 0 ? name : "home";
  }

  function show(name, moveFocus) {
    SCREENS.forEach(function (id) { $("screen-" + id).hidden = id !== name; });
    document.body.setAttribute("data-screen", name);
    if (moveFocus) {
      // Move focus to the new screen's title, so screen readers announce the change.
      $("title-" + name).focus({preventScroll: true});
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener("hashchange", function () { show(current(), true); });

  TOGGLES.forEach(function (id) {
    $(id).addEventListener("change", function () {
      state[id] = $(id).checked;
      if (id === "block_adult" && state.block_adult) { state.block_ads = true; }
      $("download-status").textContent = "";
      render();
    });
  });
  $("download").addEventListener("click", download);
  $("standard-download").addEventListener("click", function (event) {
    if (!window.QuietLaunch || !QuietLaunch.isStandalone()) event.preventDefault();
  });

  // Website preferences. They are remembered in this browser only, and never touch the profile.
  // Storage can be blocked (private windows, some previews), so every read and write is guarded.
  function readPref(key, fallback) {
    try {
      var value = window.localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch (err) {
      return fallback;
    }
  }

  function savePref(key, value) {
    try { window.localStorage.setItem(key, value); } catch (err) { /* keep working without memory */ }
  }

  function applyTheme(value) {
    var root = document.documentElement;
    if (value === "light" || value === "dark") {
      root.setAttribute("data-theme", value);
    } else {
      value = "system";
      root.removeAttribute("data-theme");
    }
    document.querySelectorAll('input[name="theme"]').forEach(function (radio) {
      radio.checked = radio.value === value;
    });
  }

  function applyKeys(on) {
    document.body.classList.toggle("hide-keys", !on);
    $("show_keys").checked = on;
  }

  document.querySelectorAll('input[name="theme"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      applyTheme(radio.value);
      savePref(THEME_KEY, radio.value);
    });
  });
  $("show_keys").addEventListener("change", function () {
    applyKeys($("show_keys").checked);
    savePref(KEYS_KEY, $("show_keys").checked ? "1" : "0");
  });

  applyTheme(readPref(THEME_KEY, "system"));
  applyKeys(readPref(KEYS_KEY, "1") === "1");

  render();
  show(current(), false);
})();
