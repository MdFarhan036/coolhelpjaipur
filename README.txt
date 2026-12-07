Cool Help website + admin project

public-website/: Static public website. Open index.html locally or deploy its contents to your web hosting.
coolhelp_admin/: Node.js/Express + MySQL admin application. Follow coolhelp_admin/README.md for setup.

New specialised service categories added: VRF AC, VRV AC, Cassette AC and Ductable AC.
The admin database schema now seeds these four services when initialized on a fresh database. For an existing database, run the four INSERT IGNORE statements at the end of coolhelp_admin/database/schema.sql.

IMAGE ASSET INTEGRATION
- Homepage hero: assets/homepage-ac-technician.jpg (local image; no external image dependency)
- Homepage About band: assets/cool-help.jpg
- About page hero: assets/about-technician-1.jpg
- About page intro: assets/about-technician-2.jpg
- All image files are stored in public-website/assets/.
- Existing service-card images remain connected to their existing local asset files.
