"""render.py page.html out.mp4 [--frames t1,t2,...]  — drives render(t) in headless Chrome."""
import sys, subprocess, os, asyncio
from playwright.async_api import async_playwright

async def main():
    page_file, out = sys.argv[1], sys.argv[2]
    times = None
    if "--frames" in sys.argv:
        times = [float(x) for x in sys.argv[sys.argv.index("--frames") + 1].split(",")]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        await pg.goto("file://" + os.path.abspath(page_file))
        await pg.evaluate("document.fonts.ready")
        await pg.wait_for_timeout(300)
        stage = pg.locator(".stage")
        if times:
            for t in times:
                await pg.evaluate(f"render({t})")
                await stage.screenshot(path=f"{out}_{t:05.2f}.jpg", type="jpeg", quality=85)
            await b.close(); return
        dur = await pg.evaluate("DURATION")
        n = round(dur * 30)
        tmp = out[:-4] + ".tmp.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30", tmp], stdin=subprocess.PIPE)
        for i in range(n):
            await pg.evaluate(f"render({i / 30})")
            ff.stdin.write(await stage.screenshot(type="jpeg", quality=92))
        ff.stdin.close()
        if ff.wait() == 0: os.replace(tmp, out)
        await b.close()

asyncio.run(main())
