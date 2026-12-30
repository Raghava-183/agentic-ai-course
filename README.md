# Agentic AI (26BC801): interactive course site

A static site with no build step and no dependencies.

| File | What it holds |
| --- | --- |
| `topics-u1.js` to `topics-u5.js` | The 87 topic lessons, one file per unit |
| `viz.js` | The 3D scene engine and the drawing helpers |
| `atlas.js` | Topics home page and lesson player (guided mode, voice, captions, controls) |
| `data.js`, `app.js`, `widgets.js` | Overview lessons, labs, cheatsheets, syllabus, menu and search |
| `index.html` | Page shell and styles |

## Update the live site on Vercel
- **GitHub project:** replace the files in the repository with these and push. Vercel redeploys by itself.
- **CLI:** run `npx vercel --prod` inside this folder.
- Framework preset: **Other**. Leave the build command empty.

## Edit a scene
Each topic is `TP(unit, id, title, subtitle, overviewLessonId, scenes)`. Each scene is
`[tag, shortName, title, body, keyIdea, draw, options]`.

- `draw(p)` returns the objects to show, for example `[N('a@0,0 blue code App; b@2,0^ violet cpu LLM'), L('a>b req ask')]`.
- `options.ctl` adds sliders or buttons, and their values arrive in `p`.
- `options.play: [steps, seconds]` plays the scene step by step, and `p.k` is the current step.
- `options.m` or `p.m` sets the counters, as `Name=value; Name=value`.
- Narration and captions are made from the body and key idea, so editing the text updates them too.

Links: `/#topics`, `/#t/attention-mech`, `/#t/attention-mech/4`, `/#practice`, `/#cheatsheets`, `/#syllabus`.
