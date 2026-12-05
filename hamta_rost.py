#!/usr/bin/env python3
"""Laddar ner de 41 mp3-filerna från Shipholms speak till public/ljud/."""
import json
import os
import sys
import urllib.request

LJUD = "/opt/data/projects/skolappar-next/pastaendet/public/ljud"

URLS = {
    "niva1": "https://api.shipholm.com/voice/040b961b24198bf6de5f3423f20b716d.mp3",
    "niva2": "https://api.shipholm.com/voice/d120093aa55144c0bc9f1d6a5375a546.mp3",
    "niva3": "https://api.shipholm.com/voice/20d3257ddb04433e5d07fe3a3e2732de.mp3",
    "fraga1": "https://api.shipholm.com/voice/9b1f7d6ff81c617fd8de554b7b3e2a3d.mp3",
    "fraga2": "https://api.shipholm.com/voice/ddd4240787c28f389452234752840f5c.mp3",
    "fraga3": "https://api.shipholm.com/voice/d6570d4907926d520b7f861257a571c9.mp3",
    "fel1": "https://api.shipholm.com/voice/5be41b4920f9dca9c07597e718c979b7.mp3",
    "puls": "https://api.shipholm.com/voice/37166a5b7cb083e6a79fba412b0eb8fa.mp3",
    "klar1": "https://api.shipholm.com/voice/ad235320b235bc839343f46c84eee026.mp3",
    "klar2": "https://api.shipholm.com/voice/b3ba5a07adc8996b89e5127063ecd28c.mp3",
    "slut": "https://api.shipholm.com/voice/b685d9c3463e7b69fea07c7b794c8ea6.mp3",
    "p1_1": "https://api.shipholm.com/voice/6b5041425a0667812404edbecb8f6c1e.mp3",
    "f1_1": "https://api.shipholm.com/voice/3606d6f717e99be2a9462bee1adc79a6.mp3",
    "p1_2": "https://api.shipholm.com/voice/0fff694cdc1d716bca54d06805d23504.mp3",
    "f1_2": "https://api.shipholm.com/voice/7e4eed9ff2056798126c8e41caf99be3.mp3",
    "p1_3": "https://api.shipholm.com/voice/2534a1b1d3512d32eff9ff67be88e3fa.mp3",
    "f1_3": "https://api.shipholm.com/voice/531e2c2f2e4a05299fcd974131a25340.mp3",
    "p1_4": "https://api.shipholm.com/voice/7e35a795700608072c98ccc95187fc22.mp3",
    "f1_4": "https://api.shipholm.com/voice/0698f07447ac585aacdd64e2a94243ad.mp3",
    "p1_5": "https://api.shipholm.com/voice/45e84318152a73d45a458bedb9beb903.mp3",
    "f1_5": "https://api.shipholm.com/voice/f34cd7396b93bb663022b317682a875d.mp3",
    "p2_1": "https://api.shipholm.com/voice/268e437e30692fec5bcfa869a2581e31.mp3",
    "f2_1": "https://api.shipholm.com/voice/7f5d7755539384fbaa67ce26c6e25835.mp3",
    "p2_2": "https://api.shipholm.com/voice/a29467aa856ec6f6a7f0b13ae8246ae4.mp3",
    "f2_2": "https://api.shipholm.com/voice/7e7fb299afd2c6aab955e021d755d165.mp3",
    "p2_3": "https://api.shipholm.com/voice/a414676205c6e0949a6c09c6cd63fe7c.mp3",
    "f2_3": "https://api.shipholm.com/voice/d0904de5f5f27395b87a565d83f2db74.mp3",
    "p2_4": "https://api.shipholm.com/voice/a44d4dcc1c2e94f743c47a9194e6ff6f.mp3",
    "f2_4": "https://api.shipholm.com/voice/337a35a8500dc03f5bc5e7ee5ee7cd59.mp3",
    "p2_5": "https://api.shipholm.com/voice/e5b6676db51a94daa81cc2af26b8720c.mp3",
    "f2_5": "https://api.shipholm.com/voice/76655966b3004ee558b78b0c4179149c.mp3",
    "p3_1": "https://api.shipholm.com/voice/95485d39cc7df0000ac9d51dd22bf590.mp3",
    "f3_1": "https://api.shipholm.com/voice/21257e5534d16967b76df73c3b7d43a2.mp3",
    "p3_2": "https://api.shipholm.com/voice/1f051d5b698a2670ee7ac16ff7efd6da.mp3",
    "f3_2": "https://api.shipholm.com/voice/d577c8672789dfcf70d27e951a02c25c.mp3",
    "p3_3": "https://api.shipholm.com/voice/da50e9124e6ba72c173f3f3013ef6637.mp3",
    "f3_3": "https://api.shipholm.com/voice/e298d67ffcc85268e02b4628451ae997.mp3",
    "p3_4": "https://api.shipholm.com/voice/4b8f79a09a84710ba3bc729bcd625bba.mp3",
    "f3_4": "https://api.shipholm.com/voice/34e4c6a587b9f7eb3ec977fa9c8dbb84.mp3",
    "p3_5": "https://api.shipholm.com/voice/d8f216629147d91b207994db12d94daa.mp3",
    "f3_5": "https://api.shipholm.com/voice/f35d2dba6812c02c8c32128a3ad4beff.mp3",
}

ROWS = json.load(open("/tmp/pastaendet_rost.json"))
ids = [r["id"] for r in ROWS]
saknas = [i for i in ids if i not in URLS] + [i for i in URLS if i not in ids]
if saknas:
    print("OVERENSSTÄMMELSE FEL:", saknas)
    sys.exit(1)

ok = fail = 0
for i in ids:
    dest = os.path.join(LJUD, i + ".mp3")
    try:
        urllib.request.urlretrieve(URLS[i], dest)
        storlek = os.path.getsize(dest)
        if storlek < 2000:
            raise ValueError("för liten fil")
        ok += 1
    except Exception as e:
        print(f"FEL {i}: {e}")
        fail += 1

antal = len([f for f in os.listdir(LJUD) if f.endswith(".mp3")])
print(f"nerladdade {ok}, misslyckade {fail}, mp3 i mappen: {antal} av {len(ids)}")
sys.exit(1 if fail or antal != len(ids) else 0)
