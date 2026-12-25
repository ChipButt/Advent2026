#!/usr/bin/env python3
"""Generate faithful vector-only replicas of the original 24 Elflympics icons.
Original artwork is the project-owned atlas, unchanged. VTracer traces transparent
colour regions into smooth cubic spline paths; no bitmap, network or font embedded.
Run with Python 3.12, Pillow 13.0.0, numpy 2.3.5, vtracer 0.6.11.
"""
from pathlib import Path
import hashlib
import tempfile
import re
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image
import vtracer
root = Path(__file__).resolve().parents[1]
atlas = root / "assets/elflympics-ui/elflympics-icons-atlas.png"
assert hashlib.sha256(atlas.read_bytes()).hexdigest() == "3f4f7fda03d13092597d87bb0a494b34b9978f3e4cbd64d4a199e1c515d46427"
source = Image.open(atlas).convert("RGBA")
assert source.size == (960, 640)
out = root / "assets/elfington/arcade-icons"
out.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    for n in range(24):
        original = source.crop((n % 6 * 160, n // 6 * 160, (n % 6 + 1) * 160, (n // 6 + 1) * 160))
        pixels = np.array(original)
        pixels[pixels[:,:,3] < 30] = 0
        aa = Image.fromarray(pixels).resize((320,320),Image.Resampling.LANCZOS)
        px = np.array(aa)
        px[px[:,:,3] < 25] = 0
        inp, target = Path(tmp) / "input.png", Path(tmp) / "output.svg"
        Image.fromarray(px).save(inp)
        vtracer.convert_image_to_svg_py(str(inp),str(target),colormode="color",hierarchical="stacked",mode="spline",filter_speckle=5,color_precision=7,layer_difference=8,corner_threshold=85,length_threshold=5,max_iterations=10,splice_threshold=45,path_precision=2)
        svg = target.read_text()
        svg = re.sub(r"<\?xml[^>]*>\s*", "", svg)
        svg = re.sub(r"<!--.*?-->\s*", "", svg)
        svg = svg.replace('width="320" height="320"', 'viewBox="0 0 320 320" width="320" height="320"', 1)
        doc = ET.fromstring(svg)
        children = list(doc)
        assert doc.attrib.get("viewBox") == "0 0 320 320"
        assert all(c.tag.endswith("}path") for c in children), "Unexpected non-vector node"
        assert len(children) > 25 and "<image" not in svg and "data:" not in svg and "<script" not in svg
        (out / f"game-{n:02}.svg").write_text(svg.strip()+"\n")
        print(f"game-{n:02}.svg: {len(children)} vector paths, {len(svg)} bytes")
