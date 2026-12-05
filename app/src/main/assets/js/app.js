  function openCashier(idx) {
    var c = cards[idx];
    if (!c) return;
    var cat = getCat(c.cat);
    var badge = document.getElementById("cashierCat");
    badge.textContent = cat[lang] || cat.es;
    badge.style.background = cat.color;
    document.getElementById("cashierTitle").textContent = c.title;
    document.getElementById("cashierBarcode").innerHTML = window.MARTUNA_BARCODE.renderSvg(c.code);
    document.getElementById("cashierNumber").textContent = formatRef(c.code);
    var ov = document.getElementById("modalCashier");
    ov.classList.add("open");
    ov.setAttribute("aria-hidden", "false");
  }

  function closeCashier() {
    var ov = document.getElementById("modalCashier");
    ov.classList.remove("open");
    ov.setAttribute("aria-hidden", "true");
  }

  function openAdd(prefillCode) {
    var opts = "";
    for (var i = 0; i < CFG.categories.length; i++) {
      var ct = CFG.categories[i];
      opts += '<option value="' + ct.id + '">' + (ct[lang] || ct.es) + '</option>';
    }
    var body = document.getElementById("addBody");
    body.innerHTML =
      '<div class="f-group"><label class="f-lbl">' + t("catLbl") + '</label>' +
      '<select id="inpCat" class="f-sel">' + opts + '</select></div>' +
      '<div class="f-group"><label class="f-lbl">' + t("titleLbl") + '</label>' +
      '<input id="inpTitle" class="f-inp" type="text" maxlength="40"></div>' +
      '<div class="f-group"><label class="f-lbl">' + t("codeLbl") + '</label>' +
      '<input id="inpCode" class="f-inp" type="text" value="' + esc(prefillCode || "") + '"></div>' +
      '<button type="button" id="saveCodeBtn" class="save-btn">' + t("saveBtn") + '</button>';

    document.getElementById("saveCodeBtn").onclick = function () {
      var catVal = document.getElementById("inpCat").value;
      var titleVal = document.getElementById("inpTitle").value.trim();
      var codeVal = document.getElementById("inpCode").value.trim();
      if (!codeVal) return;
      if (!titleVal) {
        var cObj = getCat(catVal);
        titleVal = cObj[lang] || cObj.es;
      }
      cards.unshift({ cat: catVal, title: titleVal, code: codeVal, paid: false });
      saveCards();
      renderList();
      closeSheet("modalAdd");
    };
    openSheet("modalAdd");
  }
  function openCashier(idx) {
    var c = cards[idx];
    if (!c) return;
    var cat = getCat(c.cat);
    var badge = document.getElementById("cashierCat");
    badge.textContent = cat[lang] || cat.es;
    badge.style.background = cat.color;
    document.getElementById("cashierTitle").textContent = c.title;
    document.getElementById("cashierBarcode").innerHTML = window.MARTUNA_BARCODE.renderSvg(c.code);
    document.getElementById("cashierNumber").textContent = formatRef(c.code);
    var ov = document.getElementById("modalCashier");
    ov.classList.add("open");
    ov.setAttribute("aria-hidden", "false");
  }

  function closeCashier() {
    var ov = document.getElementById("modalCashier");
    ov.classList.remove("open");
    ov.setAttribute("aria-hidden", "true");
  }

  function openAdd(prefillCode) {
    var opts = "";
    for (var i = 0; i < CFG.categories.length; i++) {
      var ct = CFG.categories[i];
      opts += '<option value="' + ct.id + '">' + (ct[lang] || ct.es) + '</option>';
    }
    var body = document.getElementById("addBody");
    body.innerHTML =
      '<div class="f-group"><label class="f-lbl">' + t("catLbl") + '</label>' +
      '<select id="inpCat" class="f-sel">' + opts + '</select></div>' +
      '<div class="f-group"><label class="f-lbl">' + t("titleLbl") + '</label>' +
      '<input id="inpTitle" class="f-inp" type="text" maxlength="40"></div>' +
      '<div class="f-group"><label class="f-lbl">' + t("codeLbl") + '</label>' +
      '<input id="inpCode" class="f-inp" type="text" value="' + esc(prefillCode || "") + '"></div>' +
      '<button type="button" id="saveCodeBtn" class="save-btn">' + t("saveBtn") + '</button>';

    document.getElementById("saveCodeBtn").onclick = function () {
      var catVal = document.getElementById("inpCat").value;
      var titleVal = document.getElementById("inpTitle").value.trim();
      var codeVal = document.getElementById("inpCode").value.trim();
      if (!codeVal) return;
      if (!titleVal) {
        var cObj = getCat(catVal);
        titleVal = cObj[lang] || cObj.es;
      }
      cards.unshift({ cat: catVal, title: titleVal, code: codeVal, paid: false });
      saveCards();
      renderList();
      closeSheet("modalAdd");
    };
    openSheet("modalAdd");
  }
  function stopStream() {
    if (streamRef) {
      streamRef.getTracks().forEach(function (tr) { tr.stop(); });
      streamRef = null;
    }
  }

  function openScan() {
    var body = document.getElementById("scanBody");
    body.innerHTML =
      '<div id="mCamBox" class="cam-box" style="display:none"><video id="liveVid" autoplay playsinline muted></video></div>' +
      '<p class="f-lbl" style="margin-bottom:12px">' + t("scanHelp") + '</p>' +
      '<label class="gal-btn">' + t("pickImgBtn") +
      '<input id="galInp" type="file" accept="image/*" style="display:none"></label>';
    openSheet("modalScan");

    var camBox = document.getElementById("mCamBox");
    var vid = document.getElementById("liveVid");
    var gal = document.getElementById("galInp");

    gal.onchange = function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) return;
      var img = new Image();
      img.onload = function () {
        detectSource(img, function (val) {
          closeSheet("modalScan");
          openAdd(val || "");
        });
      };
      img.src = URL.createObjectURL(f);
    };

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
        .then(function (st) {
          streamRef = st;
          if (camBox) camBox.style.display = "block";
          if (vid) {
            vid.srcObject = st;
            vid.play();
          }
          var timer = setInterval(function () {
            if (!streamRef) { clearInterval(timer); return; }
            if (vid.readyState >= 2) {
              detectSource(vid, function (val) {
                if (val) {
                  clearInterval(timer);
                  closeSheet("modalScan");
                  openAdd(val);
                }
              });
            }
          }, 450);
        }).catch(function () {});
    }
  }

  function detectSource(src, cb) {
    if ("BarcodeDetector" in window) {
      try {
        var det = new window.BarcodeDetector();
        det.detect(src).then(function (res) {
          cb(res && res.length ? res[0].rawValue : "");
        }).catch(function () { cb(""); });
        return;
      } catch (e) {}
    }
    cb("");
  }

  function openSheet(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeSheet(id) {
    if (id === "modalScan") stopStream();
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function init() {
    applyTheme(theme);
    applyLang(lang);
    document.getElementById("themeToggle").onclick = function () {
      applyTheme(theme === "dark" ? "light" : "dark");
    };
    document.querySelectorAll("#langSwitch .seg-btn").forEach(function (b) {
      b.onclick = function () { applyLang(b.getAttribute("data-lang")); };
    });
    document.getElementById("btnOpenAdd").onclick = function () { openAdd(""); };
    document.getElementById("btnScanLive").onclick = openScan;
    document.getElementById("closeCashier").onclick = closeCashier;
    document.querySelectorAll("[data-close]").forEach(function (b) {
      b.onclick = function () { closeSheet(b.getAttribute("data-close")); };
    });
    document.getElementById("walletList").onclick = function (ev) {
      var pBtn = ev.target.closest("[data-paid]");
      if (pBtn) {
        var pi = parseInt(pBtn.getAttribute("data-paid"), 10);
        cards[pi].paid = !cards[pi].paid;
        saveCards();
        renderList();
        return;
      }
      var dBtn = ev.target.closest("[data-del]");
      if (dBtn) {
        var di = parseInt(dBtn.getAttribute("data-del"), 10);
        if (!dBtn.classList.contains("arm")) {
          dBtn.classList.add("arm");
          dBtn.textContent = "✓ ?";
          setTimeout(function () {
            if (dBtn) {
              dBtn.classList.remove("arm");
              dBtn.textContent = "✕";
            }
          }, 2500);
          return;
        }
        cards.splice(di, 1);
        saveCards();
        renderList();
        return;
      }
      var cardEl = ev.target.closest(".w-card");
      if (cardEl) {
        openCashier(parseInt(cardEl.getAttribute("data-idx"), 10));
      }
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  return {};
})();
