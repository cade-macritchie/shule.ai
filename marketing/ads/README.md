# Ad creative

Source for the November 2026 Constraint Diagnosis ads. Each video is an HTML page with a `render(t)` function; `render.py` steps it frame by frame in headless Chrome and pipes the frames to ffmpeg. Textures come from `apps/web/app/textures/`.

| Page | Ad | Strikes (bell sound, seconds) |
|---|---|---|
| `v1_bell.html` | "Inquiries are up. Enrollment isn't." Bell, five constraints, end card | 0.5, 7.3, 12.45 |
| `v2_lesson.html` | Chalkboard lesson: where do families drop off? | 8.75, 11.4 |
| `v3_interview.html` | "Your best process lives in one person's head." Interview room, deliverables | 8.2 (+ pops) |

All are 15 s, 1080×1920, 30 fps. Finished MP4s are not committed; they live in Google Drive under `shule/Marketing/Ads/`.

## Render

```bash
cd marketing/ads
npm install --no-workspaces          # fonts only
pip install playwright numpy         # uses /usr/bin/google-chrome (edit render.py for another path)
python3 render.py v1_bell.html v1.mp4                    # silent video
python3 render.py v1_bell.html prev/v1 --frames 2.5,8.6  # stills at chosen times, for checking
python3 audio.py a1.wav 15 0.5,7.3,12.45                 # pad + bell strikes
python3 audio.py a3.wav 15 8.2 3.8,5.0,6.3,7.3,9.3,9.7,10.1,13.0   # 4th arg: UI pops
ffmpeg -i v1.mp4 -i a1.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart shule_ad_1_bell.mp4
```

Copy lives as literal text in each page; timings are the `seg`/`env` start times in `render(t)`. If you move a bell moment, move its strike time in the audio command too.

The still ads are on the Claude design canvas "shule ad stills".
