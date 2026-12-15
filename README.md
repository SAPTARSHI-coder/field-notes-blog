# field-notes-blog

Full CRUD Express + EJS editorial blog web application with tag filtering, input sanitization, and XSS-safe rendering.

## Key Engineering Highlights

- Complete Create, Read, Update, Delete lifecycle over server-rendered Express + EJS routes.
- Tag-based query filtering and strict field length sanitization with payload size caps (`64kb`).
- Verified XSS prevention via EJS auto-escaped `<%= ... %>` tags (tested with `<script>` payloads).

## Quick Start

```bash
npm install && npm start  # http://127.0.0.1:3003
```

## Automated Tests

```bash
npm test
```

## License

MIT © [Saptarshi Sadhu](https://github.com/SAPTARSHI-coder)
