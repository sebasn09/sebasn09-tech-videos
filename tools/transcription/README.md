# Transcription

Optional package with Whisper, which transcribes the narration of a new episode
on the local GPU. It is not needed to install, preview or render the videos, and
it is separate so that the main install stays small and free of its advisories.

```console
npm ci --prefix tools/transcription
npm run transcribe -- <episode-id>
```

Run both from the root of the repository, after the main `npm ci`. The result
goes to `data/whisper-raw.json` of the episode; an existing file is only replaced
with `--force`. A GPU with WebGPU support and Node.js 22.15 or 24 and later are
required.

The first transcription downloads the model (about 560 MB) to
`node_modules/@huggingface/transformers/.cache`. Installing this package again
with `npm ci` deletes it. Neither is committed.

## Known security advisories

`npm audit` still reports 5 vulnerable packages here (4 high, 1 moderate), as of
2026-12-22. **They are isolated, not fixed.**

| Package                     | Severity | Reason                                                        |
| --------------------------- | -------- | ------------------------------------------------------------- |
| `adm-zip`                   | High     | Unsafe extraction and memory use with malicious ZIP files     |
| `sharp`                     | High     | Flaws in the image libraries it includes (libvips and others) |
| `@huggingface/transformers` | High     | Depends on `sharp` and `onnxruntime-node`                     |
| `@remotion/whisper-webgpu`  | High     | Depends on the two packages above                             |
| `onnxruntime-node`          | Moderate | Depends on `adm-zip`                                          |

The versions are pinned because `@remotion/whisper-webgpu` 4.0.551 requires
exactly `@huggingface/transformers` 4.2.0, and the fix that npm offers is a
downgrade of Remotion's package. Until there is a compatible release:

- Transcribe only your own recordings, and never expose this package as a
  service.
- Do not run `npm audit fix --force`.
- Check it again when upgrading Remotion. Both must have the same version.
