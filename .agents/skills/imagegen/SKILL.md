---
name: imagegen
description: "Generate or edit raster images (UI mockups, icons, illustrations, clay/3D renders, mascots, transparent cutouts, store art) with whichever image model is available, Codex's image_gen or Antigravity's image generator today, on the user's own subscriptions. Use whenever a task needs a new bitmap image or an AI edit of an existing one, e.g. \"generate an icon\", \"make an illustration\", \"mock up this screen\", \"create artwork for X\", \"edit this image\", \"remove the background\". For UI mockups that guide a UI change or a design review, start from ui-mockups, which uses this. Not for SVG/vector work, diagrams, or charts that are better drawn in code."
---

# Image generation

Most coding agents cannot make images, but the agent CLIs on this Mac can, through
their built-in image tools, billed to the user's subscriptions, so no API key is
needed. This skill wraps them in one script any agent can call. It does not care
which model draws the picture: it uses the first one that works.

It tries `codex`, then `antigravity`, and moves on when one fails, so a usage
limit on one subscription does not stop the work.

**If your own harness can make images** (Codex has `image_gen`, Antigravity has its
`image-generator` subagent), call that directly instead of the script, which would
only start a second copy of yourself. The brief-writing and checking advice below
still applies.

## Run it

```bash
.agents/skills/imagegen/scripts/imagegen.sh -o <out.png> [options] "<brief>"
```

The script's header comment lists the flags (`-n`, `-t`, `-i`, `-e`, `-b`, `-m`).
Use the paths it prints, not `-o`: it never overwrites a file. Give the shell call a
timeout of at least 10 minutes (each backend may use its full time limit before the
next is tried), and start **distinct** images as separate parallel invocations
rather than one long `-n` run.

Pick a backend only when it matters: `-b codex` for a real alpha channel (`-t`),
which the script checks on macOS and warns about when it is missing; `-b antigravity`
for a second opinion on a mockup, since another model often finds another layout.

Output is usually PNG, around 1254x1254 for square requests (the model picks the
size; ask for "landscape 3:2" or "portrait 2:3" in the brief if the shape matters).
Resize or crop afterwards (`sips -Z 512 in.png --out out.png` on macOS, or a sharp
script) when the project needs exact pixels.

## Writing the brief

The model expands the brief itself, but a structured one gives far more consistent
results. Include only the lines that matter:

```text
Asset type: <where it will be used, e.g. 512px category icon in a mobile app>
Subject: <the thing, concretely>
Style/medium: <e.g. soft clay 3D render, matte, rounded forms>
Composition/framing: <centered, 3/4 view, fills ~80% of the canvas, no cropping>
Lighting/mood: <soft studio light from top-left, gentle ambient occlusion>
Color palette: <specific colours or "match the reference">
Text (verbatim): "<exact text>"   (omit when the image must contain no text)
Avoid: <text, watermark, background, drop shadow, extra objects>
```

UI mockups have their own brief in [ui-mockups](../ui-mockups/SKILL.md).

For a set that must look like one family, generate the first image, check it, then
pass it back with `-i` as a style reference for every later one and say "match the
style, lighting, palette and framing of the reference exactly". If the repo already
has art in the target style, pass one or two existing assets with `-i` from the
start. Keep one backend for a whole family (`-b`), since each model has its own hand.

## After generating

1. **Look at every output** before using it. Check subject, style, stray
   text/watermarks, cropping, and (for `-t`) that the background is really
   transparent (`sips -g hasAlpha file.png` on macOS).
2. If something is off, iterate with **one** targeted change: re-run with a
   sharpened brief, or run `-e -i <bad.png> "change only X; keep everything else"`.
3. Show the user the result before wiring it into the project, unless they said to
   go ahead.
4. Never overwrite an existing project asset unless asked; write a sibling
   (`icon-v2.png`) and let the user pick.
5. Generate drafts into a scratch/temp folder (UI mockups go in the ignored
   `.github/pr-assets/<topic>/`), not the tracked repo, and copy only the chosen
   image in. Then run whatever asset pipeline the repo uses (icon registry
   generators, compression, etc.).

## Troubleshooting

- `CLI not found`: install Codex or Antigravity, or set `CODEX_BIN` / `AGY_BIN`. The
  ChatGPT desktop app ships Codex at
  `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`; Homebrew's
  `antigravity-cli` cask installs `agy`.
- `no images generated`: the script prints the backend's last words. Usually a
  refused brief, an expired login (the user runs `codex login`, or signs in to
  Antigravity), or a usage limit (Antigravity names the time its quota resets). The
  script has already tried the next backend; when all fail, report it to the user
  rather than retrying in a loop.
- Antigravity runs sandboxed in an empty temp folder, with the attached images
  copied in, and the script ignores anything it returns that is only a copy of an
  attached image. Codex runs read-only.
- Codex may log MCP auth errors (e.g. a Cloudflare OAuth prompt) to stderr. They are
  harmless.
