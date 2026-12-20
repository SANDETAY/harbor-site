(function () {
  var url = window.HARBOR_PUBLIC_TESTFLIGHT_LINK;
  if (!url || typeof url !== "string") return;

  url = url.trim();
  if (!/^https:\/\/testflight\.apple\.com\/join\/[A-Za-z0-9]+\/?$/.test(url)) return;

  var links = document.querySelectorAll("[data-public-testflight]");
  for (var i = 0; i < links.length; i++) {
    links[i].setAttribute("href", url);
    if (links[i].hasAttribute("data-public-testflight-label")) {
      links[i].textContent = url.replace(/^https:\/\//, "");
    }
  }
})();
