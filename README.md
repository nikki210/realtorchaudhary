# Nikhil Chaudhary | Independent Real Estate Advisor

An India-wide property project website for Nikhil Chaudhary. Built with Vite for GitHub and Vercel. It includes project search and filters, an editable project list, first-visit enquiry consent, and an n8n-to-Excel workflow.

Nikhil is presented as an independent advisor, not as a real estate company or project developer. The public project list currently includes Eldeco 7 Peaks Residences. The launch date, location and UP-RERA number were checked against the [official Eldeco project page](https://www.eldecogroup.com/residential/eldeco-7-peaks-residences) and [UP-RERA record](https://www.up-rera.in/Projectsummary?IRSAHEB=D6PY3lyims8%3D&NPJ6RAme=W+hCn1EMZQmbkWMKRlbwQKx2WXalWhIttFcA83a+EbU%3D&PaURJEMAN4=ZL9MNERkNdajP3Ruobzi1D9HHlE8ga1+&UI0aPA1ISD=OHvMxkJAIwY%3D). Current price and inventory are not stated as fixed facts.

## Add and publish projects

The project cards read `public/projects.json`. You can add a listing with the included form tool:

1. Open `tools/project-editor.html` in a browser.
2. Choose `public/projects.json` from this folder.
3. Fill in the project details and the source where you checked them. Keep **Show this listing publicly** unchecked until you have verified the facts and your authority to market the project.
4. Choose **Add project to list**, then **Download updated projects.json**.
5. Replace `public/projects.json` with the downloaded file. Open the site locally to check the card.
6. Commit the changed file to GitHub. Vercel will build and deploy the new listing.

The editor runs only in your browser and downloads a file. It does not write to GitHub or directly change the live site. A project's listing data is public when it is in `public/projects.json`, even if its `published` value is false; do not store confidential project details there. The website shows only entries with `published: true`.

The Sigma III artwork supplied earlier is kept in `tools/reference/` for your reference and is not included in the deployed site. Sigma III is not included in the public listing until its current project details and marketing authorization are confirmed. The artwork is not an official project verification source.

## Connect the lead form to Excel through n8n

1. Open `automation/Real-Estate-Website-Leads-Template.csv` in Excel. Save it as `.xlsx` in OneDrive and format its header row as an Excel table named `Leads`.
2. Import `automation/eldeco-website-to-excel.json` into n8n.
3. Connect Microsoft Excel 365 credentials. In **Append Lead to Excel Table**, select the OneDrive workbook, `Leads` worksheet and `Leads` table.
4. Test a submitted enquiry and check that the Excel row is saved. Then activate the workflow and copy its Production URL.
5. In the Vercel project, add `VITE_N8N_WEBHOOK_URL` as an Environment Variable with that Production URL, then redeploy.
6. In the n8n Webhook node, set **Allowed Origins (CORS)** to your exact deployed website origin. Do not leave the temporary `*` origin for a production site.

The site only collects contact details after the visitor submits the gate form. The page opens after n8n confirms that Excel saved the enquiry. If n8n is unavailable or the Excel append fails, the visitor sees an error and the page remains gated.

`VITE_` environment variables are compiled into browser code. The webhook URL will be visible to site visitors; never place passwords, tokens or other private credentials in this variable. Add spam protection before increasing paid advertising traffic.

## Upload to GitHub

1. Create a new empty GitHub repository.
2. In GitHub Desktop, choose **File → Clone Repository** and clone that repository to your computer.
3. Extract this project's ZIP. Copy the extracted project contents into the cloned repository folder.
4. Check that `package.json`, `index.html`, `src/`, `public/`, `tools/`, `automation/` and `vercel.json` are at the repository root.
5. In GitHub Desktop, enter a commit message, choose **Commit to main**, then **Push origin**. Do not upload `.env.local`, `node_modules/` or `dist/`.

## Deploy from GitHub to Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repository.
2. Use the Vite framework, build command `npm run build`, and output directory `dist`.
3. Add `VITE_N8N_WEBHOOK_URL` in **Project Settings → Environment Variables** for Production. Redeploy after adding or changing it.
4. Test the Vercel address: submit a lead and confirm the row appears in Excel before running ads.

Vercel can connect Git repositories and create deployments from them. See the [Vite deployment guide](https://vercel.com/docs/frameworks/frontend/vite) and [Git deployment guide](https://vercel.com/docs/git).

## Connect a custom domain

1. In the Vercel project, open **Settings → Domains** and add the domain you own.
2. At your domain registrar, enter the DNS records Vercel gives you for that domain. The exact records depend on your setup.
3. After Vercel verifies the domain and HTTPS, put the final site origin in the n8n Webhook's CORS setting and test the enquiry form again.

See [Vercel custom domain setup](https://vercel.com/docs/domains/set-up-custom-domain).

## Run locally

Install Node.js 22.12 or later, then:

```sh
npm install
npm run dev
```

Create `.env.local` from `.env.example` only when testing the gate with an n8n Test URL. Keep `.env.local` out of GitHub. With no webhook configured, localhost skips the gate for visual preview. A deployed build without the webhook will show the gate but will not accept enquiries.

## Project files

- `index.html` — independent advisor website and lead gate.
- `src/main.js` — project search, filtering and enquiry submission.
- `src/styles.css` — responsive website design.
- `public/projects.json` — public, editable project listings.
- `tools/project-editor.html` — browser form for creating and downloading an updated project list.
- `tools/reference/eldeco-sigma-iii-flyer.jpeg` — owner-supplied reference artwork, not included in the public website build.
- `automation/eldeco-website-to-excel.json` — importable n8n workflow.
- `automation/Real-Estate-Website-Leads-Template.csv` — Excel table columns.
