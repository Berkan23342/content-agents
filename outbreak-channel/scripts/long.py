"""One long horizontal Outbreak Diary story (16:9, 8-10 minutes): a whole story in one video, told in nights.

A trial since 2026-12-31, after the rival analysis: small new zombie channels grow with 8-12 minute stories. Unlike the
old full-story film (scripts/film.py, the vertical parts in the middle of the screen) the scenes fill the screen
(src/Long.tsx). It never uploads anything.

Script: story/long/<id>.json {id, title, thumb, summary, narrator, ambience, grade, beats}. A beat is as in diary.py,
(never in a story/*/new/ folder: a push there starts the upload job), plus: night (starts a chapter "NIGHT N"), chapter (its name), say (what is spoken, when it differs from the caption),
shot (which view of WIDE in src/Long.tsx), cam up/down.

  ../kids-channel/.venv/bin/python scripts/long.py story/long/marlow.json     -> build/long-<id>/{props,meta}.json
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

import diary  # noqa: E402
from diary import SHAKES, SR, Builder, chunks_for, clip, dread, mix, radio, sfx_name, speak_all  # noqa: E402
from diarycheck import LOOK, MOODS, POSES, SCENES as SHORT_SCENES, SFX, THINGS, parse_who  # noqa: E402
from episode import fmt  # noqa: E402
from film import write_audio  # noqa: E402

GAP = 0.45
NIGHT_GAP = 1.6  # quiet before a new night
END = 9.0
KEYS = {"scene", "text", "hl", "sfx", "cam", "tone", "rain", "fog", "flashlight", "alarm", "hold", "speaker", "say", "night",
        "chapter", "shot", "flip"}
# Drawn for the wide film only (src/rich/train.tsx); the writers of the Shorts cannot use them. "who" works as in a Short:
# person:pose:mood:item from the story's "cast". "nell" is the one person seen in the signal box's window.
TRAIN = {"rail": {"cars", "stopped", "bridge", "sea", "dawn", "zombies", "roll", "dark", "empty", "broken"},
         "cab": {"zombies", "signal", "stopped", "lamps", "dawn", "who"},
         "train_car": {"zombies", "light", "laps", "blanket", "stopped", "dawn", "alone", "who"},
         "signal_box": {"name", "zombies", "sheet", "nell", "blink", "red", "dark", "dawn"},
         "levers": {"zombies", "tied", "who"}, "gauge": {"level"}}
SCENES = {**SHORT_SCENES, **{k: dict.fromkeys(v) for k, v in TRAIN.items()}}


def person(spec, entry):
    who, pose, mood, item = parse_who(entry)
    return {"look": spec["cast"][who], "pose": pose, "mood": mood, "item": item}


def scene_params(spec, x):
    """What the drawing gets: the beat's own settings, with the people looked up in the cast."""
    p = {k: v for k, v in x.items() if k not in KEYS | {"who"}}
    if "who" in x and x["scene"] in TRAIN:
        p["people"] = [person(spec, w) for w in x["who"]]
    elif "who" in x:
        p["who"] = x["who"]
    if "nell" in x:
        p["nell"] = person(spec, x["nell"])
    return p


def check(spec):
    for name, look in spec.get("cast", {}).items():
        for k, v in look.items():
            if k not in LOOK or (isinstance(LOOK[k], set) and v not in LOOK[k]):
                raise SystemExit(f"cast {name}: {k}={v!r} cannot be drawn")
    for i, b in enumerate(spec["beats"], 1):
        if b["scene"] in TRAIN:
            for w in [*b.get("who", []), *([b["nell"]] if "nell" in b else [])]:
                who, pose, mood, item = parse_who(w)
                if who not in spec.get("cast", {}) or pose not in POSES or mood not in MOODS or (item and item not in THINGS):
                    raise SystemExit(f"beat {i}: {w!r} cannot be drawn")
        if b["scene"] not in SCENES:
            raise SystemExit(f"beat {i}: unknown scene {b['scene']!r}")
        extra = set(b) - KEYS - set(SCENES[b["scene"]]) - {"sign", "full"}  # drawn only in the long film
        if extra:
            raise SystemExit(f"beat {i} ({b['scene']}): unknown settings {extra}")
        for s in b.get("sfx", []):
            if sfx_name(s) not in SFX:
                raise SystemExit(f"beat {i}: unknown sound {s}")
        for h in b.get("hl", []):
            if h.lower() not in b["text"].lower():
                raise SystemExit(f"beat {i}: {h!r} is not in the text")


def phrases(chunks, hl, most=6):
    """The 1-3 word captions as calm phrases, a sentence cut into even parts of at most six words (no word left alone,
    "Mr." does not end a sentence), with only the wanted phrase in red."""
    words = []  # word, start
    for c in chunks:
        n = len(c["words"])
        words += [(w, c["at"] + (c["until"] - c["at"]) * k // n) for k, w in enumerate(c["words"])]
    plain = [w.lower().strip(".,!?\"'") for w, _ in words]
    red = [False] * len(words)
    for h in hl:
        want = [w.strip(".,!?\"'") for w in h.lower().split()]
        for k in range(len(plain) - len(want) + 1):
            if plain[k:k + len(want)] == want:
                red[k:k + len(want)] = [True] * len(want)
                break
    out, start = [], 0
    for k, (w, _) in enumerate(words):
        if k + 1 < len(words) and (w[-1] not in ".!?" or w in ("Mr.", "Mrs.")):
            continue
        n = k + 1 - start
        parts = -(-n // most)
        cuts = [start + round(n * q / parts) for q in range(parts + 1)]
        for q in range(1, parts):  # a name stays whole; a comma is a better place to cut
            if words[cuts[q] - 1][0] in ("Mr.", "Mrs."):
                cuts[q] -= 1
            else:
                for near in (cuts[q] - 1, cuts[q] + 1):
                    if words[near - 1][0].endswith(",") and 2 <= near - cuts[q - 1] <= most and 2 <= cuts[q + 1] - near <= most:
                        cuts[q] = near
                        break
        for a, z in zip(cuts, cuts[1:]):
            out.append({**chunks[0], "words": [w for w, _ in words[a:z]], "hl": red[a:z], "at": words[a][1],
                        "until": words[z][1] if z < len(words) else chunks[-1]["until"]})
        start = k + 1
    return out


def build(spec):
    b = Builder()
    voice = lambda x: x.get("speaker", spec["narrator"])  # noqa: E731
    speak_all([(voice(x), x.get("say", x["text"])) for x in spec["beats"]])
    beats, chunks, nights, starts = [], [], [], [0.0]
    b.sfx.append((0.0, "thud"))
    cur, runs, prev, mutes = 0.05, {}, None, []
    raw = spec["beats"]
    for i, x in enumerate(raw):
        if "night" in x:
            mutes.append((cur, cur + NIGHT_GAP))
            cur += NIGHT_GAP - 0.6
            b.sfx.append((cur, "thud"))
            nights.append({"at": b.f(cur), "n": x["night"], "name": x["chapter"]})
            starts.append(cur)
        start = cur
        lead = 0.9 if "night" in x else 0.1
        c = clip(voice(x), x.get("say", x["text"]))
        if x["scene"] == "radio" and x.get("speaker") == "announcer":
            c = radio(c)
        b.voices.append((start + lead, c))
        d = len(c) / SR
        chunks += phrases(chunks_for(x["text"], [], start + lead - 0.06, start + lead + d, b.f, "speaker" in x), x.get("hl", []))
        hits = []
        for s in x.get("sfx", []):
            at = float(str(s).partition("@")[2] or 0.1) + (lead - 0.1)
            b.sfx.append((start + at, sfx_name(s)))
            if sfx_name(s) in SHAKES:
                hits.append(b.f(at))
        end = start + lead + d + float(x.get("hold", GAP))
        runs[x["scene"]] = runs.get(x["scene"], -1) + 1
        last = i == len(raw) - 1
        if last:
            b.sfx.append((end + 0.1, "sting"))
            sting = end + 0.1
            end = sting + 1.0
        nxt = raw[i + 1] if not last else None
        cams = ["push", "left", "pull", "right"]
        begin = b.f(start) if i else 0
        beats.append({"from": begin, "duration": 0, "scene": x["scene"], "p": scene_params(spec, x),
                      "cam": x.get("cam", cams[i % 4]), "tone": x.get("tone", "night"), "rain": bool(x.get("rain")),
                      "fog": bool(x.get("fog")), "flashlight": bool(x.get("flashlight")), "alarm": bool(x.get("alarm")),
                      "cutIn": i > 0 and (prev != x["scene"] or "night" in x), "cutOut": bool(nxt) and (nxt["scene"] != x["scene"] or "night" in nxt),
                      "hits": hits, "seed": diary.zlib.crc32(f"{spec['id']}-{x['scene']}-{runs[x['scene']] // 2}".encode()) % 997,
                      "place": diary.zlib.crc32(spec["id"].encode()) % 997, "shot": x.get("shot", runs[x["scene"]]),
                      "flip": bool(x.get("flip", False))})
        beats[-1]["duration"] = b.f(end) - begin
        prev, cur = x["scene"], end
    chunks[0]["at"] = 0
    end_at = cur
    b.t = cur + END
    starts.append(end_at)
    ambience = spec.get("ambience", "night")
    # a new score for every night, so nine minutes do not sound like one loop
    for k, (s, e) in enumerate(zip(starts, starts[1:] + [b.t])):
        b.music.append((s, e, lambda length, work, k=k: dread.score(length, work, f"long-{spec['id']}-{k}", ambience, 0.5)))
    b.mutes = mutes + [(sting - 0.6, sting)]
    b.music_gain = 0.2
    props = {"durationInFrames": b.f(b.t), "audio": "", "title": spec["title"], "thumb": spec["thumb"], "grade": spec.get("grade"),
             "beats": beats, "chunks": chunks, "nights": nights, "endAt": b.f(end_at),
             **{k: spec[k] for k in ("question", "thumbBeat") if k in spec}}
    marks = [(0, spec.get("opening", "The dead remember"))] + [(n["at"] / 30, f"Night {n['n']}: {n['name']}") for n in nights]
    meta = {"title": spec["title"][:100],
            "description": "\n".join([spec["summary"], "", "Chapters", *[f"{fmt(t)} {name}" for t, name in marks], "",
                                      "A complete animated story. New Outbreak Diary stories every week.",
                                      "An original story. All characters, places and events are fictional.", "",
                                      "#zombie #zombiestory #horrorstory #survivalstory #animation"]),
            "tags": ["zombie story", "zombie apocalypse", "zombie outbreak", "zombie survival", "survival story", "horror story",
                     "animated horror story", "scary story", "outbreak diary"]}
    return b, props, meta


def main():
    spec = json.load(open(sys.argv[1]))
    check(spec)
    work = os.path.join(ROOT, "build", f"long-{spec['id']}")
    os.makedirs(work, exist_ok=True)
    b, props, meta = build(spec)
    props["audio"] = write_audio(mix(b, work), f"long-{spec['id']}", SR)
    json.dump(props, open(os.path.join(work, "props.json"), "w"))
    json.dump(meta, open(os.path.join(work, "meta.json"), "w"), indent=2, ensure_ascii=False)
    print(f"{spec['title']!r}: {b.t / 60:.2f} min, {len(props['beats'])} beats, longest picture "
          f"{max(x['duration'] for x in props['beats']) / 30:.1f}s")


if __name__ == "__main__":
    main()
