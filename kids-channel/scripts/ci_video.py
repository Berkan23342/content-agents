"""Makes and uploads the day's Bubbly Kids TV videos on a server (GitHub Actions).

  python3 scripts/ci_video.py story|story-short|auto [--date YYYY-MM-DD] [--no-upload]
  python3 scripts/ci_video.py due        prints the videos that are due and not uploaded yet ("story", or nothing)

Since 2026-11-08 a day is one new story (scripts/fun.py --daily) and a vertical Short cut from it (--short): fewer
videos, each one different, because YouTube does not monetise template-made look-alikes. On Sundays the week's stories
also go out together in one long video at 10:00 (--weekly), for watch time, and on Wednesdays (since 2026-12-23)
a themed collection of earlier stories of one kind, 20-25 minutes, at 10:00 (--themed). Both long videos are made
the afternoon before (due_now). YouTube publishes them at
17:00 and 20:00 Istanbul time; if that time has already passed, the video goes out right away. The old daily formats
(learn, fun, short1, short2) can still be made by hand.
"""
import argparse
import glob
import json
import datetime as dt
import os
import subprocess
import sys
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TZ = ZoneInfo("Europe/Istanbul")
PUBLISH_HOUR = {"story": 17, "story-short": 20, "weekly": 10, "themed": 10, "sleepy": 18, "learn": 10, "short1": 13, "fun": 18, "short2": 21}
# The daily story Short was stopped on 2026-11-16: made-for-kids Shorts got almost no views in the Shorts feed
# (0-4 each in a week), so it only used an upload. It can still be made by hand ("story-short").
DAILY = ("story",)
LOG = os.path.join(ROOT, "logs", "uploaded.txt")


def uploaded(vid):
    return os.path.exists(LOG) and any(line.startswith(f"{vid}.mp4 ") for line in open(LOG))


def video_id(kind, date):
    return date if kind == "learn" else f"{date}-{kind}"


def due(date):
    """The day's story and its Short; on Sundays also the week's stories in one video (last, so the daily ones go first)."""
    todo = [k for k in DAILY if not uploaded(video_id(k, date))]
    # GitHub sometimes starts the afternoon runs 8-10 hours late, after midnight in Istanbul: the day's story is
    # written at 08:00, so before 10:00 a missing story is not an error yet (it was, 2 failures a night, 12-10..12-15)
    early = date == dt.datetime.now(TZ).date().isoformat() and dt.datetime.now(TZ).hour < 10
    if early and not glob.glob(os.path.join(ROOT, "stories", "new", "*.json")):
        todo = [k for k in todo if k != "story"]
    if dt.date.fromisoformat(date).weekday() == 6 and not uploaded(video_id("weekly", date)):
        todo.append("weekly")
    # on Wednesdays (since 2026-12-23) a themed collection of earlier stories of one kind (scripts/fun.py --themed)
    if dt.date.fromisoformat(date).weekday() == 2 and date >= "2026-12-23" and not uploaded(video_id("themed", date)):
        # since 2027-01-06 a sleep video takes its place, once the owner has seen it ("approved" in stories/sleepy/<date>.json)
        plan = os.path.join(ROOT, "stories", "sleepy", f"{date}.json")
        if not uploaded(video_id("sleepy", date)):
            todo.append("sleepy" if os.path.exists(plan) and json.load(open(plan)).get("approved") else "themed")
    return todo


def due_now():
    """(kind, date) of everything to make now. From noon on, tomorrow's long video (Sunday's or Wednesday's, at 10:00)
    is made the day before: neither uses tomorrow's story, and a 30-minute video can take two hours to render.
    Today's story must be out of the way first, because Sunday's video also tells Saturday's story."""
    now = dt.datetime.now(TZ)
    today, tomorrow = now.date().isoformat(), (now.date() + dt.timedelta(days=1)).isoformat()
    todo = [(kind, today) for kind in due(today)]
    if now.hour >= 12 and not todo:
        todo = [(kind, tomorrow) for kind in due(tomorrow) if kind in ("weekly", "themed", "sleepy")]
    return todo


def run(*cmd, tries=1):
    for attempt in range(tries):
        if subprocess.run(cmd, cwd=ROOT).returncode == 0:
            return
        print(f"attempt {attempt + 1} failed: {' '.join(cmd[:4])}", flush=True)
    raise SystemExit(f"failed: {' '.join(cmd)}")


def make(kind, date, upload):
    vid = video_id(kind, date)
    if uploaded(vid):
        print(f"{vid} already uploaded")
        return
    py = sys.executable
    short = kind.startswith("short") or kind == "story-short"
    if kind == "story":
        run(py, "scripts/fun.py", "--date", date, "--daily")
    elif kind in ("weekly", "themed", "sleepy"):
        run(py, "scripts/fun.py", "--date", date, f"--{kind}")
        if not os.path.exists(os.path.join(ROOT, "build", vid, "props.json")):
            print(f"{vid}: not enough stories this week, no video")
            return
    elif kind == "story-short":
        if not os.path.exists(os.path.join(ROOT, "build", f"{date}-story", "props.json")):  # a later run: rebuild the story
            run(py, "scripts/fun.py", "--date", date, "--daily")
        run(py, "scripts/fun.py", "--date", date, "--short")
    elif short:
        run(py, "scripts/short.py", "--date", date, "--slot", kind[-1])
    else:
        run(py, "scripts/episode.py" if kind == "learn" else "scripts/fun.py", "--date", date)
    os.makedirs(os.path.join(ROOT, "out", "episodes"), exist_ok=True)
    mp4, jpg, props = f"out/episodes/{vid}.mp4", f"out/episodes/{vid}.jpg", f"--props=build/{vid}/props.json"
    composition = "StoryShort" if kind == "story-short" else "Short" if short else "Episode"
    run("npx", "remotion", "render", "src/index.tsx", composition, mp4, props, "--timeout=120000", "--log=error", tries=3)
    if not short:  # YouTube shows no custom thumbnails in the Shorts feed
        run("npx", "remotion", "still", "src/index.tsx", "Thumbnail", jpg, props, "--image-format=jpeg", "--scale=0.6667",
            "--timeout=120000", "--log=error", tries=3)
    if not upload:
        print(f"rendered {mp4} (not uploaded)")
        return

    publish = dt.datetime.combine(dt.date.fromisoformat(date), dt.time(PUBLISH_HOUR[kind]), TZ)
    args = [py, "scripts/upload_youtube.py", "--video", mp4, "--meta", f"build/{vid}/meta.json", "--log", LOG]
    if not short:
        args += ["--thumbnail", jpg]
    if publish - dt.datetime.now(TZ) > dt.timedelta(minutes=15):
        args += ["--publish-at", publish.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")]
    else:
        args += ["--privacy", "public"]
    run(*args)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("kind", choices=["story", "story-short", "weekly", "themed", "sleepy", "learn", "fun", "short1", "short2", "auto", "due"])
    p.add_argument("--date", default="")
    p.add_argument("--no-upload", action="store_true")
    a = p.parse_args()
    date = a.date or dt.datetime.now(TZ).date().isoformat()
    todo = [(k, date) for k in due(date)] if a.date else due_now()
    if a.kind == "due":
        print(" ".join(kind for kind, _ in todo))
        return
    failed = []
    for kind, on in todo if a.kind == "auto" else [(a.kind, date)]:
        try:  # a missing daily story must not stop the Sunday compilation (it did on 2026-11-29)
            make(kind, on, not a.no_upload)
        except SystemExit as e:
            print(f"{kind}: {e}", flush=True)
            failed.append(kind)
    if failed:
        raise SystemExit(f"failed: {' '.join(failed)}")


if __name__ == "__main__":
    main()
