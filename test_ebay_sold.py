"""python test_ebay_sold.py  (no web request)"""
import io
import json
import urllib.error
import urllib.parse
from email.message import Message
from pathlib import Path
from unittest import mock

import ebay_sold

here = Path(__file__).parent
assert (here / "ebay_sold.py").read_bytes() == (here / "skills/ebay-sold-comps/scripts/ebay_sold.py").read_bytes(), \
    "copy ebay_sold.py into the skill"

assert (here / "ebay-sold.mjs").read_bytes() == (here / "actor/ebay-sold.mjs").read_bytes(), "copy ebay-sold.mjs into the Actor"


def refuse(code, wait):
    headers = Message()
    headers["Retry-After"] = str(wait)
    return urllib.error.HTTPError("u", code, "", headers, io.BytesIO(b"busy"))


def answer(data):
    return io.BytesIO(json.dumps(data).encode())


good = {"error": False, "summary": {"median": 5}, "results": []}
with mock.patch("urllib.request.urlopen", side_effect=[refuse(429, 2), refuse(503, 3), answer(good)]) as calls, \
        mock.patch("time.sleep") as sleep:
    assert ebay_sold.search("t", q="lego 75192", site="", min_price=None) == good
    assert [c.args[0] for c in sleep.call_args_list] == [2, 3]
    assert urllib.parse.urlparse(calls.call_args.args[0].full_url).query == "q=lego+75192"

for reply in (refuse(429, 40000), refuse(401, 0), answer({"error": True, "message": "unknown barcode"})):
    with mock.patch("urllib.request.urlopen", side_effect=[reply]):
        try:
            ebay_sold.search("t", q="x")
        except SystemExit:
            continue
        raise AssertionError("a wrong answer must stop the script")
print("ok")
