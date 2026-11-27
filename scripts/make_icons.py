"""Generate Quiet's matching forest-green wave icons (standard library only)."""
import math
import struct
import zlib
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "site" / "icons"
BACKGROUND = (20, 56, 36)
FOREGROUND = (182, 227, 194)

def make_icon(n):
    points = []
    for i in range(121):
        t = i / 120
        u = 1 - t
        points.append((u**3*12+3*u*u*t*23+3*u*t*t*36+t**3*52,
                       u**3*34+3*u*u*t*12+3*u*t*t*52+t**3*30))
    palette = bytes(round(a+(b-a)*k/3) for k in range(4) for a,b in zip(BACKGROUND,FOREGROUND))
    raw = bytearray()
    for y in range(n):
        raw.append(0)
        byte = 0
        for x in range(n):
            px, py = (x+.5)*64/n, (y+.5)*64/n
            distance = math.sqrt(min((a-px)**2+(b-py)**2 for a,b in points)) if 6<px<58 and 15<py<50 else 1e9
            value = max(0,min(3,math.floor((4+32/n-distance)*n/64*3+.5)))
            byte = (byte<<2)|value
            if x%4==3:
                raw.append(byte)
                byte=0
    def chunk(tag,data):
        return struct.pack(">I",len(data))+tag+data+struct.pack(">I",zlib.crc32(tag+data)&0xffffffff)
    return (b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",n,n,2,3,0,0,0))
            +chunk(b"PLTE",palette)+chunk(b"IDAT",zlib.compress(raw,0))+chunk(b"IEND",b""))

if __name__ == "__main__":
    OUT.mkdir(parents=True,exist_ok=True)
    for name,n in (("apple-touch-icon.png",180),("icon-192.png",192),("icon-512.png",512)):
        (OUT/name).write_bytes(make_icon(n))
        print(f"wrote {name}")
