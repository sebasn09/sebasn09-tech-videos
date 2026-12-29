# Visual regression

Checks that a change in the code does not alter the finished episodes. It
renders the same frames from a Git reference (`v1.5.0` by default) and from the
working tree, on the same machine, and compares the images byte by byte.

## Usage

Requires `npm ci`, `npm run audio:setup`, the Git tags and the browser of Remotion
(`npx remotion browser ensure`). The script never downloads anything: it stops
if something is missing.

```console
npm run regression                      # every episode in the reference
npm run regression -- ep02 ep04         # only some episodes
npm run regression -- --fresh           # renders the reference again
npm run regression -- --ref <tag> ep03  # compares with another tag or commit
```

| Exit code | Meaning                                           |
| --------- | ------------------------------------------------- |
| 0         | Every frame is identical                          |
| 1         | A frame, the size, the rate or the length changed |
| 2         | The test could not run                            |

When frames differ, their numbers are listed and both versions stay in
`.regression/` (`reference-<commit>/` and `current/`) to compare them by eye.
That folder is ignored by Git and can be deleted at any time.

If a change is intended, commit it, tag it and update the default of `--ref` in
`scripts/visual-regression.mjs`.

## Selected frames

The lists are in `scripts/episodes.mjs`. Every scene has at least two frames.

| Episode | Frames | Selection                                     |
| ------- | ------ | --------------------------------------------- |
| EP01    | 26     | Chosen by hand: key moments and scene changes |
| EP02    | 30     | Chosen by hand: key moments and scene changes |
| EP03    | 31     | Every 55 frames from 10, plus the last one    |
| EP04    | 33     | Every 55 frames from 10, plus the last one    |
| EP05    | 31     | Every 55 frames from 10, plus the last one    |
| EP06    | 32     | Every 55 frames from 10, plus the last one    |
| EP07    | 46     | Every 40 frames from 10, plus the last one    |
| EP08    | 31     | Every 55 frames from 10, plus the last one    |
| EP09    | 34     | Every 55 frames from 10, plus the last one    |
| EP10    | 37     | Every 55 frames from 10, plus the last one    |
| EP11    | 36     | Every 55 frames from 10, plus the last one    |

A new episode has no list until it is finished. After that, the script skips it, and says
so, until a tag that contains it becomes the default of `--ref`. Meanwhile, compare it
with a commit: `npm run regression -- --ref <commit> ep12`. See [New episode](new-episode.md#7-protect-it).

## Limits

- It is a sample: 367 of 18,997 frames. A change that only affects other frames is
  not detected.
- It does not check the audio or the encoding of the final MP4. The frames are the same
  with the narrations or with silence, so it works in a clone without them.
- Both sides use the installed dependencies. To see the effect of an upgrade,
  render the reference before upgrading and do not use `--fresh` afterwards.
- Do not run it at the same time as `build` or `render`: they share a cache, and one
  of them can fail.
- Images from different machines are not comparable, so they are not shared.

## Captions

`npm run captions:check` regenerates the captions of every episode in memory and
fails if any `captions.json` would change. With a narration it measures its pauses
again, which requires ffmpeg; without it, it uses `data/pauses.json`. The audio of each
episode is fixed as `captionsAudio` in `scripts/episodes.mjs`.
