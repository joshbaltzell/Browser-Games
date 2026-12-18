#!/usr/bin/env python3
"""Build labels.js: known objects in Roman's Abell 3128 image, placed on its pixels.

Usage: python3 -I games/patch-of-sky/dev/build-labels.py <ned.csv> <gaia.csv> games/patch-of-sky/labels.js

Inputs are public catalog queries (ADQL, sync TAP, FORMAT=csv), circle of 0.62 deg on the field centre:
  NED  https://ned.ipac.caltech.edu/tap/sync
    SELECT prefname, ra, dec, prefphytype, z, zflag, n_crosref, n_notes, n_dist, n_spectra FROM objdir
    WHERE CONTAINS(POINT('ICRS', ra, dec), CIRCLE('ICRS', 52.65, -52.59, 0.62)) = 1
      AND (z IS NOT NULL OR prefphytype IN ('QSO','GClstr','RadioS','XrayS','GGroup','GPair','GTrpl','G_Lens','SN','Neb','PofG'))
  Gaia https://gea.esac.esa.int/tap-server/tap/sync
    SELECT source_id, ra, dec, phot_g_mean_mag, bp_rp, parallax, parallax_over_error, pmra, pmdec,
           teff_gspphot, classprob_dsc_combmod_star, radial_velocity FROM gaiadr3.gaia_source
    WHERE CONTAINS(POINT(ra, dec), CIRCLE(52.65, -52.59, 0.62)) = 1 AND phot_g_mean_mag < 17

Pixel positions come from the AVM sky coordinates embedded in NASA's image (WCS transferred from
A3128_F213_noghost.fits). Checked against Gaia: bright stars land ~11 px from the image's stars.
"""
import csv, json, math, re, sys

W, H = 31000, 21000
CRPIX = (15501.92392665285, 10499.362564832925)
CRVAL = (52.649679092104215, -52.591604721498385)
CDELT = (-3.0211405771072354e-05, 3.020555569838125e-05)
ROT = math.radians(75.48144740963062)


def sky2pix(ra, dec):
    """Gnomonic (TAN) projection, AVM/FITS convention (1-based, y up), to image pixels (y down)."""
    a0, d0 = map(math.radians, CRVAL)
    a, d = math.radians(ra), math.radians(dec)
    cosc = math.sin(d0) * math.sin(d) + math.cos(d0) * math.cos(d) * math.cos(a - a0)
    xi = math.degrees(math.cos(d) * math.sin(a - a0) / cosc)
    eta = math.degrees((math.cos(d0) * math.sin(d) - math.sin(d0) * math.cos(d) * math.cos(a - a0)) / cosc)
    c, s = math.cos(ROT), math.sin(ROT)
    a11, a12, a21, a22 = CDELT[0] * c, -CDELT[1] * s, CDELT[0] * s, CDELT[1] * c
    det = a11 * a22 - a12 * a21
    dx = (a22 * xi - a12 * eta) / det
    dy = (-a21 * xi + a11 * eta) / det
    return CRPIX[0] + dx - 0.5, H - (CRPIX[1] + dy) + 0.5


def lookback_gyr(z, h0=70.0, om=0.3):
    """Light-travel time in billions of years, flat Lambda-CDM."""
    ol, n = 1 - om, 2000
    th = 977.8 / h0  # Hubble time in Gyr
    tot, prev = 0.0, None
    for i in range(n + 1):
        zz = z * i / n
        f = 1 / ((1 + zz) * math.sqrt(om * (1 + zz) ** 3 + ol))
        if prev is not None:
            tot += (f + prev) / 2 * z / n
        prev = f
    return th * tot


# Hand-written notes for the standout objects (by NED name).
CLUSTER_NOTE = None
CURATED = {
    'ABELL 3128': ('Abell 3128', 'cluster', 100,
                   'The galaxy cluster this image is named for: a few hundred galaxies held together by gravity, most of it from dark matter. Its light left about {t} ago.'),
    'SPT-CL J0330-5228': ('A second cluster, far behind', 'cluster', 98,
                          'By chance, another big cluster sits right behind Abell 3128. X-ray maps first showed it as a lump in Abell 3128 until astronomers found it was much farther away: its light left about {t} ago, around when the Sun formed.'),
    'DES J0330-5228:[NBL2016] A': ('Gravitational lens', 'lens', 96,
                                   'The far cluster\'s gravity bends light from a galaxy even farther behind it into arcs. That galaxy\'s light left about {t} ago.'),
    'ACT-CL J0329.8-5215': ('Distant cluster', 'cluster', 90, CLUSTER_NOTE),
    '[YWX2025] J0328-5246': ('Distant cluster', 'cluster', 90, CLUSTER_NOTE),
    '[YWX2025] J0328-5240': ('Distant cluster', 'cluster', 90, CLUSTER_NOTE),
}
FARTHEST_QSO = '[MMK2007] J032956.24-522625.5'


def main(ned_path, gaia_path, out_path):
    objs = []
    ned = list(csv.DictReader(open(ned_path)))
    for r in ned:
        x, y = sky2pix(float(r['ra']), float(r['dec']))
        if not (0 <= x < W and 0 <= y < H):
            continue
        name, kind = r['prefname'].strip(), r['prefphytype'].strip()
        z = float(r['z']) if r['z'] else None
        refs = int(r['n_crosref'] or 0)
        o = {'x': round(x), 'y': round(y), 'name': name}
        if name in CURATED:
            title, k, pri, note = CURATED[name]
            o.update(t=title, k=k, p=pri, d=note, v=round(lookback_gyr(z), 2))
        elif kind == 'QSO' and z:
            far = name == FARTHEST_QSO
            o.update(t='Quasar, the farthest here' if far else None, k='quasar', p=88 if far else 80, v=round(lookback_gyr(z), 2),
                     d='A giant black hole swallowing gas, shining brighter than a whole galaxy. Its light left about {t} ago, when the universe was about 2 billion years old.' if far else None)
        elif kind == 'SN':
            yr = re.search(r'SN ?(\d{4})', name)
            o.update(t='Supernova ' + name.replace('SN ', ''), k='sn', p=84, v=int(yr.group(1)) if yr else 0)
        elif kind == 'G' and z is not None and z > 0.002:
            t = lookback_gyr(z)
            named = re.match(r'(IC|NGC|ESO) ', name)
            k = 'member' if 0.05 <= z <= 0.072 else 'front' if z < 0.05 else 'behind'
            title = name.replace('- G ', '-G').replace('  ', ' ') if named else None
            o.update(t=title, k=k, p=(70 if named else 0) + min(refs, 40) * 0.5 + (5 if k == 'behind' and z > 0.3 else 0), d=None, v=round(t, 2))
        else:
            continue
        o['z'] = round(z, 4) if z else None
        objs.append(o)

    for r in csv.DictReader(open(gaia_path)):
        x, y = sky2pix(float(r['ra']), float(r['dec']))
        if not (0 <= x < W and 0 <= y < H):
            continue
        g = float(r['phot_g_mean_mag'])
        plx = float(r['parallax']) if r['parallax'] else 0
        poe = float(r['parallax_over_error']) if r['parallax_over_error'] else 0
        if not (plx > 0 and poe > 5) or g > 14:
            continue  # too faint, or no reliable distance (some are galaxies)
        ly = 3261.56 / plx
        teff = float(r['teff_gspphot']) if r['teff_gspphot'] else 0
        objs.append({'x': round(x), 'y': round(y), 'name': 'Gaia DR3 ' + r['source_id'], 't': None, 'd': None,
                     'k': 'star', 'p': 20 + (14 - g) * 5, 'v': round(ly), 'temp': round(teff, -2)})

    # Drop duplicate catalogue entries for the same thing (same kind within 40 px).
    objs.sort(key=lambda o: -o['p'])
    kept = []
    for o in objs:
        if any(k['k'] == o['k'] and abs(k['x'] - o['x']) < 40 and abs(k['y'] - o['y']) < 40 for k in kept):
            continue
        kept.append(o)

    KINDS = ['cluster', 'lens', 'quasar', 'sn', 'star', 'front', 'member', 'behind']
    rows = []
    for o in kept:
        row = [o['x'], o['y'], KINDS.index(o['k']), round(o['p'], 1), o['v'], o['name']]
        if o.get('temp'):
            row.append(o['temp'])
        elif o.get('t'):
            row += [o['t'], o['d']] if o.get('d') else [o['t']]
        rows.append(row)
    with open(out_path, 'w') as f:
        f.write('// Generated by dev/build-labels.py from NED (NASA/IPAC Extragalactic Database) and ESA Gaia DR3.\n')
        f.write('// [x, y, kind, priority, value, catalogue name, (title, note) or (star temperature K)], by priority.\n')
        f.write('// x/y: full-size image pixels. value: light-travel time in billions of years; for stars, light-years; for supernovae, year seen.\n')
        f.write('var LABEL_KINDS = ' + json.dumps(KINDS) + ';\n')
        f.write('var LABELS = [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n];\n')
    from collections import Counter
    print(len(rows), 'objects', Counter(KINDS[r[2]] for r in rows))


if __name__ == '__main__':
    main(*sys.argv[1:4])
