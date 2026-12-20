# FariChat

Private single-admin workspace with separate assistants per domain. Sign in at /, add a website and add text, FAQs, a public HTTPS page on the registered domain, or a text-based PDF, DOCX, XLSX, CSV, Markdown or TXT file. Review extracted text before indexing. Sources are snapshots. Replace a source by adding its updated version and removing the old one. Files up to 2.8 MB, 60,000 characters per source, 50 sources per site. No OCR or automatic crawl.

Use Test assistant, then copy Install into the site's shared HTML before </body>. The widget requires HTTPS. If the site has a CSP, allow this project's origin for scripts, connections and frames. Allowlisting controls browser embeds. Public chat endpoints are not a private data vault. Upload only content intended for visitors. Request limits are per running instance. Leads and messages including preview conversations are retained in private Blob storage. Preview does not send contact forms. Insights cover the events loaded in the dashboard.

## Development

Node 22. Run npm ci, node scripts/ensure-model.mjs and npm run dev. Configure ADMIN_PASSWORD, SESSION_SECRET, GROQ_API_KEY, BLOB_READ_WRITE_TOKEN and optionally GOOGLE_SHEETS_WEB_APP_URL (MF Conveyor only). Use separate private Blob stores for isolated development and production when needed. An empty store starts with no clients. Keep .env files, local credentials, indexed data and development test files outside Git. Each client can use its own Google Apps Script endpoint accepting JSON and returning success=true. Failed deliveries remain in Leads.

Embeddings use the quantized Jina v2 base English model, downloaded at build time. Chat responses use Groq and retrieve from the active site's sources. Languages other than English may have weaker retrieval. Domain-specific links must point to published pages on the client website.
