/* Pure timing and URL helpers, shared by the presentation and tests. */
(function (root) {
  'use strict';
  function midnight(year, timeZone) {
    const local = Date.UTC(year, 0, 1);
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
    });
    let instant = local;
    for (let i = 0; i < 4; i++) {
      const parts = {};
      for (const item of fmt.formatToParts(new Date(instant))) parts[item.type] = Number(item.value);
      const rendered = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
      const difference = local - rendered;
      instant += difference;
      if (!difference) break;
    }
    return instant;
  }
  function uploadURL(href) {
    const page = new URL(href);
    const result = new URL(page.pathname, page.origin);
    result.searchParams.set('enviar', '1');
    if (page.searchParams.get('k')) result.searchParams.set('k', page.searchParams.get('k'));
    return result.href;
  }
  function qrDue(now, last, intervalMs) {
    return last === null || now - last >= intervalMs;
  }
  const api = { midnight, uploadURL, qrDue };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.OpenCountdown = api;
})(typeof window !== 'undefined' ? window : globalThis);
