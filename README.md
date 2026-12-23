# SebasN09 Tech Videos

Short vertical videos that explain software engineering concepts, written entirely
as code with React, TypeScript and [Remotion](https://www.remotion.dev). Every
diagram, transition and caption is a component, so an episode can be reviewed,
versioned and rendered again like any other software.

The narration and the text on screen are in Spanish.

![One frame of each of the five episodes](docs/images/episodes.jpg)

## Episodes

All of them are 1080x1920 at 30 fps.

| #   | Composition           | Topic                 | What it covers                                                           | Length |
| --- | --------------------- | --------------------- | ------------------------------------------------------------------------ | ------ |
| 01  | `Ep01-Deployments`    | Deployment strategies | Rolling Update, Blue-Green, Canary Release and automatic rollback        | 51 s   |
| 02  | `Ep02-TestingPyramid` | Testing pyramid       | Unit, integration and end-to-end tests, with Pytest, Jest and Playwright | 54 s   |
| 03  | `Ep03-GitWorkflow`    | Git workflows         | Git Flow and Trunk-Based Development, pull requests and reviews          | 55 s   |
| 04  | `Ep04-DevSecOps`      | DevSecOps             | SAST, SCA, image scanning, secret detection and the security gate        | 58 s   |
| 05  | `Ep05-Kubernetes`     | Kubernetes            | Containers, pods, services, autoscaling, recovery and observability      | 55 s   |

The rendered videos are not in the repository. They can be generated with
`npm run render`.

## Features

- **Diagrams as components.** Servers, pipelines, Git graphs, pods and traffic are
  reusable pieces drawn in SVG and animated from the current frame.
- **Captions that follow the voice.** Whisper gives the timing of each word, the
  script gives the exact wording, and the pauses of the audio keep both in place.
- **Safe layout.** Diagrams and captions stay clear of the interface of TikTok,
  Reels and Shorts.
- **Visual regression.** 151 frames of the five episodes are compared, byte by byte,
  with a tagged version.
- **Reproducible output.** The render settings, the audio filters and the
  dependency versions are fixed in the repository.

## Technologies

| Area         | Tools                                                        |
| ------------ | ------------------------------------------------------------ |
| Video        | Remotion 4, React 19, TypeScript 5                           |
| Audio        | ElevenLabs (narration), ffmpeg (levelling and pauses)        |
| Captions     | Whisper on the local GPU, through `@remotion/whisper-webgpu` |
| Code quality | ESLint, Prettier, visual regression                          |
| Typography   | Inter and JetBrains Mono, included in the repository         |

## Architecture

```mermaid
flowchart TD
  Root["src/Root.tsx<br/>registers the compositions"] --> Episode["src/episodes/epNN-topic<br/>Episode.tsx"]
  Episode --> Timing["timing.ts<br/>start of each scene"]
  Episode --> Scenes["scenes/<br/>one component per scene"]
  Episode --> Data["data/captions.json"]
  Episode --> Shell["EpisodeShell<br/>background, logo, audio, captions"]
  Scenes --> Components["src/components<br/>diagrams and animation helpers"]
  Shell --> Components
  Components --> Brand["src/brand<br/>colours, fonts, layout"]
  Shell --> Public["public/<br/>audio, fonts, logo"]
```

EP01 is the exception: it was built before `EpisodeShell` and assembles the same
pieces by itself.

```text
src/brand/            Colours, fonts and safe areas
src/components/       Shared diagrams, captions and animation helpers
src/episodes/         One folder per episode, and _template
scripts/              Rendering, audio, captions and regression
tools/transcription/  Optional package with Whisper
public/               Narrations, fonts and logo
docs/                 Guides
```

## Production flow

```mermaid
flowchart LR
  Script["Script"] --> Voice["Narration<br/>ElevenLabs"]
  Voice --> Level["audio:level<br/>levelled copy"]
  Voice --> Whisper["transcribe<br/>word timing"]
  Whisper --> Captions["captions<br/>captions.json"]
  Script --> Captions
  Level --> Captions
  Captions --> Scenes["Scenes<br/>npm run dev"]
  Level --> Scenes
  Scenes --> Checks["lint, format:check,<br/>captions:check, regression"]
  Checks --> Render["render<br/>MP4 in out/"]
```

## Installation

Requirements:

- **Node.js** `^20.19.0`, `^22.13.0` or `>=24`.
- **ffmpeg** in the PATH, only for the audio and caption commands.
- **Git** with the tags of the repository, only for the visual regression.

From the root of the repository:

```console
npm ci
npx remotion browser ensure
```

The second command downloads the headless browser that Remotion uses to render.
Whisper is not installed: it is only needed to transcribe a new narration.

## Commands

| Command                               | What it does                                                  |
| ------------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                         | Opens Remotion Studio to preview the episodes                 |
| `npm run render -- ep01`              | Renders one or more episodes to `out/`; `--all` for every one |
| `npm run audio:level -- public/x.mp3` | Makes a levelled copy, `public/x-leveled.mp3`                 |
| `npm run transcribe -- ep01`          | Transcribes a narration on the GPU (optional package)         |
| `npm run captions -- ep01`            | Builds the captions of an episode                             |
| `npm run captions:check`              | Fails if any captions would change                            |
| `npm run regression`                  | Compares the episodes with `v0.5.0`                           |
| `npm run lint`                        | ESLint and TypeScript                                         |
| `npm run format:check`                | Prettier                                                      |
| `npm run build`                       | Bundles the project, without rendering                        |

`render`, `audio:level` and `transcribe` do not replace an existing file unless they
get `--force`. The transcription package is installed on its own:

```console
npm ci --prefix tools/transcription
```

## Guides

- [New episode](docs/new-episode.md): from the template to the final video.
- [Visual regression](docs/visual-regression.md): usage, selected frames and limits.
- [Transcription](tools/transcription/README.md): installation and security advisories.

## Known limitations

- **Continuous integration has not been validated yet.** The workflow in
  `.github/workflows/ci.yml` has never run on GitHub Actions. Its steps have only been
  run by hand on Windows.
- **Tested on one system.** Everything was verified on Windows 11 with Node.js 26.14.
  The other versions in the requirements, Linux and macOS have not been tested.
- **The transcription package has open advisories.** On 2026-12-22, `npm audit`
  reported none in the main install, and 5 in `tools/transcription` (4 high and 1
  moderate). They are isolated, not fixed. See
  [its README](tools/transcription/README.md#known-security-advisories).
- **Transcription has stricter requirements:** a GPU with WebGPU support, and Node.js
  `^22.15.0` or `>=24`. It was tested on an NVIDIA GeForce RTX 5060.
- **The regression is a sample.** It covers 151 of 8,171 frames, and not the audio.

## Credits

- **Narration:** synthetic voice generated with [ElevenLabs](https://elevenlabs.io)
  during a paid promotional subscription.
- **Logo:** created with the help of ChatGPT for the SebasN09 personal brand.
- **Fonts:** [Inter](https://github.com/rsms/inter) and
  [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), under the SIL Open Font
  License. The licence texts are in `public/fonts`.
- **AI assistants:** ChatGPT and Claude Code were used as assistants during the
  development of the project.

The products named in the episodes belong to their owners. This project is not
affiliated with them.

## License

No licence has been granted yet, so all rights are reserved for now. The code, the
visual identity and the narrations will be covered separately, and third-party
resources keep their own licences. Remotion has
[its own licence](https://www.remotion.dev/docs/license), and some companies need a paid
one to use it.
