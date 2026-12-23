# SchoolDoor

**Tagline:** A missing document shouldn’t end the conversation.

## Inspiration
A school’s online form can make one document look like the only way forward. We wanted a tool that helps a family or education volunteer distinguish what a form demands from what the underlying rule actually says.

## What it does
SchoolDoor checks fictional elementary-school admission scenarios in India against Section 14(2) of the Right of Children to Free and Compulsory Education Act. When a fictional form requires a birth certificate and a family has no age proof, SchoolDoor points to the official rule, explains the possible barrier, and suggests how to ask the school for another way to enquire. The user can review and download an evidence note with the sources and a sample message. SchoolDoor collects no child data in the guided check, submits no forms, and does not decide eligibility or guarantee a seat.

## How it uses the Open Agentic Web
The guide, fictional school, and fictional help desk each publish a network and a browser runtime. The guide's deterministic check reads public source snapshots, and its optional chat declares the two publisher agents as read-only peers. The public snapshots and the linked national law are displayed separately so readers can see who supplied each claim. A missing school source produces an unverified result instead of an invented answer.

## Demo script — about 75 seconds
- Open the fictional required-certificate scenario and show the flagged barrier.
- Open the school snapshot and the official-law link; explain the difference between what the form demands and what the rule says.
- Review and download the evidence note. Point out that it contains no child data and sends nothing.
- Switch to the alternate enquiry route. If the hosted peer-agent flow has passed, end by showing a consented request to the fictional help desk's agent.

## Before submitting
- Add the publicly hosted, tested demo URL and repository link.
- Add browser screenshots and a public YouTube link to an entrant-narrated demo under two minutes.
- Verify the live cross-site agent flow and review the entry's claims and attribution.
