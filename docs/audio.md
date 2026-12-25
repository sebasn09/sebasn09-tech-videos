# Audio

The narrations of the series are private: they are not in the repository, and Git
ignores every `public/*.mp3`. The project works without them.

## Without the narrations

```console
npm run audio:setup
```

It makes a silent file for each episode without audio, on your computer, and says
what each episode has. It never replaces a file that exists. After that you can open
Remotion Studio and render a demo:

```console
npm run dev
npm run render -- --demo ep01
```

## Demo and production

`npm run render` tells them apart, so that a silent video is never taken for a final
one:

|                  | Demo                            | Production                   |
| ---------------- | ------------------------------- | ---------------------------- |
| Command          | `npm run render -- --demo ep01` | `npm run render -- ep01`     |
| Audio            | Silence                         | Original or custom narration |
| File             | `out/<name>-demo.mp4`           | `out/<name>.mp4`             |
| With other audio | Stops                           | Stops                        |

The image is the same in both. The original narrations are recognised by their hash,
in `scripts/original-audio.json`; any other file counts as custom, and the silent
ones carry a mark in their metadata.

## Your own narration

1. Delete the silent file of the episode, if there is one.
2. Save yours with the name that `audio` has in `scripts/episodes.mjs`, for example
   `public/ep03-git-workflow-leveled.mp3`. To level it, save it as
   `public/ep03-git-workflow.mp3` and run
   `npm run audio:level -- public/ep03-git-workflow.mp3`.
3. Render it with `npm run render -- ep03`.

The captions and the scenes follow the original voice, so another one will not match
by itself, and `npm run captions:check` fails for that episode. To adapt them, follow the [new episode guide](new-episode.md) from step 3:
transcription, captions, length and timing of the scenes.

No command replaces an existing narration. To make a levelled copy again, delete it
yourself first.

## What can be checked without the narrations

| Check                                                 | Public clone | Needs the original audio     |
| ----------------------------------------------------- | ------------ | ---------------------------- |
| Install, ESLint, TypeScript, Prettier and bundle      | Yes          | No                           |
| Remotion Studio and demo render                       | Yes          | No                           |
| Visual regression, 229 frames                         | Yes          | No                           |
| Captions, from the pauses saved in `data/pauses.json` | Yes          | No                           |
| Pauses, measured again from the voice                 | No           | Yes                          |
| Transcription identical to `data/whisper-raw.json`    | No           | Yes, and a GPU               |
| Levelled copies identical to the ones used            | No           | Yes                          |
| MP4 identical to the published videos                 | No           | Yes, except EP03 (see below) |

`npm run captions:check` says which source it used for each episode.

## Render variation in EP03

EP03 does not render to exactly the same bytes every time. In repeated renders of the
same code on the same computer, a few dozen of the 2 million pixels changed in some
frames between 147 and 162. The audio is identical, and the difference cannot be seen
at normal playback. The cause has not been identified.

The published MP4 of the other four episodes were reproduced byte by byte, on Windows 11
with Node.js 26.14. The visual regression does not sample those frames of EP03, so it
stays stable, but it does not detect this variation either.
