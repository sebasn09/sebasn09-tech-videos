# SebasN09 Tech Videos

[![CI](https://github.com/sebasn09/sebasn09-tech-videos/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/sebasn09/sebasn09-tech-videos/actions/workflows/ci.yml)

Short vertical videos that explain software engineering concepts, written entirely
as code with React, TypeScript and [Remotion](https://www.remotion.dev). Every
diagram, transition and caption is a component, so an episode can be reviewed,
versioned and rendered again like any other software.

The narration and the text on screen are in Spanish.

![One frame of each of the eleven episodes](docs/images/episodes.jpg)

## Episodes

All of them are 1080x1920 at 30 fps.

| #   | Composition           | Topic                 | What it covers                                                                   | Length |
| --- | --------------------- | --------------------- | -------------------------------------------------------------------------------- | ------ |
| 01  | `Ep01-Deployments`    | Deployment strategies | Rolling Update, Blue-Green, Canary Release and automatic rollback                | 51 s   |
| 02  | `Ep02-TestingPyramid` | Testing pyramid       | Unit, integration and end-to-end tests, with Pytest, Jest and Playwright         | 54 s   |
| 03  | `Ep03-GitWorkflow`    | Git workflows         | Git Flow and Trunk-Based Development, pull requests and reviews                  | 55 s   |
| 04  | `Ep04-DevSecOps`      | DevSecOps             | SAST, SCA, image scanning, secret detection and the security gate                | 58 s   |
| 05  | `Ep05-Kubernetes`     | Kubernetes            | Containers, pods, services, autoscaling, recovery and observability              | 55 s   |
| 06  | `Ep06-NeuralNetworks` | Neural networks       | Layers, weights, activation, prediction, training and applications               | 56 s   |
| 07  | `Ep07-Observability`  | Observability         | Metrics, logs and traces used to investigate a failing checkout                  | 60 s   |
| 08  | `Ep08-FeatureFlags`   | Feature flags         | Gradual rollout, kill switch, deploy versus release and flag cleanup             | 55 s   |
| 09  | `Ep09-CloudCosts`     | Cloud costs           | What a cloud invoice pays for, avoidable costs, optimization and trade-offs      | 61 s   |
| 10  | `Ep10-RestApi`        | REST APIs             | GET, POST, PUT and DELETE on one order, status codes and resource design         | 66 s   |
| 11  | `Ep11-Rag`            | RAG                   | Indexing, retrieval and generation with sources, RAG versus training, and limits | 63 s   |

The narrations and the finished videos are not in the repository. Without them the
project still opens, and renders the same images with silence: see
[Audio](docs/audio.md).

## Features

- **Diagrams as components.** Servers, pipelines, Git graphs, pods and traffic are
  reusable pieces drawn in SVG and animated from the current frame.
- **Captions that follow the voice.** Whisper gives the timing of each word, the
  script gives the exact wording, and the pauses of the audio keep both in place.
- **Safe layout.** Diagrams and captions stay clear of the interface of TikTok,
  Reels and Shorts.
- **Visual regression.** Frames of the finished episodes are compared, byte by byte, with a
  tagged version.
- **Works without the private audio.** A clone makes its own silent placeholders, and
  demo renders are kept apart from production ones.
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
public/               Fonts, logo and local audio (not in Git)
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
- **ffmpeg** in the PATH, only to work with a narration: levelling and captions.
- **Git** with the tags of the repository, only for the visual regression.

```console
git clone https://github.com/sebasn09/sebasn09-tech-videos.git
cd sebasn09-tech-videos
npm ci
npx remotion browser ensure
npm run audio:setup
npm run dev
```

`browser ensure` downloads the headless browser that Remotion uses to render.
`audio:setup` makes silent files in place of the private narrations, and never replaces
an existing one. `dev` opens Remotion Studio. To render a video with silence:

```console
npm run render -- --demo ep01
```

Whisper is not installed: it is only needed to transcribe a new narration.

## Commands

| Command                               | What it does                                                   |
| ------------------------------------- | -------------------------------------------------------------- |
| `npm run dev`                         | Opens Remotion Studio to preview the episodes                  |
| `npm run render -- --demo ep01`       | Demo with silence, to `out/<name>-demo.mp4`                    |
| `npm run render -- ep01`              | Production, to `out/<name>.mp4`. Needs a narration             |
| `npm run audio:setup`                 | Makes the missing silent files and shows what each episode has |
| `npm run audio:level -- public/x.mp3` | Makes a levelled copy, `public/x-leveled.mp3`                  |
| `npm run transcribe -- ep01`          | Transcribes a narration on the GPU (optional package)          |
| `npm run captions -- ep01`            | Builds the captions of an episode                              |
| `npm run captions:check`              | Fails if any captions would change                             |
| `npm run regression`                  | Compares the episodes with `v1.6.0`                            |
| `npm run lint`                        | ESLint and TypeScript                                          |
| `npm run format:check`                | Prettier                                                       |
| `npm run build`                       | Bundles the project, without rendering                         |

Both renders accept several episodes or `--all`. `render` and `transcribe` replace an
existing result only with `--force`; no command replaces a narration. The
transcription package is installed on its own:

```console
npm ci --prefix tools/transcription
```

## Guides

- [Audio](docs/audio.md): silence, demo and production, your own narration, and what can
  be checked without the originals.
- [New episode](docs/new-episode.md): from the template to the final video.
- [Visual regression](docs/visual-regression.md): usage, selected frames and limits.
- [Transcription](tools/transcription/README.md): installation and security advisories.

## Known limitations

- **Continuous integration covers the code, not the image.** The
  [workflow](https://github.com/sebasn09/sebasn09-tech-videos/actions/workflows/ci.yml)
  passes on Ubuntu with Node.js 24: clean install, ESLint, TypeScript, Prettier, captions
  and bundle. It does not render.
- **Rendering and visual regression are only validated on Windows 11,** with Node.js
  26.14. macOS and the other versions in the requirements have not been tested.
- **EP03 has a small render variation** in a few pixels of some frames. See
  [Audio](docs/audio.md#render-variation-in-ep03).
- **The transcription package has open advisories.** On 2026-12-22, `npm audit`
  reported none in the main install, and 5 in `tools/transcription` (4 high and 1
  moderate). They are isolated, not fixed. See
  [its README](tools/transcription/README.md#known-security-advisories).
- **Transcription has stricter requirements:** a GPU with WebGPU support, and Node.js
  `^22.15.0` or `>=24`. It was tested on an NVIDIA GeForce RTX 5060.
- **The regression is a sample.** It covers 367 of 18,997 frames, and not the audio.

## Credits

- **Narration:** synthetic voice generated with [ElevenLabs](https://elevenlabs.io)
  during a paid promotional subscription. Not
  included in the repository.
- **Logo:** created with the help of ChatGPT for the SebasN09 personal brand.
- **Fonts:** [Inter](https://github.com/rsms/inter) and
  [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), under the SIL Open Font
  License. The licence texts are in `public/fonts`.
- **AI assistants:** ChatGPT and Claude Code were used as assistants during the
  development of the project.

The products named in the episodes belong to their owners. This project is not
affiliated with them.

## License

The source code and the documentation are under the [MIT License](LICENSE). The logo,
the SebasN09 identity, the scripts and the narrations are **not**: all rights are
reserved. Fonts and dependencies keep their own licences, and some companies need a
paid licence to use Remotion. See [NOTICE.md](NOTICE.md).
