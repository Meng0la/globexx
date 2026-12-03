# Globexx — unofficial redesign preview V3.1

Eight static pages. This is a demonstration, not the company's official website.

GitHub Pages: Settings → Pages → Source → GitHub Actions. The included workflow downloads the licensed source video and encodes local MP4, WebM and a poster before deploying. If download or encoding fails, the workflow stops rather than publishing a broken railway video.

Locally: `bash scripts/prepare-rail.sh` (requires curl and FFmpeg), then `python3 -m http.server 8000`.

Rail footage: [Freight Train passing by at Natchez, Louisiana](https://commons.wikimedia.org/wiki/File:Freight_Train_passing_by_at_Natchez,_Louisiana.webm), Isma Monfort Vialcanet, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Excerpted, muted, cropped and looped. Illustrative only; no affiliation implied.

See LEIA-ME.md for the original prototype limitations. Product media and company trademarks require approval before commercial use. Compatibility recommendations and form submission are not implemented. Noindex is included on every preview page.
