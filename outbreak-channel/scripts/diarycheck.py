"""Checks an Outbreak Diary episode script (story/new/*.json) without rendering anything. Standard library only.

  python3 scripts/diarycheck.py story/new/ep-0004.json
  python3 scripts/diarycheck.py --seasons     every slot: which story runs, how far it is, and what to write next

Prints "ok" with a rough length estimate, or the first problem found. scripts/diary.py uses the same checks.
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(os.path.dirname(ROOT), "shared"))
from novelty import overlap  # noqa: E402

BOOL = "bool"
SCENES = {  # scene: {param: allowed values, a (min, max) range, BOOL, or "lines"/"items"}
    "building": {"zombies": (0, 12), "lit": BOOL, "fire": BOOL},
    "window": {"zombies": (0, 20), "fire": BOOL, "survivor": BOOL},
    "street": {"zombies": (0, 12), "fire": BOOL},
    "rooftop": {"heli": BOOL, "fire": BOOL, "flare": BOOL},
    "room": {"light": {"lamp", "off", "candle"}, "dog": {"none", "lie", "sleep", "sit", "alert"}, "guest": {"okafor", "leo"}, "boarded": BOOL},
    "door": {"shadow": BOOL, "banging": BOOL},
    "peephole": {"who": {"okafor", "leo", "zombie", "empty"}},
    "hallway": {"light": {"on", "flicker", "off"}, "zombie": BOOL},
    "stairwell": {"zombies": BOOL},
    "kitchen": {"power": BOOL, "cans": (0, 8)},
    "phone": {"screen": {"alert", "message", "nosignal", "battery"}, "lines": "lines", "battery": (0, 100)},
    "radio": {"mode": {"static", "voice"}},
    "supplies": {"items": "items"},
    "tower": {"zombies": (0, 12), "fire": BOOL, "heli": BOOL},
    "office": {"light": {"on", "flicker", "off"}, "zombie": BOOL, "guest": {"dev"}, "fire": BOOL},
    "elevator": {"doors": {"closed", "open", "gap"}, "floor": (0, 52), "power": BOOL},
    "forest": {"zombies": (0, 12), "cabin": BOOL, "fire": BOOL},
    "cabin": {"light": {"fire", "lantern", "off"}, "guest": {"ava"}, "zombie": BOOL},
    "truck": {"zombies": (0, 8), "lights": BOOL, "wipers": BOOL},
    "lake": {"zombies": (0, 8), "canoe": BOOL},
    "gas_station": {"zombies": (0, 10), "light": {"on", "flicker", "off"}, "car": BOOL},
    "supermarket": {"zombies": (0, 5), "light": {"on", "flicker", "off"}, "empty": BOOL},
    "hospital": {"zombies": (0, 5), "light": {"on", "flicker", "off"}},
    "school": {"zombies": (0, 5), "light": {"on", "flicker", "off"}},
    "subway": {"zombies": (0, 5), "light": {"on", "flicker", "off"}, "moving": BOOL},
    "skybridge": {"zombies": (0, 5), "light": {"on", "flicker", "off"}, "cracks": BOOL},
    "lobby": {"zombies": (0, 4), "light": {"on", "flicker", "off"}, "broken": BOOL},
}
# A place made for one story (src/rich/set.tsx) and one thing in close-up (src/rich/things.tsx). The story defines its
# places and its people at the top of the script ("places", "cast"); beats use them with scene "set". Keep in step with
# PROPS and the layouts in set.tsx, and with Look and the poses in cast.tsx.
COLORS = {"red", "blue", "green", "yellow", "orange", "purple", "pink", "brown", "grey", "black", "white", "teal", "cream"}
PROPS = {"bookcase", "desk", "counter", "table", "chair", "couch", "bed", "bunk", "shelves", "crates", "barrels", "cabinet",
         "lockers", "door", "chained_door", "shutter", "window", "boarded_window", "board", "clock", "monitors", "generator",
         "machine", "pipes", "sink", "stove", "fireplace", "piano", "bench", "seats", "ladder", "hatch", "stairs", "pillar",
         "statue", "plant", "trolley", "curtain", "fence", "sandbags", "tent", "car", "van", "boat", "tree", "streetlamp",
         "signpost", "graves"}
PLACE = {  # field: allowed values, by layout
    "room": {"wall": {"plain", "brick", "wood", "tile", "stone", "metal", "paper"},
             "floor": {"wood", "tile", "carpet", "concrete", "metal", "stone"}},
    "aisle": {"sides": {"books", "goods", "doors", "lockers", "pipes", "crates", "windows", "curtains", "cells", "plain"},
              "floor": {"wood", "tile", "carpet", "concrete", "metal", "stone"}, "end": {"wall", "door", "exit", "window", "dark"}},
    "outside": {"view": {"city", "trees", "hills", "sea", "building"},
                "floor": {"road", "grass", "sand", "snow", "dock", "concrete", "stone"}},
}
LOOK = {"skin": {"light", "tan", "brown", "dark"}, "hair": {"black", "brown", "blonde", "red", "grey", "white"},
        "style": {"short", "long", "bun", "ponytail", "curly", "bald", "cap", "beanie", "hood", "scarf"},
        "outfit": {"shirt", "cardigan", "uniform", "hoodie", "coat", "vest", "apron", "overalls", "scrubs", "dress"},
        "color": COLORS, "age": {"child", "adult", "old"}, "glasses": BOOL, "beard": BOOL}
POSES = {"stand", "hide", "sit", "run", "back", "whisper", "cover", "point", "reach"}
MOODS = {"scared", "calm", "sad", "happy", "angry"}
ITEMS = {"can", "water", "dogfood", "flashlight", "candle", "radio", "battery", "medkit", "map", "rope", "bat", "backpack",
         "keys", "walkie"}
THINGS = ITEMS | {"book", "key", "note", "padlock", "photo", "tape", "bell", "badge", "clock", "phone", "lantern", "crowbar",
                  "matches", "cup", "bag", "box", "toy", "mask"}
SCENES["set"] = {"place": "place", "who": "who", "zombies": (0, 6), "light": {"on", "flicker", "off", "candle"}}
SCENES["item"] = {"item": THINGS, "lines": "lines", "on": {"wood", "metal", "stone", "cloth"}}
SFX = {"heartbeat", "knock", "bang", "creak", "static", "siren", "groan", "glass", "steps", "sting", "thud", "scratch",
       "buzz", "click", "drip", "thunder", "whoosh"}
BEAT_KEYS = {"scene", "text", "hl", "sfx", "cam", "tone", "rain", "fog", "flashlight", "alarm", "hold", "speaker", "unseen"}
CAMS = {"push", "pull", "left", "right", "still"}
TONES = {"night", "dawn", "dusk"}
AMBIENCE = {"rain", "wind", "night", "none"}
NARRATORS = {"nicole", "isabella", "heart", "grace", "ruth", "tess"}  # women's voices in voices/
# What a part is mostly about. A part never has the same event as its story's previous part, and no event fills more
# than 3 of the parts waiting plus the last 6 published (all stories), so the channel does not tell the same day twice.
EVENTS = {
    "supplies", "shelter", "escape", "rescue", "stranger", "sickness", "weather", "signal", "loss", "discovery",
    "trap", "horde", "journey", "repair", "plan", "quiet", "split", "reunion",
}
EVENT_LIMIT = 3
RECENT_USED = 6
# A special (a one-part story) is told in one of these ways; each has its own look (scripts/diary.py SPECIAL_FRAME).
# "broadcast" was dropped on 2026-11-26: its radio voice and "This is the Port Ellis broadcast" openers got the fewest
# views (16 and 27), while "story" and "found" got 90-125. "journal" stays, but rarely (see check_variety).
SPECIAL_KINDS = {"story", "found", "journal"}
SPECIAL_NARRATORS = NARRATORS  # since 2026-11-19 every video is a one-part story: all six women narrate them
MAX_BEAT_WORDS = 24
WORDS = (85, 130)
BEATS = (8, 16)


class DiaryError(ValueError):
    pass


def words(text):
    return re.findall(r"[A-Za-z0-9']+", text)


def sfx_name(entry):
    """'bang' or 'bang@0.8' (seconds after the beat starts)."""
    name, _, at = str(entry).partition("@")
    if name not in SFX:
        raise DiaryError(f"unknown sound {name!r}, use {sorted(SFX)}")
    if at:
        try:
            float(at)
        except ValueError:
            raise DiaryError(f"bad time in {entry!r}, write it like 'bang@0.8'")
    return name


def parse_who(entry):
    """"wren", "wren:hide", "me:stand:calm:lantern" -> (id, pose, mood, item)."""
    parts = (str(entry).split(":") + ["", "", ""])[:4]
    return parts[0], parts[1] or "stand", parts[2] or "scared", parts[3] or None


def key_of(beat):
    """What counts as one place: every story set and every thing in close-up is its own scene."""
    return f"{beat['scene']}:{beat.get('place') or beat.get('item')}" if beat["scene"] in ("set", "item") else beat["scene"]


def check_places(spec):
    """The shape of 'places' and 'cast': only what the renderer can draw."""
    places, cast = spec.get("places", {}), spec.get("cast", {})
    if not isinstance(places, dict) or not isinstance(cast, dict):
        raise DiaryError("'places' and 'cast' are objects: {\"<name>\": {...}}")
    for name, pl in places.items():
        where = f"place '{name}'"
        rules = PLACE.get(pl.get("layout"))
        if not rules:
            raise DiaryError(f"{where}: 'layout' must be one of {sorted(PLACE)}")
        for k, v in pl.items():
            if k == "layout":
                continue
            if k in ("props", "front"):
                most = {"room": {"props": 4, "front": 2}, "aisle": {"props": 1, "front": 1}, "outside": {"props": 3, "front": 2}}[pl["layout"]][k]
                if not isinstance(v, list) or len(v) > most or any(x not in PROPS for x in v):
                    raise DiaryError(f"{where}: '{k}' is a list of at most {most} of {sorted(PROPS)}")
            elif k == "sign":
                if not isinstance(v, str) or not 1 <= len(v) <= 16:
                    raise DiaryError(f"{where}: 'sign' is a text of at most 16 characters")
            elif k == "color":
                if v not in COLORS:
                    raise DiaryError(f"{where}: 'color' must be one of {sorted(COLORS)}")
            elif k not in rules:
                raise DiaryError(f"{where}: a {pl['layout']} has no '{k}', it takes {sorted(rules) + ['color', 'front', 'props', 'sign']}")
            elif v not in rules[k]:
                raise DiaryError(f"{where}: '{k}' must be one of {sorted(rules[k])}")
    for who, look in cast.items():
        for k, v in look.items():
            if k in ("name", "voice"):
                if not isinstance(v, str):
                    raise DiaryError(f"cast '{who}': '{k}' is a word")
            elif k not in LOOK:
                raise DiaryError(f"cast '{who}': no '{k}', use {sorted(LOOK) + ['name', 'voice']}")
            elif (LOOK[k] == BOOL and not isinstance(v, bool)) or (LOOK[k] != BOOL and v not in LOOK[k]):
                raise DiaryError(f"cast '{who}': '{k}' must be {'true or false' if LOOK[k] == BOOL else 'one of ' + str(sorted(LOOK[k]))}")


def check_episode(spec, cast=None):
    """Raises DiaryError with a readable message when an episode uses something the renderer does not have.
    cast: the characters of this story who can speak a line ("speaker"), from story/series.json."""
    for key in ("episode", "title", "summary", "beats"):
        if key not in spec:
            raise DiaryError(f"missing '{key}'")
    if not isinstance(spec["episode"], int):
        raise DiaryError("'episode' is a whole number")
    if spec.get("day", spec["episode"]) != spec["episode"]:
        raise DiaryError("part N is always Day N: leave 'day' out")
    if spec.get("narrator", "heart") not in NARRATORS:
        raise DiaryError(f"narrator must be one of {sorted(NARRATORS)} (the narrator is always a woman)")
    if len(spec["title"]) > 28:
        raise DiaryError(f"title is {len(spec['title'])} characters, keep it to 28")
    if spec.get("ambience", "night") not in AMBIENCE:
        raise DiaryError(f"ambience must be one of {sorted(AMBIENCE)}")
    check_places(spec)
    beats = spec["beats"]
    if not BEATS[0] <= len(beats) <= BEATS[1]:
        raise DiaryError(f"use {BEATS[0]}-{BEATS[1]} beats, this episode has {len(beats)}")
    total = 0
    for i, b in enumerate(beats, 1):
        where = f"beat {i}"
        scene = b.get("scene")
        if scene not in SCENES:
            raise DiaryError(f"{where}: scene must be one of {sorted(SCENES)}")
        if not b.get("text"):
            raise DiaryError(f"{where}: needs 'text'")
        n = len(words(b["text"]))
        if n > MAX_BEAT_WORDS:
            raise DiaryError(f"{where}: {n} words, keep a beat to {MAX_BEAT_WORDS}")
        total += n
        allowed = SCENES[scene]
        for key, value in b.items():
            if key in BEAT_KEYS:
                continue
            if key not in allowed:
                raise DiaryError(f"{where}: {scene} has no '{key}', it takes {sorted(allowed) or 'nothing'}")
            rule = allowed[key]
            if rule == BOOL and not isinstance(value, bool):
                raise DiaryError(f"{where}: '{key}' is true or false")
            if isinstance(rule, tuple) and not (isinstance(value, int) and rule[0] <= value <= rule[1]):
                raise DiaryError(f"{where}: '{key}' is a whole number {rule[0]}-{rule[1]}")
            if isinstance(rule, set) and value not in rule:
                raise DiaryError(f"{where}: '{key}' must be one of {sorted(rule)}")
            if rule == "lines" and (not isinstance(value, list) or len(value) > 4 or any(len(str(l)) > 60 for l in value)):
                raise DiaryError(f"{where}: 'lines' is a list of up to 4 lines of 60 characters")
            if rule == "place" and value not in spec.get("places", {}):
                raise DiaryError(f"{where}: place {value!r} is not in 'places'")
            if rule == "who":
                if not isinstance(value, list) or not 1 <= len(value) <= 3:
                    raise DiaryError(f"{where}: 'who' is a list of 1-3 people")
                for w in value:
                    person, pose, mood, item = parse_who(w)
                    if person not in spec.get("cast", {}):
                        raise DiaryError(f"{where}: {person!r} is not in 'cast'")
                    if pose not in POSES or mood not in MOODS or (item and item not in THINGS):
                        raise DiaryError(f"{where}: {w!r}: write person:pose:mood:item, pose {sorted(POSES)}, mood "
                                         f"{sorted(MOODS)}, item {sorted(THINGS)}")
            if rule == "items":
                if not isinstance(value, list) or not 1 <= len(value) <= 9:
                    raise DiaryError(f"{where}: 'items' is a list of 1-9 items")
                for it in value:
                    name, _, count = str(it).partition(":")
                    if name not in ITEMS or (count and not count.isdigit()):
                        raise DiaryError(f"{where}: item {it!r}: use {sorted(ITEMS)}, optionally with a count like 'can:3'")
        if scene == "set" and "place" not in b or scene == "item" and "item" not in b:
            raise DiaryError(f"{where}: {scene} needs '{'place' if scene == 'set' else 'item'}'")
        if not isinstance(b.get("unseen", []), list):
            raise DiaryError(f"{where}: 'unseen' is a list of words")
        for s in b.get("sfx", []):
            sfx_name(s)
        if "speaker" in b and cast is not None and b["speaker"] not in cast:
            raise DiaryError(f"{where}: speaker must be one of this story's cast {cast}")
        if b.get("cam", "push") not in CAMS:
            raise DiaryError(f"{where}: cam must be one of {sorted(CAMS)}")
        if b.get("tone", "night") not in TONES:
            raise DiaryError(f"{where}: tone must be one of {sorted(TONES)}")
        text_words = {w.lower() for w in words(b["text"])}
        for h in b.get("hl", []):
            if any(w.lower() not in text_words for w in words(h)):
                raise DiaryError(f"{where}: highlight {h!r} is not in the text")
    if not WORDS[0] <= total <= WORDS[1]:
        raise DiaryError(f"{total} words in all, aim for {WORDS[0]}-{WORDS[1]} (about 45-65 seconds)")
    check_vote_fields(spec)
    return total


VOTE_AHEAD = 3  # a vote on Day N decides Day N+3: Days N+1 and N+2 are already written when the votes come in


def check_vote_fields(spec):
    """The shape of 'vote' (this part asks the viewers) and 'voted' (this part follows their answer)."""
    vote = spec.get("vote")
    if vote is not None:
        shape = 'write it as "vote": {"question": "Which way do we go?", "options": ["BRIDGE", "STAIRS"], "decides": N+3}'
        if not isinstance(vote, dict) or set(vote) != {"question", "options", "decides"}:
            raise DiaryError(f"'vote': {shape}")
        q = vote["question"]
        if not (isinstance(q, str) and 8 <= len(q) <= 48 and q.endswith("?")):
            raise DiaryError("vote 'question': one short question of 8-48 characters, ending with '?'")
        opts = vote["options"]
        if not (isinstance(opts, list) and len(opts) == 2 and opts[0] != opts[1]
                and all(isinstance(o, str) and re.fullmatch(r"[A-Z]{3,10}", o) for o in opts)):
            raise DiaryError('vote \'options\': two different words in capitals, 3-10 letters each, like ["BRIDGE", "STAIRS"]')
        if spec["episode"] == 1:
            raise DiaryError("no vote on Day 1: new viewers need the story first")
        if vote["decides"] != spec["episode"] + VOTE_AHEAD:
            raise DiaryError(f"vote 'decides' must be {spec['episode'] + VOTE_AHEAD}: the next two days are already written "
                             "when the votes are counted, so the answer comes on Day N+3")
        last = {w.upper() for w in words(spec["beats"][-1]["text"])}
        if any(o not in last for o in opts):
            raise DiaryError(f"the last beat must ask the question out loud and name both options ({opts[0]} and {opts[1]})")
    voted = spec.get("voted")
    if voted is not None:
        counts = voted.get("votes", {}) if isinstance(voted, dict) else None
        if not (isinstance(voted, dict) and set(voted) <= {"from", "pick", "votes"} and isinstance(voted.get("from"), int)
                and isinstance(voted.get("pick"), str) and isinstance(counts, dict)
                and all(isinstance(v, int) and v >= 0 for v in counts.values())):
            raise DiaryError('\'voted\': write it as {"from": N, "pick": "BRIDGE", "votes": {"BRIDGE": 7, "STAIRS": 3}}')
        if voted["from"] != spec["episode"] - VOTE_AHEAD:
            raise DiaryError(f"'voted' answers the vote of Day {spec['episode'] - VOTE_AHEAD}, so 'from' is that day")


# The first ten seconds (since 2026-12-24). The viewing curves of 12-11 to 12-17 showed that a third to a half of the
# viewers who had not swiped away left between seconds 4 and 9, while the narrator was still explaining who she is and what the rule is,
# over one picture. So a part opens on the danger itself, in short lines, and each line is a new picture.
OPEN_BEATS = 4
OPEN_WORDS = 8  # about three seconds
INTRO = re.compile(r"\s*(i'm|i am|my name|recording|this is)\b", re.I)


def shows_danger(beat):
    """Is something dangerous in the picture itself, whatever the text says?"""
    return bool(beat.get("zombies") or beat.get("zombie") or beat.get("banging") or beat.get("shadow")
                or beat.get("cracks") or beat.get("doors") == "gap" or beat.get("who") == "zombie")


def check_opening(spec):
    """For the writers: the first OPEN_BEATS beats are short, the first one shows the danger, and nobody explains
    anything before it. Raises DiaryError."""
    beats = spec["beats"][:OPEN_BEATS]
    first = beats[0]["text"]
    if not shows_danger(beats[0]):
        raise DiaryError("beat 1 must show the danger in the picture from the first frame: a scene with zombies, 'zombie', "
                         "doors 'gap', 'banging', 'shadow' or 'cracks'")
    if INTRO.match(first) or re.search(r"\brules?\b", first, re.I):
        raise DiaryError("beat 1 explains; open on what is happening right now, and say who you are and what the rule is "
                         "in beat 5 or 6 (The first ten seconds in AGENT.md)")
    for i, b in enumerate(beats, 1):
        n = len(words(b["text"]))
        if n > OPEN_WORDS:
            raise DiaryError(f"beat {i}: {n} words; the first {OPEN_BEATS} beats have at most {OPEN_WORDS} words each, so the "
                             "picture changes about every three seconds")
        if float(b.get("hold", 0)) > 0.5:
            raise DiaryError(f"beat {i}: no long 'hold' in the first {OPEN_BEATS} beats")
    if len({key_of(b) for b in beats}) < 3:
        raise DiaryError(f"the first {OPEN_BEATS} beats need at least 3 different scenes")


# The picture shows the sentence (since 2027-01-02, the owner: "kareleri hikayeye göre oluştursak"). Before, a library story was told
# over school lockers and an apartment lobby, and the people in it were never seen.
PICTURES_SINCE = 50  # the first specials episode these rules apply to
# word in the text -> what may show it: a scene, "prop:<piece>", "sides:<kind>", "thing:<item>" (close-up, supplies or in a hand)
NOUNS = [
    (r"books?|bookshel\w+|bookcases?|library", ["prop:bookcase", "prop:trolley", "sides:books", "thing:book", "sign:LIBRARY"]),
    (r"keys?", ["thing:key", "thing:keys"]), (r"padlock|chains?|chained", ["thing:padlock", "prop:chained_door", "door"]),
    (r"lift|elevator", ["elevator"]), (r"stairs|stairwell|staircase|stairway", ["stairwell", "prop:stairs"]),
    (r"roof|rooftop", ["rooftop"]), (r"windows?", ["window", "room", "lobby", "building", "cabin", "office", "subway", "prop:window", "prop:boarded_window", "sides:windows", "view:building"]),
    (r"phones?", ["phone", "thing:phone"]), (r"radio", ["radio", "thing:radio", "thing:walkie"]), (r"walkie\S*", ["thing:walkie"]),
    (r"truck|snowplow|plow", ["truck", "prop:van"]), (r"van|ambulance", ["prop:van"]), (r"cars?", ["prop:car", "window", "street", "gas_station"]),
    (r"boats?|ferry|ship", ["prop:boat", "lake"]), (r"lake", ["lake", "view:sea"]), (r"sea|harbou?r|ocean", ["view:sea", "lake", "street"]),
    (r"forest|woods|trees?", ["forest", "view:trees", "prop:tree"]), (r"doors?", ["door", "lobby", "hallway", "elevator", "peephole", "hospital", "school", "prop:door", "prop:chained_door", "prop:shutter", "sides:doors", "end:door", "end:exit"]),
    (r"desk|counter", ["prop:desk", "prop:counter", "office"]), (r"beds?|bunks?", ["prop:bed", "prop:bunk", "sides:curtains", "hospital"]),
    (r"generator", ["prop:generator"]), (r"note|letter", ["thing:note"]), (r"tapes?|cassette", ["thing:tape"]), (r"photo\w*", ["thing:photo"]),
    (r"lantern", ["thing:lantern", "cabin"]), (r"flashlight|torch", ["thing:flashlight"]), (r"maps?", ["thing:map"]),
    (r"fence", ["prop:fence"]), (r"tent", ["prop:tent"]), (r"ladder", ["prop:ladder"]), (r"chute|hatch", ["prop:hatch"]),
    (r"piano", ["prop:piano"]), (r"clock", ["prop:clock", "thing:clock"]), (r"graves?|graveyard|cemetery", ["prop:graves"]),
    (r"lockers?", ["prop:lockers", "sides:lockers", "school"]), (r"candles?", ["thing:candle", "light:candle"]),
]
NOT_THERE = 3  # at most this many words a part may list in "unseen"
LISTENING = {"phone", "radio"}  # a voice without a face


def shown_in(spec, beat):
    """Everything that can be seen in a beat, in the words of NOUNS."""
    out = {beat["scene"], f"light:{beat.get('light')}"}
    if beat["scene"] == "set":
        pl = spec["places"][beat["place"]]
        out |= {f"place:{w}" for w in beat["place"].lower().split("_")}  # a place called "roof" is a roof
        out |= {f"prop:{x}" for x in pl.get("props", []) + pl.get("front", [])}
        out |= {f"{k}:{pl[k]}" for k in ("sides", "end", "view") if k in pl}
        out |= {f"sign:{w}" for w in pl.get("sign", "").upper().split()}
        out |= {f"thing:{parse_who(w)[3]}" for w in beat.get("who", [])}
    out |= {f"thing:{str(i).partition(':')[0]}" for i in beat.get("items", [])} | {f"thing:{beat.get('item')}"}
    return out


def check_pictures(path, spec):
    """For the writers: the picture shows what the sentence says, in places and with people made for this story."""
    beats, cast, places = spec["beats"], spec.get("cast", {}), spec.get("places", {})
    if "me" not in cast:
        raise DiaryError("describe the narrator in 'cast' as \"me\", so viewers see who is talking (Places and people in AGENT.md)")
    used = {b["place"] for b in beats if b["scene"] == "set"}
    if len(used) < 2:
        raise DiaryError("use at least 2 places made for this story ('places', scene \"set\")")
    own = sum(b["scene"] in ("set", "item") for b in beats)
    if own * 2 < len(beats):
        raise DiaryError(f"only {own} of {len(beats)} beats are in this story's own places; at least half must be")
    here = [{parse_who(w)[0] for w in b.get("who", [])} for b in beats]
    if sum("me" in h for h in here) < 3:
        raise DiaryError("show the narrator ('me') in at least 3 beats")
    if not any("me" in h for h in here[4:6]):
        raise DiaryError("show the narrator ('me') in beat 5 or 6, where she says who she is")
    skipped = sum(len(b.get("unseen", [])) for b in beats)
    if skipped > NOT_THERE:
        raise DiaryError(f"{skipped} words are 'unseen'; at most {NOT_THERE} in a part, for things that are mentioned but not there")
    sights = [shown_in(spec, b) for b in beats]
    for i, b in enumerate(beats):
        near = range(max(0, i - 1), min(len(beats), i + 2))  # the sentence before or after may show it
        skip = {w.lower() for w in b.get("unseen", [])}
        for pattern, ways in NOUNS:
            m = re.search(rf"\b({pattern})\b", b["text"], re.I)
            if m and m.group(1).lower() not in skip and not any(w in sights[j] for j in near for w in ways + [f"place:{m.group(1).lower()}"]):
                raise DiaryError(f"beat {i + 1} says '{m.group(1)}' but nobody sees it; show it here or in the next beat with one of "
                                 f"{ways}, or, if it is not there, add \"unseen\": [\"{m.group(1)}\"]")
        for who, look in cast.items():
            name = look.get("name")
            if who != "me" and name and re.search(rf"\b{re.escape(name)}\b", b["text"]) and name.lower() not in skip \
                    and not any(who in here[j] for j in near):
                raise DiaryError(f"beat {i + 1} names {name}, who is not in the picture: add \"{who}\" to 'who'")
        if "speaker" in b and b["speaker"] != "announcer" and b["scene"] not in LISTENING and b.get("item") not in ("phone", "tape", "walkie", "radio"):
            if not any(cast[w].get("voice") == b["speaker"] for w in here[i]):
                raise DiaryError(f"beat {i + 1}: the one who speaks must be seen: a cast member with \"voice\": \"{b['speaker']}\" in 'who' "
                                 "(or a phone, radio or tape)")
    name = (spec.get("mini") or {}).get("name")
    for p, o in _all_specials(path):
        if name and (o.get("mini") or {}).get("name") == name:
            for kind in ("places", "cast"):
                for k in set(spec.get(kind, {})) & set(o.get(kind, {})):
                    if spec[kind][k] != o[kind][k]:
                        raise DiaryError(f"{kind} '{k}' is not the same as in {os.path.relpath(p, ROOT)}; copy it, so it looks the same in every part")
        elif name:
            for k, pl in places.items():
                if pl in o.get("places", {}).values():
                    raise DiaryError(f"place '{k}' is exactly a place of {os.path.relpath(p, ROOT)}; every story gets its own")


TOO_SIMILAR = 0.2  # share of three-word runs shared with an earlier script (today's scripts share at most 0.03)


def script_text(spec):
    return spec["title"] + ". " + " ".join(b["text"] for b in spec["beats"])


def check_against(path, spec):
    """The checks that need every other script: part numbers in order, and nothing repeated.
    Raises DiaryError. path is the script's file in story/<id>/new/ or story/<id>/used/<date>/."""
    path = os.path.abspath(path)
    story_dir = os.path.join(ROOT, "story", os.path.relpath(path, os.path.join(ROOT, "story")).split(os.sep)[0])
    others = []
    for p in glob.glob(os.path.join(ROOT, "story", "*", "new", "*.json")) + glob.glob(os.path.join(ROOT, "story", "*", "used", "*", "*.json")):
        if os.path.abspath(p) != path:
            try:
                others.append((p, json.load(open(p))))
            except json.JSONDecodeError:
                continue
    mine = [(p, o) for p, o in others if os.path.abspath(p).startswith(story_dir + os.sep)]
    numbers = sorted([o["episode"] for _, o in mine] + [spec["episode"]])
    if len(set(numbers)) != len(numbers):
        raise DiaryError(f"part {spec['episode']} already exists in this story")
    if numbers != list(range(1, len(numbers) + 1)):
        raise DiaryError(f"parts must go 1, 2, 3... without gaps; this story would have {numbers}")
    m = re.search(r"ep-(\d+)\.json$", path)
    if m and int(m.group(1)) != spec["episode"]:
        raise DiaryError(f"the file name says part {int(m.group(1))} but 'episode' is {spec['episode']}")
    finale = (series_of(path) or {}).get("finale")
    if finale and spec["episode"] > finale:
        raise DiaryError(f"this story ends on Day {finale}; start the next story instead (see Seasons in AGENT.md)")
    check_vote_order(spec, [o for _, o in mine], series_of(path) or {})
    for p, o in mine:
        if o["title"].strip().lower() == spec["title"].strip().lower():
            raise DiaryError(f"the title {spec['title']!r} was already used ({os.path.basename(p)})")
    link = spec.get("inspired_by", "").split(" ")[0]
    if link and any(o.get("inspired_by", "").split(" ")[0] == link for _, o in others):
        raise DiaryError(f"another script was already inspired by {link}; pick a different trend")
    text = script_text(spec)
    for p, o in others:
        score = overlap(text, script_text(o))
        if score >= TOO_SIMILAR:
            raise DiaryError(f"too similar to {os.path.relpath(p, ROOT)} ({score:.0%} of phrases repeat); write something new")


def check_vote_order(spec, mine, series):
    """Votes in a story: never in a special or past the finale, one open question at a time, and the part a vote decides
    must say what the viewers chose ('voted')."""
    vote, n = spec.get("vote"), spec["episode"]
    if vote:
        if series.get("label"):
            raise DiaryError("a special is a single part, so there is no later day to decide: votes are for the serials")
        if series.get("finale") and vote["decides"] > series["finale"]:
            raise DiaryError(f"this vote would decide Day {vote['decides']}, after the finale (Day {series['finale']}); "
                             "ask earlier in the season, or not at all")
    for o in mine:
        a, z = o["episode"], (o.get("vote") or {}).get("decides")
        if vote and z and a < n <= z:
            raise DiaryError(f"Day {a} already asked the viewers and Day {z} gives the answer; no new vote before Day {z + 1}")
    asked = next((o for o in mine if (o.get("vote") or {}).get("decides") == n), None)
    voted = spec.get("voted")
    if asked and not voted:
        raise DiaryError(f"Day {asked['episode']} asked the viewers {asked['vote']['question']!r}; this part gives the answer, "
                         "so add 'voted' (see Viewers decide in AGENT.md)")
    if voted:
        if not asked:
            raise DiaryError(f"'voted', but Day {voted['from']} asked the viewers nothing")
        options = asked["vote"]["options"]
        if voted["pick"] not in options or set(voted.get("votes", {})) - set(options):
            raise DiaryError(f"'voted' must use Day {asked['episode']}'s options {options}")


VOTES_FILE = os.path.join(ROOT, "story", "votes.json")


def check_votes(path, spec):
    """For the writers: the part a vote decides follows the votes counted in story/votes.json (scripts/votes.py)."""
    votes = json.load(open(VOTES_FILE)) if os.path.exists(VOTES_FILE) else {}
    if spec.get("vote") and not votes.get("_reader", {}).get("ok"):
        raise DiaryError("the channel cannot read comments yet (story/votes.json \"_reader\"), so a vote could not be "
                         "counted: write this part without 'vote'")
    voted = spec.get("voted")
    if not voted:
        return
    sid = (series_of(path) or {}).get("id")
    tally = votes.get(sid, {}).get(str(voted["from"]), {})
    counts = tally.get("votes", {})
    if not sum(counts.values()):
        if sum(voted.get("votes", {}).values()):
            raise DiaryError(f"story/votes.json has no votes for Day {voted['from']}: leave 'votes' empty and choose yourself")
        return
    if voted.get("votes") != counts:
        raise DiaryError(f"copy the counted votes from story/votes.json exactly: \"votes\": {json.dumps(counts)}")
    top = max(counts.values())
    if counts.get(voted["pick"], 0) != top:
        raise DiaryError(f"the viewers chose {' or '.join(k for k, v in counts.items() if v == top)}; the story follows them")


def _recent(path):
    """Scripts waiting in every story, plus the last few published (by publishing date), without `path`."""
    waiting = glob.glob(os.path.join(ROOT, "story", "*", "new", "*.json"))
    used = sorted(glob.glob(os.path.join(ROOT, "story", "*", "used", "*", "*.json")), key=lambda p: os.path.basename(os.path.dirname(p)))
    out = []
    for p in waiting + used[-RECENT_USED:]:
        if os.path.abspath(p) != os.path.abspath(path):
            try:
                out.append((p, json.load(open(p))))
            except json.JSONDecodeError:
                continue
    return out


def check_variety(path, spec):
    """For the writers: a part has to be different from the last ones. At least 4 places (3 in a special), no place
    in more than 40% of the beats, not the same set of places as the story's previous part, an event that is not the
    previous part's and not over-used lately; a special changes its kind and its narrator every time. Raises DiaryError."""
    scenes = [key_of(b) for b in spec["beats"]]
    special = "specials" in os.path.abspath(path).split(os.sep)
    if re.match(r"\s*day\b", spec["beats"][0]["text"], re.I):
        raise DiaryError("beat 1 starts with the day; the day is on screen already, so open on the moment itself "
                         "(the hook: danger, a sound, a question)")
    if spec.get("event") not in EVENTS:
        raise DiaryError(f"'event' (what this part is mostly about) must be one of {sorted(EVENTS)}")
    same = [os.path.relpath(p, ROOT) for p, o in _recent(path) if o.get("event") == spec["event"]]
    if len(same) >= EVENT_LIMIT:
        raise DiaryError(f"event '{spec['event']}' is already in {', '.join(same)}; pick another kind of day")
    if special:
        check_opening(spec)
        if spec.get("kind") not in SPECIAL_KINDS:
            raise DiaryError(f"a special needs 'kind', one of {sorted(SPECIAL_KINDS)} (no 'broadcast': it lost viewers)")
        if spec["kind"] == "journal" and any(o.get("kind") == "journal" for p, o in _recent(path)
                                             if "specials" in p.split(os.sep)):
            raise DiaryError("a journal story is already among the waiting or recent stories; tell this one as a 'story' "
                             "or a 'found' recording, which keep viewers best")
        if spec.get("narrator") not in SPECIAL_NARRATORS:
            raise DiaryError(f"a special picks its own 'narrator', one of {sorted(SPECIAL_NARRATORS)}")
    need = 3 if special else 4
    if len(set(scenes)) < need:
        raise DiaryError(f"only {len(set(scenes))} different scenes; use at least {need} so the part does not look the same throughout")
    top = max(set(scenes), key=scenes.count)
    if scenes.count(top) > max(3, int(len(scenes) * (0.5 if top.startswith("set:") else 0.4))):
        raise DiaryError(f"'{top}' fills {scenes.count(top)} of {len(scenes)} beats; spread the part over more places")
    story = os.path.dirname(os.path.dirname(os.path.abspath(path)))
    if story.endswith("used"):
        story = os.path.dirname(story)
    earlier = []
    for p in glob.glob(os.path.join(story, "new", "*.json")) + glob.glob(os.path.join(story, "used", "*", "*.json")):
        if os.path.abspath(p) != os.path.abspath(path):
            o = json.load(open(p))
            if o["episode"] < spec["episode"]:
                earlier.append(o)
    previous = max(earlier, key=lambda o: o["episode"]) if earlier else None
    if previous and not special:
        last = {key_of(b) for b in previous["beats"]}
        mine = set(scenes)
        if len(mine & last) / len(mine | last) >= 0.8:
            raise DiaryError(f"almost the same places as the previous part ({sorted(last)}); take the story somewhere new")
    if previous and previous.get("event") == spec["event"]:
        raise DiaryError(f"the previous part was also '{spec['event']}'; make this day about something else")
    if special:
        check_mini(path, spec, previous)
        if spec["episode"] >= PICTURES_SINCE:
            check_pictures(path, spec)
    same_story = previous and (spec.get("mini") or {}).get("part", 1) > 1
    if previous and special and not same_story:
        if previous.get("kind") == spec["kind"]:
            raise DiaryError(f"the previous special was also a '{spec['kind']}'; tell this one another way")
        if previous.get("narrator") == spec["narrator"]:
            raise DiaryError(f"the previous special was also told by {spec['narrator']}; pick another narrator")


# Since 2026-12-11 the channel posts one video a day, and every story is a mini-serial of MINI_PARTS parts on
# consecutive days (the owner: "hepsini yap", after the 12-10 analysis: one-part stories averaged about 50 views, the
# first day of a serial got 333). A part carries "mini": {"name": "<the story's name>", "part": 1|2|3}.
MINI_PARTS = 3
MINI_SINCE = 23  # the first specials episode that must be a mini part (episodes 1-22 were one-part stories)


def check_mini(path, spec, previous):
    """A special from MINI_SINCE on is one part of a three-part story: parts come in order, one story at a time, told
    by the same narrator in the same way, and each story has a name of its own. Raises DiaryError."""
    mini = spec.get("mini")
    if spec["episode"] < MINI_SINCE and not mini:
        return
    if not isinstance(mini, dict) or not isinstance(mini.get("name"), str) or not isinstance(mini.get("part"), int):
        raise DiaryError('every story is now told in 3 parts: add "mini": {"name": "<story name>", "part": 1, 2 or 3}')
    name, part = mini["name"].strip(), mini["part"]
    if not 3 <= len(name) <= 26:
        raise DiaryError("the mini-serial's name must be 3-26 characters (it leads the YouTube title)")
    if not 1 <= part <= MINI_PARTS:
        raise DiaryError(f"'part' must be 1 to {MINI_PARTS}")
    prev = (previous or {}).get("mini") or {}
    open_story = prev and prev.get("part", MINI_PARTS) < MINI_PARTS
    if part == 1:
        if open_story:
            raise DiaryError(f"'{prev.get('name')}' has only {prev.get('part')} of {MINI_PARTS} parts; finish it before "
                             "starting a new story")
        for p, o in _all_specials(path):
            other = o.get("mini") or {}
            own_later_part = other.get("part", 1) > 1 and o.get("episode", 0) > spec["episode"]
            if (other.get("name") or "").strip().lower() == name.lower() and not own_later_part:
                raise DiaryError(f"the name '{name}' is already used by {os.path.relpath(p, ROOT)}; pick a new one")
        return
    if prev.get("name", "").strip() != name or prev.get("part") != part - 1:
        raise DiaryError(f"part {part} of '{name}' must come right after part {part - 1} of the same story "
                         f"(the previous episode is {prev.get('name') or 'not a mini-serial'} part {prev.get('part')})")
    if previous.get("narrator") != spec.get("narrator") or previous.get("kind") != spec.get("kind"):
        raise DiaryError(f"all parts of '{name}' are told by the same narrator in the same way: narrator "
                         f"'{previous.get('narrator')}', kind '{previous.get('kind')}'")


def _all_specials(path):
    """Every specials script, waiting or published, except `path`."""
    out = []
    for p in glob.glob(os.path.join(ROOT, "story", "specials", "new", "*.json")) + \
            glob.glob(os.path.join(ROOT, "story", "specials", "used", "*", "*.json")):
        if os.path.abspath(p) != os.path.abspath(path):
            try:
                out.append((p, json.load(open(p))))
            except json.JSONDecodeError:
                continue
    return out


def estimate_seconds(total_words):
    return total_words * 0.5 + 3.5  # measured on parts 1-3, with the pauses and the end card


SERIES_FILE = os.path.join(ROOT, "story", "series.json")
FRAMES = {"diary", "camcorder", "journal", "broadcast"}


def series_of(path):
    """The story/series.json entry of the story a script belongs to (story/<id>/...)."""
    parts = os.path.abspath(path).split(os.sep)
    story = parts[parts.index("story") + 1] if "story" in parts else None
    return next((s for s in json.load(open(SERIES_FILE)) if s["id"] == story), None)


def cast_for(path):
    """The speaking cast of the story a script belongs to (story/<id>/...)."""
    s = series_of(path)
    return s["cast"] if s else None


def published(sid):
    return max((json.load(open(p))["episode"] for p in glob.glob(os.path.join(ROOT, "story", sid, "used", "*", "*.json"))),
               default=0)


def waiting(sid):
    return sorted(json.load(open(p))["episode"] for p in glob.glob(os.path.join(ROOT, "story", sid, "new", "*.json")))


def check_series():
    """story/series.json: every story can be voiced and drawn, and the stories that run together look and sound
    different. Returns a list of problems."""
    problems, S = [], json.load(open(SERIES_FILE))
    voices = {os.path.basename(p)[:-4] for p in glob.glob(os.path.join(ROOT, "voices", "*.wav"))}
    for s in S:
        for key in ("id", "name", "slot", "publish", "about", "narrator", "cast", "frame"):
            if key not in s:
                problems.append(f"{s.get('id')}: missing '{key}'")
        if s.get("narrator") not in NARRATORS:
            problems.append(f"{s.get('id')}: narrator must be one of {sorted(NARRATORS)}")
        if s.get("frame") not in FRAMES:
            problems.append(f"{s.get('id')}: frame must be one of {sorted(FRAMES)}")
        for who in s.get("cast", []):
            if s.get("voices", {}).get(who, who) not in voices:
                problems.append(f"{s.get('id')}: cast member {who!r} has no voice; add \"voices\": {{\"{who}\": <one of {sorted(voices)}>}}")
        if not os.path.exists(os.path.join(ROOT, "story", s.get("id", "?"), "bible.md")) and not s.get("label"):
            problems.append(f"{s.get('id')}: story/{s.get('id')}/bible.md is missing")
        if not s.get("label") and not s.get("tagline"):
            problems.append(f"{s.get('id')}: needs a 'tagline' (one line, at most 42 characters)")
        if len(s.get("tagline", "")) > 42:
            problems.append(f"{s.get('id')}: tagline is longer than 42 characters")
        fin = s.get("finale")
        if fin and (fin in waiting(s["id"]) or published(s["id"]) >= fin):
            film = s.get("film") or {}
            if not all(isinstance(film.get(k), str) and film[k] for k in ("title", "intro", "outro")):
                problems.append(f"{s['id']}: its finale is written, so add \"film\": {{\"title\", \"intro\", \"outro\"}} for the "
                                "full-story video (Seasons in AGENT.md)")
            elif len(film["title"]) > 60:
                problems.append(f"{s['id']}: film title is longer than 60 characters")
    serials = [s for s in S if not s.get("label") and not s.get("retired")]
    running = [s for s in serials if not (s.get("finale") and published(s["id"]) >= s["finale"])]
    current = {}
    for s in running:
        current.setdefault(s["slot"], s)
    upcoming = [s for s in running if current[s["slot"]] is not s]
    for s in upcoming:
        others = [o for o in current.values() if o["slot"] != s["slot"]]
        if any(o["frame"] == s["frame"] for o in others):
            problems.append(f"{s['id']}: frame '{s['frame']}' is already used by a story running beside it; pick another")
        if any(o["narrator"] == s["narrator"] for o in others):
            problems.append(f"{s['id']}: narrator '{s['narrator']}' already tells a story running beside it; pick another")
        prev = current[s["slot"]]
        for key in ("publish", "weekdays"):
            if s.get(key) != prev.get(key):
                problems.append(f"{s['id']}: '{key}' must match {prev['id']} (same slot {s['slot']})")
    return problems


def seasons():
    """What the writer needs to know about every slot."""
    S = json.load(open(SERIES_FILE))
    for slot in sorted({s["slot"] for s in S} | {x for s in S for x in s.get("extra_slots", {})}):
        mine = [s for s in S if s["slot"] == slot or slot in s.get("extra_slots", {})]
        for s in mine:
            done, wait, fin = published(s["id"]), waiting(s["id"]), s.get("finale")
            if s.get("retired"):
                print(f"{slot} {s['id']:<14} retired after Day {done} (not continued)")
                continue
            if fin and done >= fin:
                state = f"finished (Day {fin})"
            elif fin:
                state = f"published {done}/{fin}, waiting {wait or 'none'}"
            else:
                state = f"published {done}, waiting {wait or 'none'}" + ("" if s.get("label") else ", NO FINALE SET")
            print(f"{slot} {s['id']:<14} {state}")
        live = [s for s in mine if not s.get("retired")]
        if not live:
            continue
        last = live[-1]
        fin = last.get("finale")
        if fin and fin in waiting(last["id"]) + [published(last["id"])] and published(last["id"]) <= fin:
            print(f"   -> {last['id']} has its finale written: the NEXT STORY for slot {slot} is due now (Seasons in AGENT.md)")
    for p in check_series():
        print("problem:", p)


def main():
    if sys.argv[1:] == ["--seasons"]:
        seasons()
        return
    for path in sys.argv[1:]:
        try:
            spec = json.load(open(path))
            total = check_episode(spec, cast_for(path))
            check_against(path, spec)
            if os.sep + "new" + os.sep in os.path.abspath(path):  # only parts still being written; published ones stand
                check_variety(path, spec)
                check_votes(path, spec)
        except (DiaryError, json.JSONDecodeError) as e:
            raise SystemExit(f"episode error in {path}: {e}")
        print(f"ok: {path} ({total} words, about {estimate_seconds(total):.0f} s)")


if __name__ == "__main__":
    main()
