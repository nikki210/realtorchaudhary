# Eldeco Greater Noida Project Website

Responsive property landing page for Eldeco 7 Peaks Residences and the user-provided Sigma III project artwork. Built as a Vite static site for GitHub and Vercel.

## Before publishing

1. Open `automation/Eldeco-Website-Leads-Template.csv` in Excel. Save it as `.xlsx` in OneDrive and format its header row as an Excel table named `Leads`.
2. Import `automation/eldeco-website-to-excel.json` into n8n.
3. In n8n, connect Microsoft Excel 365, then select the OneDrive workbook, `Leads` worksheet and `Leads` table in **Append Lead to Excel Table**.
4. Test a submitted enquiry and confirm the Excel row is saved. Activate the workflow and copy its Production URL. Do not use the Test URL for the deployed site.
5. In the n8n Webhook node, change **Allowed Origins (CORS)** from `*` to the exact website origin after you know the domain, for example `https://example.com` (and `https://www.example.com` if you use both).

If the n8n webhook is missing or Excel fails, the enquiry gate stays open and the page does not claim that a lead was saved. A page view by itself does not collect visitor contact details. The visitor must submit the form.

## Upload to GitHub

1. Create a new empty repository on GitHub. Do not add a README or license there because this folder already includes its project files.
2. Download and extract the project ZIP, or upload the extracted contents of this folder.
3. Make sure `package.json`, `index.html`, `src/`, `public/`, `automation/`, and `vercel.json` are at the repository root. Do not upload `node_modules`, `dist`, or `.env.local`.
4. Commit the files to the `main` branch.

You can also use GitHub Desktop: choose **Add an Existing Repository**, select this extracted folder, then publish it to GitHub.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project**, connect GitHub if asked, then import this repository.
2. Let Vercel detect Vite. Use build command `npm run build` and output directory `dist`.
3. Before production deploy, add Environment Variable `VITE_N8N_WEBHOOK_URL` with your n8n Production Webhook URL. Select Production (and Preview if you want preview deployments to save test leads), then redeploy after changing it.
4. Open the Vercel deployment URL and submit a test lead. Confirm that the Excel row is present before running ads.

Vite variables prefixed with `VITE_` are compiled into browser code. The webhook URL is visible to visitors, so never put passwords, API tokens or private credentials in it. Protect the public webhook against spam before scaling paid traffic.

## Connect your domain

1. In the Vercel project, open **Settings → Domains** and add the domain you own.
2. Follow the DNS records Vercel shows for that domain at your domain registrar. Do not guess the records; the required values depend on the domain setup.
3. Wait for Vercel to verify DNS and issue HTTPS, then test both the root and `www` address if you configured both.
4. Add the final origin(s) to the n8n Webhook node's **Allowed Origins (CORS)** setting and retest lead capture.

See the [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite), [Git deployments](https://vercel.com/docs/git), and [custom domain setup](https://vercel.com/docs/domains/set-up-custom-domain).

## Run locally

Install a current Node.js version, then run:

```sh
npm install
npm run dev
```

Create `.env.local` from `.env.example` to test the gate against an n8n Test URL. Keep `.env.local` out of GitHub. If it is empty, localhost skips the gate for page preview. Production builds without the webhook still show the gate and cannot record leads.

## Project files

- `index.html` — landing page and required first-visit lead form.
- `src/main.js` — form submission, consent and n8n connection.
- `public/assets/eldeco-sigma-iii-flyer.jpeg` — artwork supplied by the user.
- `automation/eldeco-website-to-excel.json` — importable n8n workflow.
- `automation/Eldeco-Website-Leads-Template.csv` — Excel table header template.
