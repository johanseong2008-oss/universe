# A UNIVERSE — website files

A responsive, colourful education website with animated sections, an image gallery, a contact form, and a resource upload/library interface.

## Files
- `index.html` — page content and SEO metadata
- `style.css` — responsive design and animations
- `script.js` — navigation, reveal effects, contact form and resource library
- `assets/favicon.svg` — site icon
- `robots.txt` and `sitemap.xml` — starter files for search indexing

## 1. Run the website on your computer
1. Extract the ZIP.
2. Open `index.html` in Chrome.
3. Internet access is needed for Google Fonts, the gallery photos, and the Supabase JavaScript library.

You can also use Visual Studio Code with the Live Server extension for a local preview.

## 2. Publish for free with GitHub Pages
1. Create/sign in to a GitHub account at https://github.com/.
2. Create a new **public** repository, for example `a-universe`.
3. Upload the contents of this folder (upload the files and `assets` folder, not the ZIP itself).
4. Open the repository's **Settings → Pages**.
5. Under **Build and deployment**, choose **Deploy from a branch**.
6. Select branch `main` and folder `/ (root)`, then Save.
7. Wait for GitHub Pages to publish. The address will look like `https://YOUR-USERNAME.github.io/a-universe/`.
8. Open that address on your phone to test it.

GitHub Pages hosts static websites. It does not itself provide a database or a shared file-upload server.

## 3. Activate public file uploads (one-time setup)
**Important:** Until you complete this step, the upload feature is only a local browser preview. It does not upload files to a shared server. Public sharing requires a cloud storage service.

This template supports Supabase Storage:
1. Create a project at https://supabase.com/ and open its dashboard.
2. In **Storage**, create a bucket named `public-resources`.
3. Set the bucket to **Public** only if you intend every uploaded resource to be publicly accessible. Do not upload private, sensitive, copyrighted, or personal documents.
4. Open **Project Settings → API** (or the project's API keys page). Copy the Project URL and the **publishable/anon key**.
5. Open `script.js` and replace:
   - `SUPABASE_URL = ""` with your project URL
   - `SUPABASE_ANON_KEY = ""` with your publishable/anon key
6. The site's public resource listing and upload functions need bucket access policies. Configure Storage policies in Supabase so visitors can list/read objects and upload to the intended bucket. For a school-facing public site, avoid unrestricted uploads unless you are prepared for spam, abuse, storage costs, and moderation. Prefer authenticated uploads or an approval workflow for a real public community.
7. Commit and push the updated `script.js` to GitHub; GitHub Pages will republish it.

**Security:** Never put a Supabase service-role key in this website. Browser code is public. The included upload control is not a full moderation system or account system. Anyone who can upload to a public bucket may upload unwanted files and use storage quota. Set upload permissions and file-size limits in Supabase; review content and usage regularly.

For a safer public site, start with a public read-only library and let the site owner upload resources from the Supabase dashboard. Turn on visitor uploads only after you understand and configure access policies.

## 4. Set the contact email
In `script.js`, replace:
`const CONTACT_EMAIL = "replace-with-your-email@example.com";`
with the email address that should receive messages. The contact form prepares a message in the visitor's email app; it does not send automatically or store messages on a server.

## 5. Help Google discover the site
1. Once published, visit https://search.google.com/search-console/ and add your website as a URL-prefix property.
2. Verify ownership using one of the methods Google offers. With GitHub Pages, the HTML file verification method may be easiest: download Google's verification file and upload it to the repository root, then deploy.
3. Update `robots.txt` and `sitemap.xml` to use your exact published URL. For a project site, the sitemap URL will normally be `https://YOUR-USERNAME.github.io/a-universe/sitemap.xml`.
4. In Search Console, submit the sitemap and use **URL Inspection → Request indexing** for the homepage.
5. Add useful original learning content, clear page titles, and descriptive text for images. Google Search visibility can take days or weeks and is not guaranteed.

## Before sharing publicly
- Replace the contact email.
- Complete or remove the cloud upload feature.
- Test all links and the mobile layout.
- Do not publish private student details or sensitive documents.
- Check that you have permission to use the gallery images and any files you share.
