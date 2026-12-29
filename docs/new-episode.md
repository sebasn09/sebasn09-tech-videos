# New episode

How to add an episode from the template in `src/episodes/_template`. The examples
use `ep12` and the name `ep12-topic`.

You need the main install, ffmpeg in the PATH and, for step 3, the optional
[transcription package](../tools/transcription/README.md).

## 1. Copy the template

Copy `src/episodes/_template` to `src/episodes/ep12-topic`. It has two scenes, the
timing, the script and empty captions. The template itself is not registered, so
it never shows up in Remotion Studio.

## 2. Add the narration

Save the recording as `public/ep12-topic.mp3` and make the levelled copy:

```console
npm run audio:level -- public/ep12-topic.mp3
```

It creates `public/ep12-topic-leveled.mp3` and does not touch the original. Git ignores
both: keep your own backup. Write
that name in the `audio` prop of `Episode.tsx`.

Register the episode in `scripts/episodes.mjs`:

```js
{
  id: "ep12",
  composition: "Ep12-Topic",
  output: "ep12-topic",
  dir: "src/episodes/ep12-topic",
  audio: "public/ep12-topic-leveled.mp3",
  captionsAudio: "public/ep12-topic-leveled.mp3",
},
```

## 3. Make the captions

```console
npm run transcribe -- ep12
```

Then write the exact words of the narration in `data/script.txt`, with one line for
each segment between pauses, and build the captions:

```console
npm run captions -- ep12
```

It also saves the pauses of the voice in `data/pauses.json`, so the captions can be
checked without the audio.

The script corrects the wording of Whisper with yours. If it stops, the number of
lines or words does not match what it heard. If Whisper gives the last
word of a line less than 50 ms, that word shares the time of the previous one.

These marks help:

| Mark                 | Use                                                      |
| -------------------- | -------------------------------------------------------- |
| `word\|`             | Starts a new caption page after the word                 |
| `Por_qué`            | Two words that Whisper heard as one                      |
| `DevSecOps<DEV+OPS>` | One word that Whisper heard in pieces, without pauses    |
| `APIs<A/P/IS>`       | One word that Whisper heard in pieces, with a pause each |

## 4. Register the composition

Get the length of the audio in seconds:

```console
ffprobe -v error -show_entries format=duration -of csv=p=0 public/ep12-topic-leveled.mp3
```

Multiply it by 30, round it up, and add the composition to `src/Root.tsx`:

```tsx
<Composition
  id="Ep12-Topic"
  component={Ep12}
  durationInFrames={1650}
  fps={30}
  width={1080}
  height={1920}
/>
```

## 5. Build the scenes

- `timing.ts` holds the second in which each scene starts. Use pauses of the
  narration: scenes never overlap, so the audio never shifts.
- Inside a scene, `useSeconds()` counts from the start of that scene.
- Reuse the pieces of `src/components` before drawing new ones.
- Keep diagrams between y = 420 and y = 1250, and x = 60 and x = 1020. Captions use
  y = 1300 to 1500, and the rest is covered by the interface of the platforms.
- Brand red is the main accent. Amber is only for failures.

Preview it with `npm run dev`.

## 6. Check and render

```console
npm run lint
npm run format:check
npm run captions:check
npm run regression
npm run render -- ep12
```

`regression` confirms that the earlier episodes did not change. The video goes to
`out/ep12-topic.mp4`.

## 7. Protect it

Once the episode is finished, add its frames to `scripts/episodes.mjs`, with its last
frame as the second number:

```js
regressionFrames: every(55, 1649),
```

Commit, create the tag, and set it as the default of `--ref` in
`scripts/visual-regression.mjs`. From then on, the new episode is also compared. Until
then the regression skips it, and says so.
