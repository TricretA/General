#!/usr/bin/env python3
"""Free narration + word timings (Edge TTS): python3 voice.py script.txt outdir"""
import asyncio, json, sys, edge_tts
async def main(script, out):
    for attempt in range(8):
        audio, words = bytearray(), []
        try:
            com = edge_tts.Communicate(open(script, encoding="utf-8").read().strip(), "en-US-AndrewNeural", rate="+6%", boundary="WordBoundary")
            async for c in com.stream():
                if c["type"] == "audio": audio.extend(c["data"])
                elif c["type"] == "WordBoundary":
                    s = c["offset"] / 1e7
                    words.append({"w": c["text"], "s": round(s, 3), "e": round(s + c["duration"] / 1e7, 3)})
            if audio and words: break
        except Exception as e:
            print("retry:", type(e).__name__)
        await asyncio.sleep(15)
    else:
        sys.exit("voice service failed 8 times; wait a few minutes and run again")
    open(f"{out}/voice.mp3", "wb").write(audio)
    json.dump(words, open(f"{out}/words.json", "w", encoding="utf-8"))
    print(len(words), "words", words[-1]["e"], "s")
    print(" ".join(f"{w['w']}@{w['s']}" for w in words))
asyncio.run(main(*sys.argv[1:3]))
