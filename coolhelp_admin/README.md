# Cool Help Admin Panel

Separate admin application for the existing Cool Help static website.

## Architecture

```text
coolhelp_homepage/                 Existing public HTML/CSS/JS website
coolhelp_admin/
├── admin/                          Admin dashboard (vanilla HTML/CSS/JS)
├── database/schema.sql             MySQL schema and initial tables
├── scripts/                        Database and first-admin setup
└── src/
    ├── config/                     Environment and MySQL pool
    ├── middleware/                 Auth, role checks, validation
    ├── routes/                     Auth, dashboard, leads, content, settings
    ├── utils/                       Shared helpers
    └── server.js                   Express application
```

### Request flow

1. The public website posts contact enquiries and feedback to `/api/public/...`.
2. Express validates and stores records in MySQL.
3. Administrators sign in at `/admin/`.
4. The API issues a signed JWT in an HTTP-only cookie.
5. Admin requests use that cookie; the browser JavaScript never reads the token.
6. Content modules use authenticated CRUD endpoints.

## Features included

- Secure admin login/logout and current-session endpoint.
- Admin dashboard metrics.
- Enquiry inbox: search, filters, status updates, assignment and internal notes.
- Service management.
- Blog article management with draft/published status and slug.
- Website page records and SEO fields.
- Review moderation and publication.
- Site-wide settings.
- Admin user list and role management endpoints.
- Activity log.
- Public enquiry and review intake endpoints.
- Upload endpoint for images.
- Responsive admin interface.

## Local setup

Requirements: Node.js 20+, MySQL 8+ (or compatible MySQL/MariaDB), npm.

```bash
cd coolhelp_admin
cp .env.example .env
# Edit .env and set a strong JWT_SECRET and database credentials.
npm install
npm run db:init
npm run admin:create
npm run dev
```

Open `http://localhost:8000/admin/`.

The `admin:create` command prompts for email, name and password. It creates an administrator only if that email does not already exist. There is no public registration route.

## Public website integration

Configure the public website API base URL as `/api` when served from the same domain, or the full API origin when hosted separately. Contact and review forms can post JSON to:

- `POST /api/public/enquiries`
- `POST /api/public/reviews`

A successful enquiry is stored in MySQL. Review submissions enter moderation as `pending`.

The existing static website's forms currently open WhatsApp. Update the form scripts to post to these endpoints if you want the database inbox to be the primary record. Keep a visible WhatsApp fallback if desired.

## Production deployment checklist

- Use HTTPS.
- Set `NODE_ENV=production`.
- Set `APP_ORIGIN` to the exact admin/public origin.
- Use a long, unique `JWT_SECRET`.
- Use a dedicated MySQL user with only required privileges.
- Set `secure: true` cookies (automatically enabled in production).
- Put uploads on persistent storage and serve them through a controlled static path.
- Back up MySQL and uploads.
- Restrict `/admin/` and `/api/` at the reverse proxy if required.
- Do not expose `.env`, database files or upload originals.
- Change default business settings before launch.

## Notes / current scope

This is a working backend and admin CRUD starter, not a one-click production deployment. Run the setup commands against your own MySQL server before signing in. Static page templates that are not yet wired to database content remain unchanged on the public site. The page manager stores editable page metadata/content blocks; converting every existing hard-coded page section to database rendering is a separate migration task.
