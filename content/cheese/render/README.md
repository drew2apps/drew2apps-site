# How the cheese pictures are made

Every cheese is modelled in centimetres, inside and out (rind, paste, veins, eyes, straw, reeds, raffia), then drawn with Blender's Cycles.

- `specs.py`: the 60 famous ones, from each cheese's own specification or makers.
- `generic.py`: the rest, from their listed shape, rind, colour and extras. Cheeses that look the same share a picture.
- `field.py` (shapes and surfaces), `paint.py` (colours), `art.py` (stamps, leaves, weaves), `cheese.py` (light, camera, tied-on things).

To redraw (about two and a half hours on 4 cores; it skips what is already drawn):

    uv venv v --python 3.13 && uv pip install -p v bpy numpy numba scikit-image pillow
    node looks.mjs order.json
    python3 -c "import json;json.dump(json.load(open('order.json'))['looks'],open('looks.json','w'))"
    v/bin/python make.py OUT still     # then close, turn and rest. Add ids to draw only those
    v/bin/python pack.py order.json OUT ../../..

After changing a famous cheese, delete its files in OUT/still, OUT/close and OUT/turn first. Then run `../pictures.mjs` for the link preview cards.
