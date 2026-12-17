/* Utkarsh Civil Solutions — site behaviour (menu, gallery, enquiry form) */
(function () {
  "use strict";

  var PHONE = "918417831892";
  var EMAIL = "shubhuraj92@gmail.com";

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Gallery filter + lightbox ---------- */
  var gallery = document.querySelector(".gallery");
  if (gallery) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll(".gallery__item"));
    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var kind = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
        items.forEach(function (item) {
          item.hidden = kind !== "all" && item.getAttribute("data-kind") !== kind;
        });
      });
    });

    var box = document.querySelector(".lightbox");
    if (box && typeof box.showModal === "function") {
      var img = box.querySelector(".lightbox__stage img");
      var cap = box.querySelector(".lightbox__cap");
      var count = box.querySelector(".lightbox__count");
      var current = 0;
      var visible = function () { return items.filter(function (i) { return !i.hidden; }); };

      var show = function (n) {
        var list = visible();
        if (!list.length) return;
        current = (n + list.length) % list.length;
        var btn = list[current].querySelector(".gallery__open");
        img.src = btn.getAttribute("data-full");
        img.alt = btn.querySelector("img").alt;
        cap.textContent = btn.getAttribute("data-title");
        count.textContent = (current + 1) + " of " + list.length;
      };

      items.forEach(function (item) {
        item.querySelector(".gallery__open").addEventListener("click", function () {
          show(visible().indexOf(item));
          box.showModal();
        });
      });
      box.querySelector("[data-close]").addEventListener("click", function () { box.close(); });
      box.querySelector("[data-prev]").addEventListener("click", function () { show(current - 1); });
      box.querySelector("[data-next]").addEventListener("click", function () { show(current + 1); });
      box.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") show(current - 1);
        if (e.key === "ArrowRight") show(current + 1);
      });
      box.addEventListener("click", function (e) {
        if (e.target === box || e.target.classList.contains("lightbox__stage")) box.close();
      });
    }
  }

  /* ---------- Enquiry form: writes the message, then opens WhatsApp or email ---------- */
  var form = document.querySelector("[data-enquiry]");
  if (form) {
    var status = form.querySelector(".form__status");
    var rules = {
      name: function (v) { return v.trim().length >= 2 ? "" : "Enter your name."; },
      phone: function (v) {
        var digits = v.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
        return /^[6-9]\d{9}$/.test(digits) ? "" : "Enter a 10-digit mobile number.";
      },
      work: function (v) { return v ? "" : "Choose the type of work."; }
    };

    var check = function (field) {
      var input = form.elements[field];
      var msg = rules[field](input.value);
      var err = document.getElementById(field + "-error");
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      err.textContent = msg;
      return !msg;
    };

    Object.keys(rules).forEach(function (field) {
      form.elements[field].addEventListener("blur", function () {
        if (form.elements[field].getAttribute("aria-invalid") === "true") check(field);
      });
    });

    var compose = function () {
      var f = form.elements;
      var lines = [
        "Hello Utkarsh Civil Solutions, I would like to book a site visit.",
        "",
        "Name: " + f.name.value.trim(),
        "Phone: " + f.phone.value.trim(),
        "Type of work: " + f.work.value
      ];
      if (f.site.value.trim()) lines.push("Site location: " + f.site.value.trim());
      if (f.details.value.trim()) lines.push("Details: " + f.details.value.trim());
      return lines.join("\n");
    };

    var validate = function () {
      var bad = Object.keys(rules).filter(function (field) { return !check(field); });
      if (bad.length) {
        status.textContent = "";
        form.elements[bad[0]].focus();
        return false;
      }
      return true;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) return;
      window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(compose()), "_blank", "noopener");
      status.textContent = "WhatsApp opened with your message written out. Press send there to deliver it.";
    });

    form.querySelector("[data-email]").addEventListener("click", function () {
      if (!validate()) return;
      window.location.href = "mailto:" + EMAIL +
        "?subject=" + encodeURIComponent("Site visit request: " + form.elements.work.value) +
        "&body=" + encodeURIComponent(compose());
      status.textContent = "Your email app opened with the message written out. Press send there to deliver it.";
    });
  }
})();
