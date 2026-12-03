/* Smooteas Cafe: admin login + dashboard. Dashboard needs data.js loaded first.
   NOTE: this login is front-end only (a demo). Real security needs a server. */
(function () {
  "use strict";

  const SESSION_KEY = "smooteas_admin_session";
  const ADMIN_USER = "admin";
  const ADMIN_PASS = "smooteas123";
  const $ = (sel, root = document) => root.querySelector(sel);

  const isLoggedIn = () => { try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { return false; } };
  const setLoggedIn = (on) => { try { on ? sessionStorage.setItem(SESSION_KEY, "1") : sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* blocked */ } };

  /* ---------- Login ---------- */
  function initLogin() {
    if (isLoggedIn()) { location.replace("admin.html"); return; }
    const form = $("#login-form");
    const err = $("#login-error");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = $("#login-user").value.trim();
      const pass = $("#login-pass").value;
      if (user === ADMIN_USER && pass === ADMIN_PASS) {
        setLoggedIn(true);
        location.href = "admin.html";
      } else {
        err.textContent = "Incorrect username or password.";
        $("#login-pass").value = "";
        $("#login-pass").focus();
      }
    });
  }

  /* ---------- Dashboard ---------- */
  const peso = (n) => "\u20B1" + Number(n).toLocaleString("en-PH");
  const SECTIONS = { classic: "#grid-classic", premium: "#grid-premium" };

  function saveState() {
    const state = {};
    ALL_PRODUCTS.forEach((p) => { state[p.id] = { available: p.available, prices: p.prices }; });
    try { localStorage.setItem(ADMIN_STATE_KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }

  function updateStats() {
    const total = ALL_PRODUCTS.length;
    const on = ALL_PRODUCTS.filter((p) => p.available).length;
    $("#stat-total").textContent = total;
    $("#stat-on").textContent = on;
    $("#stat-off").textContent = total - on;
  }

  function adminCard(p) {
    const el = document.createElement("article");
    el.className = "a-card" + (p.available ? "" : " off");
    el.innerHTML = `<h3></h3>
      <label class="switch"><input type="checkbox" role="switch" ${p.available ? "checked" : ""}><span class="track"></span><span class="sr-only"></span></label>
      <img src="${p.img}" alt="">
      <div class="a-price"></div>
      <div class="a-price-inputs">
        <label>Medium<input type="number" inputmode="numeric" min="1" max="9999" step="1" data-size="M" placeholder="Change price"></label>
        <label>Large<input type="number" inputmode="numeric" min="1" max="9999" step="1" data-size="L" placeholder="Change price"></label>
      </div>
      <button type="button" class="a-apply">Apply</button>
      <div class="a-msg" role="status"></div>`;
    $("h3", el).textContent = p.name;
    $(".sr-only", el).textContent = `${p.name} available`;

    const priceLine = () => { $(".a-price", el).textContent = `M ${peso(p.prices.M)} \u00B7 L ${peso(p.prices.L)}`; };
    priceLine();

    $("input[type=checkbox]", el).addEventListener("change", (e) => {
      p.available = e.target.checked;
      el.classList.toggle("off", !p.available);
      saveState();
      updateStats();
    });

    $(".a-apply", el).addEventListener("click", () => {
      const msg = $(".a-msg", el);
      const next = { ...p.prices };
      let changed = false, bad = false;
      el.querySelectorAll("input[data-size]").forEach((inp) => {
        if (inp.value.trim() === "") return;
        const n = Number(inp.value);
        if (!Number.isInteger(n) || n < 1 || n > 9999) { bad = true; return; }
        next[inp.dataset.size] = n; changed = true;
      });
      msg.classList.toggle("err", bad || !changed);
      if (bad) { msg.textContent = "Enter a whole number from 1 to 9999."; return; }
      if (!changed) { msg.textContent = "Type a new price first."; return; }
      p.prices = next;
      saveState();
      priceLine();
      el.querySelectorAll("input[data-size]").forEach((inp) => { inp.value = ""; });
      msg.textContent = "Price updated.";
    });
    return el;
  }

  function initAdmin() {
    if (!isLoggedIn()) { location.replace("login.html"); return; }
    Object.entries(SECTIONS).forEach(([cat, sel]) => {
      const grid = $(sel);
      ALL_PRODUCTS.filter((p) => p.cat === cat).forEach((p) => grid.appendChild(adminCard(p)));
    });
    updateStats();
    $("#admin-logout").addEventListener("click", () => { setLoggedIn(false); location.href = "login.html"; });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "login") initLogin();
    if (page === "admin") initAdmin();
  });
})();
