# Alturas COI Email Generator

Modern desktop app for reviewing tenant/vendor COI workbooks, drafting Outlook follow-up emails, managing site-specific example COI PDFs, and tracking follow-up analytics.

## Open the App

Double-click:

```text
C:\Users\loop\OneDrive - Alturas\Desktop\Alturas Automation\COI\General COI\dist-desktop\Alturas COI Email Generator.exe
```

The built app includes Python and its dependencies, so normal users do not need to install Python.

## Workflow

1. Open **Site Setup**.
2. Enter the site name.
3. Choose a sample COI workbook to discover property names.
4. Choose the folder containing example COI PDFs.
5. Auto-match PDFs or map individual PDFs.
6. Save the site as the default if desired.
7. Return to **Dashboard**, select Tenant or Vendor COIs, choose the workbook, and preview expired plus 30-day expiring COIs.
8. Confirm the preview and create Outlook drafts.

## Analytics

Analytics are updated whenever Outlook drafts are created. The app tracks:

- Total contact attempts.
- Unique tenants/vendors contacted.
- Repeat non-compliant tenants/vendors.
- Average contact attempts.
- Each tenant/vendor's number of appearances while still due.
- Last contacted date and last seen due date.
- Site-level rollups.

Use **Analytics > Export Excel** to create an analytics workbook with Summary, Entity Tracking, Contact Events, and Site Rollup sheets.

## Rebuild for Development

```powershell
.\build-desktop.ps1
```

Close the desktop app before rebuilding so Windows can replace the EXE.
