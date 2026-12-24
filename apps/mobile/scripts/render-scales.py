#!/usr/bin/env python3
"""Renders the scales of the Hourly value page.

    python3 -m venv /tmp/scales && /tmp/scales/bin/pip install mitsuba numpy pillow
    /tmp/scales/bin/python scripts/render-scales.py

The scales are modelled here in points, in satin brass on a rosewood foot, and
rendered with Mitsuba (on a Mac's graphics chip, in seconds). What moves apart
is a picture of its own in assets/scales: the stand, the beam, a pan, the pan's
front wall once more to go over what lies in it, and a clock. Each covers the
frame in FRAMES, which features/settings/components/hourlyValue/Scales.tsx
places round its pivot.
"""

from pathlib import Path

import mitsuba as mi
import numpy as np
from PIL import Image

mi.set_variant('metal_ad_rgb')
from mitsuba import ScalarTransform4f as T  # noqa: E402

OUT = Path(__file__).resolve().parent.parent / 'assets' / 'scales'

# Left, right, top and bottom of each picture, in points from the beam's pivot,
# from a pan's hook, or from the middle of a clock with a radius of 50.
FRAMES = {
    'stand': (-60, 60, 34, -214),
    'beam': (-124, 124, 24, -24),
    'pan': (-68, 68, 2, -150),
    'clock': (-62, 62, 62, -62),
}
KEEP = 3  # pixels to the point, for the sharpest phones
CLOCK = 68 / 100  # the largest a clock is shown, against the size it is modelled in
SAMPLES = 384

ARM = 113.0  # from the pivot to a hook
RIM = -116.0  # from a hook down to the pan's rim
FOOT = -168.0  # from the pivot down to the foot
ABOVE = 9.0  # how far the eye is above the scales, in degrees


# ---------------------------------------------------------------- shapes


def mesh(name, points, faces, bsdf, uv=None):
    m = mi.Mesh(name, len(points), len(faces), has_vertex_texcoords=uv is not None)
    p = mi.traverse(m)
    p['vertex_positions'] = np.asarray(points, np.float32).ravel()
    p['faces'] = np.asarray(faces, np.uint32).ravel()
    if uv is not None:
        p['vertex_texcoords'] = np.asarray(uv, np.float32).ravel()
    p.update()
    path = f'/tmp/render-scales-{name}.ply'
    m.write_ply(path)
    return {'type': 'ply', 'filename': path, 'bsdf': bsdf}


def grid(rows, around):
    """The faces between rings of points, each ring closed."""
    faces = []
    for i in range(rows - 1):
        for j in range(around):
            a, b = i * around + j, i * around + (j + 1) % around
            faces += [(a, b, a + around), (b, b + around, a + around)]
    return faces


def smooth(points, n=14):
    """A line through every point of a profile, without corners."""
    p = np.asarray(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    line = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1 : i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            line.append(
                0.5
                * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
            )
    return np.asarray([*line, p[-2]])


def turned(name, profile, bsdf, at=(0, 0, 0), axis='y', around=220):
    """A profile of (radius, height) turned round the y axis, or round z to face the eye."""
    a = np.linspace(0, 2 * np.pi, around, endpoint=False)
    points = []
    for r, h in np.asarray(profile, float):
        r = max(r, 1e-4)
        ring = [r * np.cos(a), np.full(around, h), r * np.sin(a)]
        if axis == 'z':
            ring = [ring[0], ring[2], ring[1]]
        points += list(np.stack(ring, 1))
    return mesh(name, np.asarray(points) + np.asarray(at), grid(len(profile), around), bsdf)


def bar(name, path, half, bsdf, around=40):
    """A bar along a path, `half` its height and depth at each point."""
    p = np.asarray(path, float)
    d = np.gradient(p, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    a = np.linspace(0, 2 * np.pi, around, endpoint=False)
    # A squarer section than an ellipse, so its top catches one clean light.
    c, s = (np.sign(f(a)) * np.abs(f(a)) ** 0.72 for f in (np.cos, np.sin))
    points = []
    for (x, y), (dx, dy), (h, z) in zip(p, d, half):
        points += list(np.stack([x - dy * c * h, y + dx * c * h, s * z], 1))
    return mesh(name, points, grid(len(p), around), bsdf)


def round_rect(w, h, r, n):
    """The outline of a rectangle with round corners, about the origin."""
    corners = ((w - r, h - r, 0), (r - w, h - r, 90), (r - w, r - h, 180), (w - r, r - h, 270))
    return np.asarray(
        [
            (x + r * np.cos(t), y + r * np.sin(t))
            for x, y, start in corners
            for t in np.radians(np.linspace(start, start + 90, n))
        ]
    )


def block(name, w, h, d, corner, bevel, bsdf, foot):
    """A block of wood with round corners and soft edges, standing at height `foot`."""
    quarter = np.linspace(0, np.pi / 2, 8)
    levels = [(bevel * (1 - np.sin(t)), bevel * (1 - np.cos(t))) for t in quarter]
    levels += [(bevel * (1 - np.cos(t)), h - bevel + bevel * np.sin(t)) for t in quarter]
    levels.append(levels[-1])  # the top is a flat face of its own
    points, uv = [], []
    for inset, y in levels:
        for x, z in round_rect(w / 2 - inset, d / 2 - inset, max(corner - inset, 0.5), 18):
            points.append((x, foot + y, z))
            uv.append(((x + z * 0.15) / 96 + 0.5, (y + z * 0.5) / 96))
    n = 72
    faces = grid(len(levels) - 1, n)
    last = (len(levels) - 1) * n
    faces += [(last + (j + 1) % n, last + j, len(points)) for j in range(n)]
    return mesh(name, [*points, (0, foot + h, 0)], faces, bsdf, [*uv, (0.5, h / 96)])


def plaque(name, w, h, corner, depth, bsdf, at):
    """A thin plate with round corners that faces the eye."""
    points = []
    levels = ((0, 0), (0, 0.5), (0.12, 0.78), (0.4, 0.96), (0.75, 1), (0.75, 1))
    for inset, z in levels:
        edge = round_rect(w / 2 - inset, h / 2 - inset, max(corner - inset, 0.3), 14)
        points += [(x, y, z * depth) for x, y in edge]
    n = 56
    faces = [(b, a, c) for a, b, c in grid(len(levels) - 1, n)]
    last = (len(levels) - 1) * n
    faces += [(last + j, last + (j + 1) % n, len(points)) for j in range(n)]
    return mesh(name, np.asarray([*points, (0, 0, depth)]) + np.asarray(at), faces, bsdf)


def ball(at, r, bsdf):
    return {'type': 'sphere', 'center': [float(v) for v in at], 'radius': float(r), 'bsdf': bsdf}


def rod(a, b, r, bsdf):
    ends = {'p0': [float(v) for v in a], 'p1': [float(v) for v in b]}
    return {'type': 'cylinder', **ends, 'radius': float(r), 'bsdf': bsdf}


def loop(name, at, r, thick, bsdf, axis='z'):
    a = np.linspace(0, 2 * np.pi, 40)
    profile = np.stack([r + thick * np.cos(a), thick * np.sin(a)], 1)
    return turned(name, profile, bsdf, at, axis)


# ---------------------------------------------------------------- materials


def linear(hex_color):
    c = np.array([int(hex_color[i : i + 2], 16) for i in (1, 3, 5)]) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4).tolist()


def material(color, **how):
    if isinstance(color, str):
        color = {'type': 'rgb', 'value': linear(color)}
    return {'type': 'twosided', 'bsdf': {'type': 'principled', 'base_color': color, **how}}


def brass(color='#F3CD8B', roughness=0.27):
    return material(color, metallic=1.0, roughness=roughness, specular=0.5)


def paint(color, roughness, coat):
    return material(color, roughness=roughness, specular=0.45, clearcoat=coat, clearcoat_gloss=0.86)


def rosewood():
    """Straight grain with a few slow waves in it."""
    rng = np.random.default_rng(4)
    h, w = 512, 1024
    y, x = np.linspace(0, 1, h)[:, None], np.linspace(0, 1, w)[None, :]
    y = y + 0.018 * np.sin(x * 5.2 + 1) + 0.009 * np.sin(x * 13 + y * 5)
    grain = np.zeros((h, w))
    for often, much in ((9, 0.5), (23, 0.3), (61, 0.2), (140, 0.14)):
        phase = rng.uniform(0, 6.28, 4)
        wander = 1.6 * np.sin(y * often * 0.37 * 6.28 + phase[1])
        grain += much * np.sin(y * often * 6.28 + phase[0] + wander)
    pores = rng.normal(0, 1, (h, w // 32)).repeat(32, 1)
    grain = np.clip((grain - grain.min()) / np.ptp(grain) + pores * 0.035, 0, 1)[..., None]
    dark, light = np.array(linear('#5E2F26')), np.array(linear('#96553F'))
    texture = mi.Bitmap((dark * (1 - grain) + light * grain).astype(np.float32))
    color = {'type': 'bitmap', 'bitmap': texture, 'raw': True}
    return material(color, roughness=0.36, specular=0.4, clearcoat=0.6, clearcoat_gloss=0.9)


FRAME = brass()
PAN = brass('#F5D294', 0.24)
FITTING = brass(roughness=0.25)


# ---------------------------------------------------------------- the parts


def stand():
    wood = rosewood()
    column = [
        *((0, 0.2), (19, 0.2), (21.5, 1.6), (20.5, 4), (13.5, 7), (9, 12), (7.6, 16.5)),
        *((10.4, 19), (10.4, 21), (7, 23.4), (6.6, 27), (8.7, 36), (8.2, 45), (5.6, 58)),
        *((4.5, 78), (3.9, 104), (3.6, 122), (3.9, 129), (6.8, 131.5), (6.8, 133.6), (4, 136)),
        *((4.4, 142), (6.8, 151), (8.4, 160), (8.2, 169), (6, 176), (3.2, 179.6), (3, 182.4)),
        *((4.8, 185.5), (5, 188.5), (3.2, 192), (0, 193)),
    ]
    plate = FOOT - 14.6
    return {
        'plinth': block('plinth', 86, 28.5, 42, 7, 2.6, wood, FOOT - 28.5),
        'slab': block('slab', 98, 7, 52, 8, 2.4, wood, FOOT - 35),
        'plate': plaque('plate', 41, 17.5, 3.2, 1.3, brass('#F6D79E', 0.34), (0, plate, 20.6)),
        'left_screw': ball((-17.2, plate, 21.6), 1.15, FITTING),
        'right_screw': ball((17.2, plate, 21.6), 1.15, FITTING),
        'column': turned('column', smooth(column), FRAME, (0, FOOT, 0)),
    }


def beam():
    x = np.linspace(-ARM, ARM, 161)
    out = np.abs(x) / ARM
    path = np.stack([x, 6.2 * (1 - out**2)], 1)
    half = [(1.9 + 4.6 * (1 - u) ** 1.25, 2 + 2.4 * (1 - u)) for u in out]
    boss = [(0, 9.4), (8.6, 9.4), (9.3, 10.4), (11, 10.6), (12.4, 9.4), (12.8, 7), (12.6, 3), (0, 3)]
    inlay = [(0, 11.6), (4, 11.3), (7.2, 10.3), (8.9, 9), (8.9, 8.6)]
    middle = (0, 2.4, 0)
    parts = {
        'bar': bar('bar', path, half, FRAME),
        'boss': turned('boss', smooth(boss, 10), FITTING, middle, 'z'),
        'inlay': turned('inlay', smooth(inlay, 10), paint('#A8434F', 0.2, 1.0), middle, 'z'),
        'pin': ball((0, 2.4, 11.2), 2.5, FITTING),
    }
    for name, side in (('left', -1), ('right', 1)):
        parts[f'{name}_end'] = ball((side * ARM, 0, 0), 4.3, FRAME)
        parts[f'{name}_tip'] = ball((side * (ARM + 5.2), 0, 0), 1.9, FRAME)
        parts[f'{name}_loop'] = loop(f'{name}-loop', (side * ARM, -6.2, 0), 2.6, 0.75, FRAME)
    return parts


def pan():
    bowl = [(0, -19.4), (20, -18.8), (39, -15.2), (52, -9.2), (59.5, -2.8), (61.6, -0.4)]
    well = [(0, -17.6), (20, -17), (38, -13.6), (50.5, -8), (58, -2.2), (60.6, -0.2)]
    knob = [
        *((0, -18.6), (6, -19.2), (6.4, -20.4), (3, -21.6)),
        *((2.6, -22.6), (3.6, -24.4), (2.4, -26.6), (0, -27.2)),
    ]
    level = (0, RIM, 0)
    parts = {
        'bowl': turned('bowl', smooth(bowl, 16), PAN, level),
        'well': turned('well', smooth(well, 16), brass('#F5D294', 0.34), level),
        'lip': loop('lip', level, 61.4, 1.35, PAN, 'y'),
        'knob': turned('knob', smooth(knob, 10), PAN, level),
        'hook': loop('hook', (0, -9.6, 0), 2.3, 0.7, FRAME),
    }
    top = np.array([0, -11.8, 0])
    for name, side in (('left', -1), ('right', 1)):
        end = np.array([side * 61.4, RIM + 0.8, 0])
        beads = int(np.linalg.norm(end - top) / 2.35)
        for i in range(beads + 1):
            parts[f'{name}_bead_{i}'] = ball(top + (end - top) * i / beads, 0.98, FRAME)
        parts[f'{name}_eye'] = ball(end, 1.9, FRAME)
    return parts


def clock():
    """Facing the eye, at one o'clock."""
    ink = paint('#3A2620', 0.35, 0.5)
    rim = [(41, 0), (49.4, 0), (51.2, 4), (50.4, 9.4), (47.4, 12.4), (44.4, 12.2), (42.8, 9.6), (42.4, 5)]
    face = [(0, 7.2), (20, 7.1), (36, 6.8), (43, 6.4)]
    here = (0, 0, 0)
    parts = {
        'rim': turned('rim', smooth(rim), paint('#9E3140', 0.2, 1.0), here, 'z'),
        'bezel': loop('bezel', (0, 0, 9.6), 42.2, 1.35, brass(roughness=0.24)),
        'face': turned('face', smooth(face), paint('#FFFBF1', 0.55, 0.2), here, 'z'),
        'hub': ball((0, 0, 14.4), 4.1, brass(roughness=0.24)),
    }

    def at(minute, r, z):
        turn = np.pi / 2 - minute / 60 * 2 * np.pi
        return (r * np.cos(turn), r * np.sin(turn), z)

    for minute in range(60):
        if minute % 15 == 0:
            mark = rod(at(minute, 30.5, 7.2), at(minute, 37.4, 7.2), 1.45, ink)
        elif minute % 5 == 0:
            mark = rod(at(minute, 32.6, 7.2), at(minute, 37.4, 7.2), 1.05, ink)
        else:
            mark = ball(at(minute, 36.9, 6.8), 0.55, ink)
        parts[f'mark_{minute}'] = mark
    for name, minute, tail, long, r, z in (('hour', 5, 6, 18.5, 2.2, 11), ('minute', 0, 7.5, 27.4, 1.65, 14.6)):
        ends = at(minute, -tail, z), at(minute, long, z)
        parts[f'{name}_hand'] = rod(*ends, r, ink)
        parts[f'{name}_tail'], parts[f'{name}_nib'] = (ball(end, r, ink) for end in ends)
    return parts


# ---------------------------------------------------------------- the room


def room():
    """Pale walls to reflect, darker towards the floor, and three windows."""
    h, w = 256, 512
    down = np.linspace(0, 1, h)[:, None, None]
    up = 1 / (1 + np.exp((down - 0.56) * 13))
    sky, floor = np.array([1.05, 1.029, 0.9975]), np.array([0.62, 0.53, 0.45]) * 0.78
    walls = (sky * up + floor * (1 - up)) * np.ones((h, w, 3))
    # Uneven, so that turned metal shows its shape.
    walls *= (0.8 + 0.2 * np.cos(np.linspace(0, 4 * np.pi, w)))[None, :, None]

    def window(at, size, power, tint=(1, 0.97, 0.92)):
        aim = T().look_at(origin=list(at), target=[0, -70, 0], up=[0, 1, 0.01])
        light = {'type': 'rgb', 'value': [power * c for c in tint]}
        return {
            'type': 'rectangle',
            'to_world': aim.scale([*size, 1]),
            'emitter': {'type': 'area', 'radiance': light},
        }

    return {
        'walls': {'type': 'envmap', 'bitmap': mi.Bitmap(walls.astype(np.float32)), 'scale': 0.85},
        'key': window((-330, 330, 420), (170, 170), 5.4),
        'side': window((430, 60, 260), (70, 190), 2.6, (1, 0.95, 0.88)),
        'back': window((60, 330, -380), (240, 80), 3.4),
    }


def detail(name):
    """Pixels to a unit of the model: twice as many as are kept."""
    return 2 * KEEP * (CLOCK if name == 'clock' else 1)


def render(name, parts):
    """The part in its frame, at twice the size it is kept in: color with alpha, 0 to 1."""
    left, right, top, bottom = FRAMES[name]
    size = detail(name)
    x, y = (left + right) / 2, (top + bottom) / 2
    angle = np.radians(0 if name == 'clock' else ABOVE)
    eye = [x, y + 900 * np.sin(angle), 900 * np.cos(angle)]
    half = (right - left) / 2
    film = {
        'type': 'hdrfilm',
        'width': round((right - left) * size),
        'height': round((top - bottom) * size),
        'pixel_format': 'rgba',
    }
    sensor = {
        'type': 'orthographic',
        'near_clip': 1,
        'far_clip': 3000,
        'to_world': T().look_at(origin=eye, target=[x, y, 0], up=[0, 1, 0]).scale([half, half, 1]),
        'film': film,
        'sampler': {'type': 'independent', 'sample_count': SAMPLES},
    }
    integrator = {'type': 'path', 'max_depth': 7, 'hide_emitters': True}
    scene = {'type': 'scene', 'integrator': integrator, 'sensor': sensor, **room(), **parts}
    image = np.array(mi.render(mi.load_dict(scene), spp=SAMPLES))
    alpha = np.clip(image[..., 3:4], 0, 1)
    color = np.where(alpha > 1e-3, image[..., :3] / np.maximum(alpha, 1e-3), 0) * 1.02
    color = np.clip(color * (1 + color / 9) / (1 + color * 0.32), 0, 1)  # the lights do not burn out
    color = np.where(color <= 0.0031308, color * 12.92, 1.055 * color ** (1 / 2.4) - 0.055)
    return np.concatenate([color, alpha], 2)


def on_shade(image, shade):
    """The picture over a soft brown shade of its own."""
    alpha = image[..., 3:4]
    under = shade[..., None] * (1 - alpha)
    both = alpha + under
    color = image[..., :3] * alpha + np.array([58, 38, 24]) / 255 * under
    return np.concatenate([np.where(both > 1e-4, color / np.maximum(both, 1e-4), 0), both], 2)


def points_of(name, image):
    """Every pixel's place in the part's frame."""
    left, _, top, _ = FRAMES[name]
    rows, columns = np.mgrid[0 : image.shape[0], 0 : image.shape[1]]
    return left + columns / detail(name), top - rows / detail(name)


def keep(name, image):
    """Halves the picture, which takes the last of the noise out, and saves it."""
    h, w = image.shape[0] // 2, image.shape[1] // 2
    solid = image.astype(np.float32).copy()
    solid[..., :3] *= solid[..., 3:4]  # or the edges would turn dark
    small = [Image.fromarray(solid[..., i]).resize((w, h), Image.LANCZOS) for i in range(4)]
    small = np.stack([np.asarray(channel) for channel in small], 2).clip(0, 1)
    alpha = small[..., 3:4]
    small[..., :3] = np.where(alpha > 1e-3, small[..., :3] / np.maximum(alpha, 1e-3), 0)
    path = OUT / f'{name}.webp'
    picture = Image.fromarray((small.clip(0, 1) * 255 + 0.5).astype(np.uint8))
    picture.save(path, quality=88, method=6, alpha_quality=92)
    print(path.name, picture.size, f'{path.stat().st_size // 1024} KB')


def main():
    OUT.mkdir(parents=True, exist_ok=True)

    image = render('stand', stand())
    x, y = points_of('stand', image)
    keep('stand', on_shade(image, 0.34 * np.exp(-((x / 47) ** 4) - ((y + 200.5) / 4.2) ** 2)))

    keep('beam', render('beam', beam()))

    image = render('pan', pan())
    keep('pan', image)
    x, y = points_of('pan', image)
    middle = -74 + (RIM + 74) * np.cos(np.radians(ABOVE))
    edge = middle + 1.25 - 9.55 * np.sqrt(np.clip(1 - (x / 61.2) ** 2, 0, 1))
    image[..., 3] *= np.clip((edge - y) * 2 * KEEP + 0.5, 0, 1)
    keep('pan-front', image)

    image = render('clock', clock())
    x, y = points_of('clock', image)
    keep('clock', on_shade(image, 0.42 / (1 + np.exp((np.hypot(x, y + 2.6) - 51) / 1.7))))


if __name__ == '__main__':
    main()
