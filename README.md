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

Open http://localhost:8790. The fictional school and help-desk sites run at ports 8791 and 8792.

### What to show judges

1. Choose **Form requires a birth certificate**, then select **Run guided agent**. The consent dialog shows the only two outbound payloads: a school scenario code and `general` for the help desk. Choose **Not now** to confirm neither publisher is called.
2. Run again, allow the reads, and inspect the school and help desk **peer receipts**. Review the evidence note and download it; nothing is submitted to a school.
3. Choose **School lists another way to ask** and rerun the agent. Then try **School source is unavailable**: the guide reports missing evidence and withholds the downloadable note instead of assuming the school’s instructions.

The guided agent uses fixed rules and runs the published peer networks and their read-only bridges through the pinned browser runtime. It does not call an external AI model. The **Direct source check** reads public snapshots on request as a fallback. Optional agent chat is separate and uses a visitor-selected provider/key; it is not needed to try the product. Do not enter family information into that chat.

Run `npm test` for the decision tests. Run `node browser.cjs` while `node serve.mjs` is running with Playwright and Chromium installed to check cross-origin peer reads, consent refusal, note download, the alternate and unavailable scenarios, and mobile layout.

The reference implementation's conformance checker can verify the public files and scripted browser path. A scripted pass does not verify a real provider or constitute official judging.

## Publish the demo

In this repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Then run **Deploy SchoolDoor demo** from the Actions tab. The workflow publishes the guide, school, and help desk on separate paths under one GitHub Pages origin. This is a preview layout, not three independent origins.

For a cross-origin deployment, configure distinct HTTPS origins using `GUIDE_URL`, `SCHOOL_URL`, and `HELP_URL` before building and publish the matching directories under `dist/`. Serve public snapshots with CORS; keep the networks, bridges, and `.well-known` discovery files accessible. Check the hosted links and test the peer chat with a real provider before claiming the live agent flow is verified.

## Field-pilot boundary

All school and help-desk publishers are synthetic. No school consent, real case handling, language/local-access review, or legal verification for an individual admission decision is implied. A field pilot would require verified publisher ownership, local-language testing with families and NGO volunteers, and a process for updating and reviewing regional guidance.

## Devpost demo outline

1. Show the fictional required-document barrier and open the guided consent dialog.
2. Allow the reads, show the two peer receipts and link to the original rule.
3. Review and download the evidence note; explain that it sends nothing and contains no child data.
4. Switch to the unavailable-source scenario. Show that the guide withholds the note rather than guessing.

Record this walkthrough in the entrant’s own voice and publish the video per the official contest rules. Research inspiration: PayPal AI Hackathon winner Hearsay for tracing each claim to its owner, Behest for recording what a human reviewed, and Hold On for a clear intervention moment. SchoolDoor uses no PayPal integration and takes no code from those projects.
