"""Checks a Bubbly Kids TV story script (stories/new/*.json) without rendering anything, and plans the coming days.
Standard library only.

  python3 scripts/storycheck.py stories/new/2026-11-01-ducks-new-friend.json   "ok", or the first problem found
  python3 scripts/storycheck.py --plan [days]                                  each coming day's kind and its story

scripts/fun.py uses the same checks and the same plan.
"""
import datetime as dt
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), "shared"))
from novelty import overlap  # noqa: E402

CHARACTERS = {"chick", "bunny", "duck", "cat", "pig", "sheep", "frog", "dog", "cow", "lion", "owl", "turtle", "bear"}
SCRIPT_BGS = {"day", "park", "farm", "forest", "pond", "dusk", "night", "rain", "beach", "garden", "playground", "bedroom", "underwater"}
SCRIPT_ACTS = {"jump", "shake", "spin", "sleep", "wake", "wave"}
SCRIPT_SFX = {"whoop", "pop", "tick", "ding", "sparkle", "whoosh", "boing", "thunder", "splash"}
PROP_ICONS = {"apple", "heart", "carrot", "pumpkin", "sun", "star", "leaf", "fish", "drop", "grapes", "flower", "icecream",
              "ball", "gift", "cake", "banana", "strawberry", "orange", "cookie", "egg", "jellyfish", "kite", "moon", "nest",
              "crown", "rainbow", "tree", "umbrella", "van", "watermelon", "xylophone", "yoyo", "balloon",
              "fullmoon", "fullmoon_scarf"}  # the last two only for the sleep videos (stories/sleepy)


# The daily story's kind takes turns, one a day; each kind has its own narrator, music and opening (scripts/fun.py
# KIND_STYLE), so no two days in a row look and sound alike.
ROTATION = ["adventure", "kindness", "learning", "funny", "feelings", "bedtime"]
FIRST_DAY = dt.date(2026, 11, 9)
KINDS = set(ROTATION)
# what a story is about; the same theme at most twice among the waiting stories and the last few published
THEMES = {
    "sharing", "kindness", "friendship", "helping", "honesty", "patience", "trying", "bravery", "manners", "feelings",
    "safety", "nature", "weather", "seasons", "food", "colors", "counting", "shapes", "sounds", "family", "bedtime",
    "play", "animals", "health", "tidying", "music",
}
THEME_LIMIT = 2
RECENT_USED = 6


class StoryError(ValueError):
    pass


def check_story(spec):
    """Raises StoryError with a readable message when a story script uses something the renderer does not have."""
    for key in ("title", "summary", "lesson", "shots"):
        if key not in spec:
            raise StoryError(f"missing '{key}'")
    if len(spec["title"]) > 26 or len(spec["title"].split()) > 5:
        raise StoryError("the title is written big on the thumbnail: at most 5 words and 26 characters")
    for i, shot in enumerate(spec["shots"]):
        where = f"shot {i + 1}"
        if shot.get("bg") not in SCRIPT_BGS:
            raise StoryError(f"{where}: bg must be one of {sorted(SCRIPT_BGS)}")
        on_stage = {a["name"] for a in shot.get("actors", [])}
        props = {p["id"] for p in shot.get("props", [])}
        for a in shot.get("actors", []):
            if a["name"] not in CHARACTERS:
                raise StoryError(f"{where}: unknown character {a['name']!r}, use {sorted(CHARACTERS)}")
        for p in shot.get("props", []):
            if p.get("icon") not in PROP_ICONS:
                raise StoryError(f"{where}: unknown prop icon {p.get('icon')!r}, use {sorted(PROP_ICONS)}")
        for j, st in enumerate(shot["steps"]):
            kind = next(iter(st))
            w = f"{where} step {j + 1} ({kind})"
            who = st.get(kind) if kind in ("line", "enter", "move", "leave", "arrive", "act") else None
            if kind == "enter":
                if who not in CHARACTERS:
                    raise StoryError(f"{w}: unknown character {who!r}")
                on_stage.add(who)
            elif who is not None and who != "all" and who not in on_stage:
                raise StoryError(f"{w}: {who!r} is not on stage in this shot (add it to 'actors' or 'enter' it first)")
            if kind == "act" and st.get("kind") not in SCRIPT_ACTS:
                raise StoryError(f"{w}: kind must be one of {sorted(SCRIPT_ACTS)}")
            if kind == "line" and st.get("act") and st["act"] not in SCRIPT_ACTS:
                raise StoryError(f"{w}: act must be one of {sorted(SCRIPT_ACTS)}")
            if kind == "sfx" and st["sfx"] not in SCRIPT_SFX:
                raise StoryError(f"{w}: sfx must be one of {sorted(SCRIPT_SFX)}")
            if kind == "prop":
                if st.get("icon") not in PROP_ICONS:
                    raise StoryError(f"{w}: unknown prop icon {st.get('icon')!r}")
                props.add(st["prop"])
            if kind in ("prop_move", "hide") and st[kind] not in props:
                raise StoryError(f"{w}: unknown prop id {st[kind]!r}")
            if kind == "ask":
                for key in ("answer", "card", "reveal"):
                    if not st.get(key):
                        raise StoryError(f"{w}: an ask step needs '{key}'")
                for key in ("card", "reveal"):
                    if len(st[key]) > 22:
                        raise StoryError(f"{w}: '{key}' is written big on screen: at most 22 characters")
                for key in ("by", "answer_by"):
                    if st.get(key) and st[key] not in on_stage:
                        raise StoryError(f"{w}: {st[key]!r} is not on stage in this shot")
                if not 1.5 <= st.get("wait", ASK_WAIT) <= 4:
                    raise StoryError(f"{w}: wait is 1.5-4 seconds")
            if kind not in ("say", "line", "enter", "move", "leave", "arrive", "act", "prop", "prop_move", "hide", "sfx", "pause", "ask"):
                raise StoryError(f"{w}: unknown step type")


# What a question can be about: the child must see it. 2026-12-22: "How many boots?" was asked over two water drops.
DRAWN = {**{i: i for i in PROP_ICONS}, "starfish": "star", "cone": "icecream", "present": "gift",
         "box": "gift", "raindrop": "drop", "grape": "grapes"}
SCENERY = CHARACTERS | {"sky", "sea", "water", "sand", "grass", "snow", "cloud", "ice", "sunset", "bird", "slide", "swing", "animal",
                        "friend", "toy", "fruit", "face"}
# counted or named without a drawing: things people do, and ideas
IDEAS = {"side", "corner", "day", "color", "colour", "kind", "hop", "jump", "breath", "clap", "step", "sound", "time", "feeling", "leg",
         "ear", "eye", "wing", "number", "shape", "season", "letter", "finger", "hug", "opposite"}
NOT_DRAWN = {"boot", "mitten", "glove", "sock", "shoe", "hat", "scarf", "shell", "puddle", "firefly", "tower",
             "bucket", "blanket", "lantern", "boat", "drum", "bell", "cup", "book", "snowflake"}
NUMBERS = {n: i for i, n in enumerate("one two three four five six seven eight nine ten".split(), 1)}


def _single(word):
    """apples -> apple, cherries -> cherr(y), leaves -> leaf (roughly: enough to look a thing up)."""
    if word in DRAWN or word in SCENERY or word in IDEAS:
        return word
    if word.endswith("ies"):
        return word[:-3] + "y"
    return "leaf" if word == "leaves" else word[:-1] if word.endswith("s") else word


def check_question(where, st, icons):
    """An ask step is only about things that are drawn; icons = the props on screen when it is asked."""
    text = st["ask"].lower().replace("\u2019", "'").replace("ice cream", "icecream")
    words = [_single(w) for w in re.findall(r"[a-z']+", text) if not w.endswith("'s")]
    reveal = re.findall(r"[a-z]+|\d+", st["reveal"].lower())
    if any(_single(w) in icons for w in reveal):
        return  # "What shape is the card?" HEART, and a heart is on screen
    bad = next((w for w in words if w in NOT_DRAWN), None)
    if bad:
        raise StoryError(f"{where}: the child cannot see '{bad}', there is no drawing of it; ask about a prop, a character or "
                         "something in the background that is on screen")
    m = re.search(r"how many (.+?)(?: (?:is|are|do|does|did|can|has|have|had|will|make|makes|got|in|on|for|now|were|was)\b|[?.!,]|$)", text)
    c = re.search(r"what (?:colou?r|shape) (?:is|are|was|were) (.+?)[?.!,]", text)
    if not m and not c:
        return
    names = [_single(w) for w in re.findall(r"[a-z']+", (m or c).group(1)) if not w.endswith("'s")]
    thing = next((w for w in reversed(names) if w in DRAWN or w in SCENERY or w in IDEAS), None)
    if m and names and names[-1] not in DRAWN and names[-1] not in SCENERY and names[-1] not in IDEAS:
        thing = None
    if names and thing is None and names != ["it"]:
        raise StoryError(f"{where}: is there a drawing of '{' '.join(names)}'? Ask about a prop, a character or something in the "
                         "background that is on screen, and call it by its own name")
    if m and thing in DRAWN:
        n = next((NUMBERS.get(w) or (int(w) if w.isdigit() else None) for w in reveal if w in NUMBERS or w.isdigit()), None)
        seen = icons.count(DRAWN[thing])
        if n and seen != n:
            raise StoryError(f"{where}: the answer is {n}, but {seen} '{DRAWN[thing]}' props are on screen when it is asked")


def check_questions(spec):
    for i, shot in enumerate(spec["shots"], 1):
        props = {p["id"]: p["icon"] for p in shot.get("props", [])}
        for j, st in enumerate(shot["steps"], 1):
            kind = next(iter(st))
            if kind == "prop":
                props[st["prop"]] = st["icon"]
            elif kind == "hide":
                props.pop(st["hide"], None)
            elif kind == "ask":
                check_question(f"shot {i} step {j} (ask)", st, list(props.values()))


ASK_WAIT = 2.6  # seconds the child gets to answer an "ask" step (a 3-2-1 count on screen)
MIN_ASKS = 2


def check_hook(spec):
    """Since 2026-12-21: most viewers (93% from suggested videos) left in the first 15 seconds of a story that opened
    on a title card and "Once upon a time". New stories open with a hook and ask the child at least two questions."""
    hook = spec.get("hook", "")
    if not hook or len(hook.split()) > 20 or hook.rstrip()[-1:] not in "?!":
        raise StoryError("'hook' is the first thing the narrator says: one or two short sentences (at most 20 words) "
                         "that set up the story's goal and end with ? or !")
    first = spec["shots"][0]["steps"][0]
    if (first.get("say") or "").lower().startswith("once upon a time"):
        raise StoryError("shot 1 must not open with 'Once upon a time': start with a character doing or saying something")
    asks = sum(1 for sh in spec["shots"] for st in sh["steps"] if next(iter(st)) == "ask")
    if asks < MIN_ASKS:
        raise StoryError(f"ask the child at least {MIN_ASKS} questions with 'ask' steps (found {asks})")



TOO_SIMILAR = 0.25  # share of three-word runs shared with an earlier story (today's stories share at most 0.05)


def story_text(spec):
    parts = [spec["title"], spec["summary"]]
    for shot in spec["shots"]:
        for st in shot["steps"]:
            parts.append(st.get("say") or st.get("text") or st.get("ask") or "")
            if st.get("answer"):
                parts.append(st["answer"])
    return " ".join(parts)


def check_against(path, spec):
    """No title twice and no story too close to an earlier one (waiting or published). Raises StoryError."""
    path = os.path.abspath(path)
    text = story_text(spec)
    for p in glob.glob(os.path.join(ROOT, "stories", "new", "*.json")) + glob.glob(os.path.join(ROOT, "stories", "used", "*", "*.json")):
        if os.path.abspath(p) == path:
            continue
        try:
            other = json.load(open(p))
        except json.JSONDecodeError:
            continue
        if other.get("title", "").strip().lower() == spec["title"].strip().lower():
            raise StoryError(f"the title {spec['title']!r} was already used ({os.path.basename(p)})")
        score = overlap(text, story_text(other))
        if score >= TOO_SIMILAR:
            raise StoryError(f"too similar to {os.path.basename(p)} ({score:.0%} of phrases repeat); write a new plot")


def waiting():
    return sorted(glob.glob(os.path.join(ROOT, "stories", "new", "*.json")))


def used():
    """Published stories, oldest first (by the date they were used on)."""
    return sorted(glob.glob(os.path.join(ROOT, "stories", "used", "*", "*.json")))


def kind_for(date):
    return ROTATION[(dt.date.fromisoformat(date) - FIRST_DAY).days % len(ROTATION)]


def check_variety(path, spec):
    """For the writer: a story has a kind and a theme, the theme is not over-used lately, a bedtime story is calm, the
    story moves between places, and it does not open where the last story opened. Raises StoryError."""
    if spec.get("kind") not in KINDS:
        raise StoryError(f"'kind' must be one of {sorted(KINDS)} (the day's kind, see --plan)")
    if spec.get("theme") not in THEMES:
        raise StoryError(f"'theme' (what the story is about) must be one of {sorted(THEMES)}")
    if (spec["kind"] == "bedtime") != bool(spec.get("calm")):
        raise StoryError("a bedtime story sets \"calm\": true, and only a bedtime story does")
    recent = [p for p in waiting() + used()[-RECENT_USED:] if os.path.abspath(p) != os.path.abspath(path)]
    same = [os.path.basename(p) for p in recent if json.load(open(p)).get("theme") == spec["theme"]]
    if len(same) >= THEME_LIMIT:
        raise StoryError(f"theme '{spec['theme']}' is already in {', '.join(same)}; pick another theme")
    bgs = [shot["bg"] for shot in spec["shots"]]
    if len(spec["shots"]) >= 3 and len(set(bgs)) < 2:
        raise StoryError("the whole story stays in one place; move part of it somewhere else")
    top = max(set(bgs), key=bgs.count)
    if len(bgs) >= 4 and bgs.count(top) > len(bgs) * 0.6:
        raise StoryError(f"'{top}' is used for {bgs.count(top)} of {len(bgs)} shots; spread the story over more places")
    path = os.path.abspath(path)
    others = sorted(p for p in glob.glob(os.path.join(ROOT, "stories", "new", "*.json")) + glob.glob(os.path.join(ROOT, "stories", "used", "*", "*.json"))
                    if os.path.abspath(p) != path and os.path.basename(p) < os.path.basename(path))
    if others:
        last = json.load(open(max(others, key=os.path.basename)))
        if last["shots"][0]["bg"] == bgs[0]:
            raise StoryError(f"the previous story also opened in '{bgs[0]}'; open somewhere else")


STORY_SECONDS = (240, 330)  # a daily video is about 5 minutes (the owner, 2026-11-19); with the opening and the goodbye
CALIBRATION = 0.78  # the old estimate ran about 25% long: 212 s estimated were 160 s in the real video (2026-11-19)


def estimate_seconds(spec):
    """Rough length in the real video: speech at ~2.4 words/s plus pauses, walks and shot transitions, calibrated on
    the published stories."""
    return raw_seconds(spec) * CALIBRATION


def raw_seconds(spec):
    t = 0.0
    if spec.get("hook"):
        t += len(spec["hook"].split()) / 2.4 + 0.7
    for shot in spec["shots"]:
        t += 1.1
        for st in shot["steps"]:
            kind = next(iter(st))
            if kind in ("say", "line"):
                words = len((st.get("say") or st.get("text") or "").split())
                t += words / 2.4 + st.get("gap", 0.4) + 0.3
            elif kind == "ask":
                words = len(st["ask"].split()) + len(st["answer"].split())
                t += words / 2.4 + st.get("wait", ASK_WAIT) + 1.6
            elif kind == "pause":
                t += st["pause"]
            elif kind in ("enter", "move", "leave") and st.get("wait"):
                t += 1.8
            elif kind == "arrive":
                t += 0.8
    return t


def plan(start, days):
    """[(date, kind, story path or None)]: each coming day gets the oldest waiting story of its kind."""
    pool = {}
    for p in waiting():
        try:
            pool.setdefault(json.load(open(p)).get("kind"), []).append(p)
        except json.JSONDecodeError:
            continue
    out = []
    for i in range(days):
        date = (dt.date.fromisoformat(start) + dt.timedelta(days=i)).isoformat()
        kind = kind_for(date)
        done = glob.glob(os.path.join(ROOT, "stories", "used", date, "*.json"))
        if done:
            out.append((date, kind, sorted(done)[0]))
        else:
            out.append((date, kind, pool[kind].pop(0) if pool.get(kind) else None))
    return out


def main():
    if sys.argv[1:2] == ["--plan"]:
        days = int(sys.argv[2]) if len(sys.argv) > 2 else 5
        today = dt.datetime.now(dt.timezone(dt.timedelta(hours=3))).date().isoformat()  # Istanbul
        for date, kind, path in plan(max(today, FIRST_DAY.isoformat()), days):
            print(f"{date} {kind:9} {os.path.relpath(path, ROOT) if path else 'MISSING: write one'}")
        themes = {}
        for p in waiting() + used()[-RECENT_USED:]:
            t = json.load(open(p)).get("theme")
            themes[t] = themes.get(t, 0) + 1
        print("recent themes (at most %d each): %s" % (THEME_LIMIT, ", ".join(f"{t} {n}" for t, n in sorted(themes.items(), key=str))))
        return
    with open(sys.argv[1]) as fh:
        spec = json.load(fh)
    try:
        check_story(spec)
        check_against(sys.argv[1], spec)
        if os.sep + "new" + os.sep in os.path.abspath(sys.argv[1]):  # stories still waiting; published ones stand
            check_variety(sys.argv[1], spec)
            check_hook(spec)
            check_questions(spec)
    except StoryError as e:
        raise SystemExit(f"story error: {e}")
    t = estimate_seconds(spec)
    if os.sep + "new" + os.sep in os.path.abspath(sys.argv[1]) and not STORY_SECONDS[0] <= t <= STORY_SECONDS[1]:
        raise SystemExit(f"story error: about {t:.0f} s; a daily video is about 5 minutes, so write "
                         f"{STORY_SECONDS[0]}-{STORY_SECONDS[1]} s (about 10-14 shots, see Writing rules)")
    print(f"ok: {spec['title']!r}, about {t:.0f} s, {len(spec['shots'])} shots")


if __name__ == "__main__":
    main()
