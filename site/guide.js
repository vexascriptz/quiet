/* Guided setup. All checklist confirmations are manual; no device management APIs. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var ids = ["guide-downloaded", "guide-installed", "guide-verified"];
  var key = "quiet.setup.v1";
  var device = $("guide-device");
  function read() {
    try { return JSON.parse(sessionStorage.getItem(key) || "{}") || {}; }
    catch (_) { return {}; }
  }
  function configuration() {
    return ["enabled", "block_ads", "block_adult", "use_tls", "bootstrap_ips", "failover"].map(function (id) { return $(id).checked; }).join(",");
  }
  function save() {
    try {
      sessionStorage.setItem(key, JSON.stringify({
        device: device.value,
        configuration: configuration(),
        steps: ids.map(function (id) { return $(id).checked; })
      }));
    } catch (_) { /* Works without storage. */ }
  }
  function render() {
    var mac = device.value === "mac";
    $("guide-ios").hidden = mac;
    $("guide-mac").hidden = !mac;
    $("guide-expiry").hidden = mac;
    var count = ids.filter(function (id) { return $(id).checked; }).length;
    $("guide-progress").value = count;
    $("guide-count").textContent = count + " of 3 steps confirmed";
    $("guide-result").textContent = count === 3
      ? "Setup checklist complete. You reported a successful browser DNS test."
      : "Setup not fully confirmed. Complete the remaining steps.";
  }
  var previous = read();
  if (previous.device === "mac" || previous.device === "ios") device.value = previous.device;
  ids.forEach(function (id, i) {
    $(id).checked = previous.configuration === configuration() && Array.isArray(previous.steps) && previous.steps[i] === true;
    $(id).addEventListener("change", function () { render(); save(); });
  });
  function reset() {
    ids.forEach(function (id) { $(id).checked = false; });
    render(); save();
  }
  device.addEventListener("change", reset);
  $("guide-reset").addEventListener("click", reset);
  // Any newly requested configuration invalidates the previous manual confirmation.
  document.addEventListener("change", function (e) {
    if (["enabled", "block_ads", "block_adult", "use_tls", "bootstrap_ips", "failover"].indexOf(e.target.id) !== -1) reset();
  });
  function value(dict, name) {
    if (!dict) return null;
    var children = Array.from(dict.children);
    var i = children.findIndex(function (el) { return el.tagName === "key" && el.textContent === name; });
    return i < 0 ? null : children[i + 1] || null;
  }
  function is(el, tag, text) { return !!el && el.tagName === tag && el.textContent.trim() === text; }
  function valid(xml) {
    var doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.querySelector("parsererror") || doc.documentElement.tagName !== "plist") return false;
    var outer = doc.documentElement.firstElementChild;
    var payloads = value(outer, "PayloadContent");
    if (!payloads || payloads.tagName !== "array" || payloads.children.length !== 1) return false;
    var payload = payloads.firstElementChild;
    var dns = value(payload, "DNSSettings");
    return is(value(outer, "PayloadType"), "string", "Configuration")
      && is(value(outer, "PayloadVersion"), "integer", "1")
      && is(value(payload, "PayloadType"), "string", "com.apple.dnsSettings.managed")
      && is(value(payload, "PayloadVersion"), "integer", "1")
      && is(value(dns, "DNSProtocol"), "string", "HTTPS")
      && is(value(dns, "ServerURL"), "string", "https://dns.adguard-dns.com/dns-query");
  }
  $("guide-health").addEventListener("click", async function () {
    var button = $("guide-health");
    var result = $("guide-health-result");
    button.disabled = true;
    result.textContent = "Checking the hosted file…";
    var controller = new AbortController();
    var timeout = setTimeout(function () { controller.abort(); }, 8000);
    try {
      var response = await fetch("profiles/Quiet-DNS-Standard.mobileconfig", {
        cache: "no-store", credentials: "omit", signal: controller.signal
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      if (!valid(await response.text())) {
        result.textContent = "The server returned an unexpected profile. Do not install that file.";
      } else {
        var mime = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
        result.textContent = "Standard profile structure verified. " +
          (mime === "application/x-apple-aspen-config"
            ? "Apple profile MIME type is correct."
            : "The host is not using Apple's profile MIME type; Safari installation may need additional testing.");
      }
    } catch (_) {
      result.textContent = "Could not check the hosted file. Make sure Quiet is served over HTTPS and try again.";
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
    }
  });
  render();
})();
