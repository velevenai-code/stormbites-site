# Stormbites website

Official site for the [Stormbites](https://www.youtube.com/@StormbitesHQ) YouTube Shorts channel, a Veleven Tech project.

**Live:** [https://velevenai-code.github.io/stormbites-site/](https://velevenai-code.github.io/stormbites-site/)

- [Privacy policy](https://velevenai-code.github.io/stormbites-site/privacy/)
- [Terms of service](https://velevenai-code.github.io/stormbites-site/terms/)

## What this is

A static site: home, about, privacy, and terms. The homepage has a schedule of upcoming Shorts (real titles and premiere times), topic cards, and a short note on how the videos are made. After a Short goes public, its card becomes a YouTube link automatically. The homepage also reads `videos.json` when that file has public items.

The privacy policy is written for Google OAuth verification of **Stormbites Uploader**, the internal tool that uses the YouTube Data API to upload and manage videos on our own channel.

## Local preview

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

To refresh `videos.json` from the channel feed:

```bash
python3 scripts/fetch-videos.py
```

A GitHub Action can run that script hourly so the homepage updates after new Shorts go public. The workflow file lives at `scripts/refresh-videos.workflow.yml`. To turn it on, copy it to `.github/workflows/refresh-videos.yml` with a token that has the `workflow` scope, then enable the workflow in the repository.

## Design

Deep black, navy, and silver, with gold accents, matching the Veleven Tech logo. Type is self-hosted [Instrument Sans](https://github.com/Instrument/instrument-sans) (SIL Open Font License).
