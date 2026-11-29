// ==UserScript==
// @name         Rich Healthcare Unreviewed Report Preview
// @namespace    local.rich-report-preview
// @version      1.1.0
// @description  Locally preview available report data before final review.
// @match        https://report-m.rich-healthcare.com/*
// @run-at       document-start
// @grant        none
// @inject-into  page
// ==/UserScript==

(() => {
  "use strict";

  const marker = "__richReportPreviewInstalled";
  if (window[marker]) return;
  window[marker] = true;

  const paths = new Set(["/api/getReportBindingList", "/api/getReport"]);
  const unpublished = new Map();
  const reportStates = new Map();

  function remember(row, pending) {
    for (const id of [row.id, row.studyId]) {
      if (id) unpublished.set(String(id), pending);
    }
  }

  function endpoint(url) {
    try {
      const parsed = new URL(url, location.href);
      return parsed.origin === location.origin && paths.has(parsed.pathname)
        ? parsed.pathname : null;
    } catch {
      return null;
    }
  }

  function showNotice() {
    if (!document.documentElement) return;
    for (const cell of document.querySelectorAll(".cell")) {
      const number = cell.querySelector(".cellTJH");
      const match = number?.textContent.match(/\d{10,}/);
      const pending = match && unpublished.get(match[0]);
      let badge = cell.querySelector(".rich-report-preview-badge");
      if (pending && !badge) {
        badge = document.createElement("span");
        badge.className = "rich-report-preview-badge";
        badge.textContent = "未公开 · 预览";
        badge.style.cssText = "display:inline-block;margin:6px 0;padding:2px 8px;" +
          "border:1px solid #d99000;border-radius:4px;background:#fff0c2;" +
          "color:#8a4300;font:bold 13px/1.5 sans-serif";
        cell.appendChild(badge);
      } else if (!pending && badge) {
        badge.remove();
      }
    }
    const id = new URL(location.href).searchParams.get("studyId");
    const pending = /^\/report(?:\/|$)/.test(location.pathname) &&
      (reportStates.get(id) ?? unpublished.get(id));
    const existing = document.getElementById("rich-report-preview-notice");
    if (!pending) {
      existing?.remove();
      return;
    }
    if (existing) return;
    const notice = document.createElement("div");
    notice.id = "rich-report-preview-notice";
    notice.textContent = "未公开报告 · 未审核预览：数据可能不完整，不代表正式报告。仅本地展示。";
    notice.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:2147483647;" +
      "padding:8px 12px;background:#fff0c2;color:#602f00;font:13px/1.5 sans-serif;" +
      "text-align:center;pointer-events:none;box-shadow:0 1px 4px #0003";
    document.documentElement.appendChild(notice);
  }

  function transform(value, path) {
    const isText = typeof value === "string";
    try {
      const data = isText ? JSON.parse(value) : JSON.parse(JSON.stringify(value));
      if (String(data?.code) !== "200" || !data.data) return value;
      let changed = false;
      if (path === "/api/getReportBindingList") {
        const rows = data.data.reportBindingListVo;
        if (Array.isArray(rows)) {
          for (const row of rows) {
            if (row && String(row.type) === "0") remember(row, row.wcbz === false);
            // Preserve binding checks; only open the current account's bound records.
            if (row && String(row.type) === "0" && row.needBind === false &&
                row.wcbz === false) {
              row.wcbz = true;
              changed = true;
            }
          }
        }
      } else if (path === "/api/getReport" && data.data.jcxx) {
        const pending = String(data.data.jcxx.status) !== "9";
        const id = new URL(location.href).searchParams.get("studyId");
        if (id) reportStates.set(id, pending);
        remember(data.data.jcxx, pending);
        if (pending) {
          data.data.jcxx.status = 9;
          changed = true;
        }
      }
      showNotice();
      if (!changed) return value;
      return isText ? JSON.stringify(data) : data;
    } catch {
      return value;
    }
  }

  const xhrPaths = new WeakMap();
  const prototype = XMLHttpRequest.prototype;
  const originalOpen = prototype.open;
  prototype.open = function (method, url, ...args) {
    xhrPaths.set(this, endpoint(url));
    return originalOpen.call(this, method, url, ...args);
  };

  for (const key of ["responseText", "response"]) {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, key);
    if (!descriptor?.get || !descriptor.configurable) continue;
    Object.defineProperty(prototype, key, {
      ...descriptor,
      get() {
        const value = descriptor.get.call(this);
        const path = xhrPaths.get(this);
        if (!path || this.readyState !== 4 || this.status !== 200 ||
            !["", "text", "json"].includes(this.responseType)) return value;
        return transform(value, path);
      }
    });
  }

  const originalFetch = window.fetch;
  if (originalFetch) {
    window.fetch = async function (input, init) {
      const response = await originalFetch.call(this, input, init);
      const path = endpoint(typeof input === "string" || input instanceof URL
        ? input : input?.url);
      if (!path || response.status !== 200) return response;
      try {
        const original = await response.clone().text();
        const modified = transform(original, path);
        if (modified === original) return response;
        const headers = new Headers(response.headers);
        headers.delete("content-length");
        headers.delete("content-encoding");
        const replacement = new Response(modified, {
          status: response.status, statusText: response.statusText, headers
        });
        for (const key of ["url", "redirected", "type"]) {
          Object.defineProperty(replacement, key, { value: response[key] });
        }
        return replacement;
      } catch {
        return response;
      }
    };
  }

  document.addEventListener("DOMContentLoaded", showNotice, { once: true });
  new MutationObserver(showNotice).observe(document, { childList: true, subtree: true });
  window.addEventListener("popstate", showNotice);
})();
