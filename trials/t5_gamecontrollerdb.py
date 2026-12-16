# t5：统计 SDL_GameControllerDB 手柄映射（平台分布、按键覆盖、任天堂布局）
import json, re, sys, urllib.request, collections, os
sha = sys.argv[1]
url = f"https://raw.githubusercontent.com/mdqinc/SDL_GameControllerDB/{sha}/gamecontrollerdb.txt"
txt = urllib.request.urlopen(url, timeout=60).read().decode("utf-8", "replace")
rows = [l for l in txt.splitlines() if l and not l.startswith("#")]
plat = collections.Counter(); keys = collections.Counter(); names = []
nin = 0; ps = 0; xb = 0; nolabel = 0
for l in rows:
    parts = [x for x in l.split(",") if x]
    name = parts[1]; kv = dict(x.split(":", 1) for x in parts[2:] if ":" in x)
    plat[kv.get("platform", "?")] += 1
    for k in ["a", "b", "x", "y", "back", "start", "guide", "leftshoulder", "lefttrigger", "dpup", "misc1", "paddle1", "touchpad"]:
        if k in kv: keys[k] += 1
    n = name.lower()
    if re.search(r"nintendo|switch|joy-con|pro controller", n): nin += 1
    elif re.search(r"playstation|dualshock|dualsense|ps[345]", n): ps += 1
    elif "xbox" in n: xb += 1
out = dict(repo="mdqinc/SDL_GameControllerDB", commit=sha, url=url, mappings=len(rows), platforms=dict(plat.most_common()),
           key_coverage={k: round(v / len(rows), 3) for k, v in keys.items()}, name_families=dict(nintendo=nin, playstation=ps, xbox=xb, other=len(rows) - nin - ps - xb),
           note="SDL 的 a/b/x/y 指按键位置（下/右/左/上），不是印字；任天堂手柄印字 A 在右侧，所以「确认 / 返回」的按键提示必须按手柄家族换图标与文案。")
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "t5_out.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in out.items() if k != "note"}, ensure_ascii=False))
