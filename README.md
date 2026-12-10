# Agentic AI (26BC801): interactive course site

A static site with no build step: `index.html`, `data.js` (all course content), `app.js` (lesson engine and pages) and `widgets.js` (interactive labs).

## Deploy on Vercel
- **Dashboard:** push this folder to a GitHub repo, choose "Import Project" in Vercel, set Framework Preset to **Other**, and leave the build command empty.
- **CLI:** run `npx vercel` inside this folder, then `npx vercel --prod`.

## Edit content
Lessons, practicals, glossary and syllabus details are all in `data.js`. Each lesson has `nodes` (blocks on the isometric stage) and `steps` (explainer text, edges `e`, tags `t`, focus `f`, metrics `m`, or a widget `w`).

Links use the URL hash, for example `/#rag-query-s3`, `/#practice`, `/#syllabus`. Progress and practical ticks are saved in each visitor's browser.
