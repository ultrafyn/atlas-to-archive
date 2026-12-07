# Page fix list
# Phase 1 security remediation
- [x] Harden share creation, immutable targets, public access and revocation.
- [x] Enforce pending creation and agency-admin verification with provenance.
- [x] Require active membership for agency resources, including storage and reports.
- [x] Issue document download links only on request, for five minutes.
- [x] Run database regressions and deliver the security review; rollback fixtures and browser fixtures removed. Full historical integrity comparison unavailable because the temporary baseline was lost across the sandbox restart.
- [ ] Phase 1 review and acceptance: waiting on the user; do not start lower-priority fixes.

- [x] Forgot password page: squashed spacing
- [x] Reset password page: squashed spacing
- [x] Map: search box overlapped the top bar
- [x] Shared link page: plain unstyled "Link not found" message
- [ok] My Lands, Land details, Agency: look fine, no change needed

# Workflow checks
- [x] Draw and save a land; confirm boundary, address, area, elevation and terrain. Fixed false-success save fallback and elevation service.
- [x] Upload, open, and remove a legal document. Fixed cleanup after failed document registration and narrow document panel.
- [x] Generate and download a PDF land report. Added boundary diagram, complete vertices, pagination and error feedback.
- [x] Create an agency, manage members, add/verify records, and check overlap. Added admin verification selector and phone table scrolling.
- [x] Get directions to a saved land. Verified route, distance, duration and simulated GPS start/stop; fixed route steps and map updates.
