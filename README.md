# SchoolDoor

A social-good prototype for India: when a fictional elementary school intake form requires a birth certificate, SchoolDoor compares the form with Section 14(2) of the Right of Children to Free and Compulsory Education Act, 2009. It explains the possible barrier, points to the original sources, and lets the user review and download an evidence note. It does not collect child data, send messages, determine eligibility, or promise admission.

## Run locally

Requires Node.js 22 or newer. From a source checkout, build the demo with Cognizant AI Lab’s Apache-2.0 [reference implementation](https://github.com/cognizant-ai-labs/agentic-web), pinned to `6d14439f0e3c311e83b48ed84ba0fb6fae1d0fb4`:

```sh
git clone https://github.com/cognizant-ai-labs/agentic-web.git ../repairroute-upstream
git -C ../repairroute-upstream checkout 6d14439f0e3c311e83b48ed84ba0fb6fae1d0fb4
node build.mjs
node serve.mjs
```

Open http://localhost:8790. The fictional school and help-desk sites run at ports 8791 and 8792. Pick “Form requires a birth certificate,” review and download the note, then try “School lists another way to ask.” No AI key is needed for the guided check. The optional chat uses a visitor-supplied provider key; do not enter family information.

The guided check reads public snapshots. Each publisher also exports a read-only browser agent network and an action bridge. The law is linked directly to Section 14 in the Department of School Education and Literacy copy of the Act; publisher outputs are fictional, not legal advice or real service listings. For a local smoke test, run `node browser.cjs` with Playwright and Chromium installed while the site is running.

## Publish the demo

In this repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Then run **Deploy SchoolDoor demo** from the Actions tab. The workflow publishes the guide, school, and help desk on separate paths under one GitHub Pages origin. This is a preview layout, not three independent origins.

For a cross-origin deployment, configure distinct HTTPS origins using `GUIDE_URL`, `SCHOOL_URL`, and `HELP_URL` before building and publish the matching directories under `dist/`. Serve public snapshots with CORS; keep the networks, bridges, and `.well-known` discovery files accessible. Check the hosted links and test the peer chat with a real provider before claiming the live agent flow is verified.

## Devpost demo outline

1. Show a fictional required birth-certificate field blocking a family without age proof.
2. Compare the school snapshot, the source-linked national rule, and the fictional help desk’s suggested route.
3. Open the review step and download the note. No data or message is sent.
4. Switch to the alternate-process scenario and show a different answer. Mention the app does not promise a seat or submit an application.

Record this walkthrough in the entrant’s own voice and publish the video per the official contest rules. Research inspiration: PayPal AI Hackathon winner Hearsay for tracing each claim to its owner, Behest for recording what a human reviewed, and Hold On for a clear intervention moment. SchoolDoor uses no PayPal integration and takes no code from those projects.
