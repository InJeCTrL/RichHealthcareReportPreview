Rich Healthcare report preview userscript

Installation:
1. Open Tampermonkey and create a new script.
2. Replace the template with rich-report-preview.user.js and save.
3. Reload https://report-m.rich-healthcare.com/main while signed in.
4. Click an unfinished report that already belongs to the current account.

Scope:
- Runs only on report-m.rich-healthcare.com.
- Supports XMLHttpRequest and fetch.
- Changes only report-list wcbz and report jcxx.status in local responses.
- Does not change binding requirements, authentication, server data or results.
- Does not create results that the server has not returned.
- Unpublished report cards have an individual yellow preview badge.
- Only unpublished report detail pages show the yellow unreviewed notice.

Disable the script in Tampermonkey and reload to restore normal behavior.
Do not treat preview data as a finalized report. Site updates may break this script.
