#!/usr/bin/env python3
"""Draws the hub card: a 1994 garage store, as 240 x 107 pixel art at 3x (720 x 320).
   python3 games/ecom-simulator/dev/make-hub-card.py      writes assets/hub-card.png"""
from pathlib import Path
from PIL import Image, ImageDraw

W, H = 240, 107
card = Image.new('RGB', (W, H), '#241d3f')
d = ImageDraw.Draw(card)

def box(x, y, w, h, color):
    d.rectangle([x, y, x + w - 1, y + h - 1], fill=color)

def dither(x, y, w, h, color, step=2):
    for j in range(y, y + h):
        for i in range(x, x + w):
            if (i + j) % step == 0 and (step == 2 or j % 2 == 0):
                card.putpixel((i, j), tuple(int(color[k:k + 2], 16) for k in (1, 3, 5)))

GLYPHS = {
    'S': '01111 10000 10000 01110 00001 00001 11110', 'O': '01110 10001 10001 10001 10001 10001 01110',
    'L': '10000 10000 10000 10000 10000 10000 11111', 'D': '11110 10001 10001 10001 10001 10001 11110',
    '!': '1 1 1 1 1 0 1',
}
def text(x, y, word, color):
    for letter in word:
        rows = GLYPHS[letter].split()
        for j, row in enumerate(rows):
            for i, bit in enumerate(row):
                if bit == '1': box(x + i, y + j, 1, 1, color)
        x += len(rows[0]) + 1

def parcel(x, y, w, h):
    """A cardboard box with tape and a label."""
    lid = max(2, h // 5)
    box(x - 1, y - 1, w + 2, h + 2, '#3a2114')
    box(x, y, w, h, '#c98f4e')
    box(x, y, w, lid, '#e4b36f')
    box(x + w - max(2, w // 6), y + lid, max(2, w // 6), h - lid, '#a36c36')
    box(x + w // 2 - 1, y, max(2, w // 8), h // 2, '#f0d49a')
    if w > 14:
        box(x + 3, y + h - 8, 8, 5, '#fff6df')
        box(x + 4, y + h - 7, 5, 1, '#5b4a7a')
        box(x + 4, y + h - 5, 3, 1, '#5b4a7a')

# Garage wall: boards, and a window onto the evening.
for y in range(0, 78, 11): box(0, y, W, 1, '#1b1531')
box(12, 6, 46, 31, '#6b4a34')
for i, color in enumerate(['#3d2a6b', '#6a3480', '#a84583', '#e0697a', '#f7a26b']): box(15, 9 + i * 5, 40, 5, color)
for i in range(4): dither(15, 13 + i * 5, 40, 1, ['#6a3480', '#a84583', '#e0697a', '#f7a26b'][i])
box(43, 12, 6, 6, '#fff1c4'); box(42, 13, 8, 4, '#fff1c4')
for x, h in ((15, 5), (21, 8), (27, 4), (33, 10), (40, 6), (47, 8)): box(x, 34 - h, 6, h, '#2a1d4d')
box(34, 9, 2, 25, '#6b4a34'); box(15, 21, 40, 2, '#6b4a34')

# Light from the screen on the wall.
dither(66, 0, 108, 80, '#2f3b63'); dither(74, 0, 92, 78, '#33507a')

# Pegboard with tools and a sticky note.
box(186, 5, 44, 26, '#7a5638')
for y in range(8, 29, 4):
    for x in range(189, 229, 4): box(x, y, 1, 1, '#4d3423')
box(192, 10, 3, 15, '#c43f3f'); box(190, 8, 7, 4, '#cfd3dc')
box(204, 9, 2, 9, '#cfd3dc'); box(203, 17, 4, 9, '#e8b93c')
box(214, 10, 12, 12, '#ffe873'); box(216, 13, 8, 1, '#8a6d2a'); box(216, 16, 6, 1, '#8a6d2a'); box(216, 19, 7, 1, '#8a6d2a')

# Desk.
box(0, 84, W, 23, '#8a5a34'); box(0, 84, W, 2, '#c08850'); box(0, 101, W, 6, '#5b3a22')
for x, y, w in ((8, 90, 40), (60, 97, 50), (130, 92, 36), (180, 98, 46)): box(x, y, w, 1, '#744a2a')

# The computer.
box(98, 76, 44, 9, '#a89d82'); box(92, 81, 56, 5, '#d9cfb4'); box(92, 85, 56, 1, '#6e6552')
box(75, 7, 90, 70, '#55503f')
box(76, 8, 88, 68, '#d9cfb4'); box(76, 8, 88, 2, '#f3ecd6'); box(76, 8, 2, 68, '#f3ecd6')
box(161, 10, 3, 66, '#a89d82'); box(78, 73, 86, 3, '#a89d82')
box(83, 14, 74, 53, '#55503f'); box(84, 15, 72, 51, '#008080')
box(150, 70, 6, 2, '#4be36a'); box(86, 69, 14, 2, '#8f8569')

# On the screen: the store, and a very good week.
box(88, 19, 64, 43, '#1a1a1a'); box(88, 19, 63, 42, '#c0c0c0'); box(88, 19, 63, 1, '#ffffff')
box(89, 20, 61, 6, '#000080'); box(91, 22, 24, 2, '#ffffff')
box(145, 21, 4, 4, '#c0c0c0'); box(140, 21, 4, 4, '#c0c0c0'); box(141, 23, 2, 1, '#000000'); box(146, 22, 2, 2, '#000000')
box(90, 27, 59, 32, '#ffffff')
text(93, 30, 'SOLD!', '#d02020')
for i, h in enumerate((4, 7, 6, 11, 15, 20, 26)): box(92 + i * 8, 58 - h, 6, h, '#008000' if i > 4 else '#000080')
box(90, 58, 59, 1, '#808080')

# Keyboard, mouse and coffee.
box(88, 90, 62, 10, '#6e6552'); box(89, 89, 60, 9, '#e6ddc4')
for row in range(3):
    for i in range(18): box(91 + i * 3 + row % 2, 90 + row * 2 + row // 2, 2, 1, '#a89d82')
box(101, 96, 28, 1, '#a89d82')
box(158, 91, 9, 7, '#6e6552'); box(158, 90, 8, 7, '#e6ddc4'); box(161, 90, 1, 3, '#6e6552'); box(161, 86, 1, 4, '#a89d82')
box(66, 88, 9, 10, '#3b6ea8'); box(66, 88, 9, 2, '#4a2c1a'); box(63, 90, 3, 5, '#3b6ea8'); box(64, 91, 2, 3, '#8a5a34')
for x, y in ((68, 84), (69, 82), (68, 80), (71, 85), (72, 83), (71, 81)): box(x, y, 1, 1, '#b9b3d6')

# Modem and floppy disks.
box(180, 88, 38, 8, '#3a3548'); box(180, 87, 38, 2, '#5a5370')
for i, color in enumerate(['#ff4d4d', '#ff4d4d', '#4be36a', '#ff4d4d', '#6b2a3a', '#ff4d4d']): box(184 + i * 5, 91, 2, 2, color)
box(222, 90, 12, 12, '#20304f'); box(224, 90, 7, 4, '#cfd3dc'); box(224, 96, 8, 6, '#fff6df')

# Stacked parcels, and more leaping out of the screen.
parcel(4, 66, 30, 32); parcel(35, 74, 24, 25); parcel(12, 46, 23, 19)
for x, y, w in ((137, 40, 12), (132, 46, 9), (160, 42, 11), (156, 48, 8), (191, 46, 11), (188, 53, 9)): box(x, y, w, 1, '#fffb96')
parcel(147, 33, 11, 10); parcel(171, 36, 17, 15); parcel(203, 42, 26, 23)
for x, y in ((164, 32), (194, 38), (180, 60), (150, 27), (234, 38), (197, 68)):
    box(x, y - 1, 1, 3, '#fffb96'); box(x - 1, y, 3, 1, '#fffb96')

out = Path(__file__).resolve().parent.parent / 'assets' / 'hub-card.png'
card.resize((W * 3, H * 3), Image.NEAREST).crop((0, 0, 720, 320)).save(out, optimize=True)
print(out, out.stat().st_size)
