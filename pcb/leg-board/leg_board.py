"""
HEXLEG leg board v2: 30 x 20 mm, 2 layers, 1.6 mm. Slides into the card guides in the shoulder module.
The Mini-Fit Jr header J4 faces the back wall of the shoulder; the body cable plugs straight into it through a window.
Generates Gerber RS-274X + Excellon drill + BOM, ready to upload to PCBWay. Coordinates in mm, origin bottom-left,
seen from the top (component) side.

Nets
  +6V  : J4 upper left, servo header middle pins, C1+, R1
  GND  : J4 lower middle, servo header pins nearest the left of each group, C1-, D1 cathode (bottom pour)
  SIG1..3 : J4 upper middle, upper right, lower right -> coxa / femur / tibia header signal pins (bottom layer)
  J4 lower left is spare
"""
import os, math, zipfile, csv
from shapely.geometry import Point, LineString, box as sbox, Polygon
from shapely.ops import unary_union
from matplotlib.textpath import TextPath
from matplotlib.font_manager import FontProperties

OUT = os.path.abspath("gerbers_v2")
os.makedirs(OUT, exist_ok=True)
NAME = "hexleg_leg_board_v2"
W, H = 30.0, 20.0
EDGE_X_KEEPOUT = 1.5      # the card guides grip the left and right edges
EDGE_Y_KEEPOUT = 0.5
CLEAR = 0.3               # copper to copper clearance used for the pour (PCBWay standard is 0.15)
MASK_EXP = 0.05

# ---------------------------------------------------------------- parts
pads = []     # dict(net, x, y, shape, size, drill, layers)
def tht(net, x, y, d_pad, drill, square=False):
    """Adds a pad with a drilled hole, on both layers."""
    pads.append(dict(net=net, x=x, y=y, shape="rect" if square else "circle", size=(d_pad, d_pad), drill=drill, layers=("F", "B")))
def smd(net, x, y, w, h):
    """Adds a pad without a hole, on the top layer."""
    pads.append(dict(net=net, x=x, y=y, shape="rect", size=(w, h), drill=None, layers=("F",)))
vias = []
def via(net, x, y):
    """Adds a small plated hole that connects both layers."""
    vias.append(dict(net=net, x=x, y=y, d=0.8, drill=0.4))

# J4: Molex Mini-Fit Jr 5566-06A vertical header, 2 x 3, pitch 4.2, holes 1.4 (no pegs)
MF_P = 4.2
J4_C = (15.0, 6.0)
J4_COLS = [J4_C[0] - MF_P, J4_C[0], J4_C[0] + MF_P]
J4_ROWS = [J4_C[1] + MF_P / 2, J4_C[1] - MF_P / 2]          # upper row, lower row
J4_NETS = [["+6V", "SIG1", "SIG2"], ["SPARE", "GND", "SIG3"]]
J4_LABEL = [["6V", "S1", "S2"], ["NC", "G", "S3"]]
for r, y in enumerate(J4_ROWS):
    for c, x in enumerate(J4_COLS):
        tht(J4_NETS[r][c], x, y, 2.6, 1.4, square=(r == 0 and c == 0))
# J1..J3: right-angle 1x3 servo headers, pin order GND, +6V, SIG (brown, red, orange)
HDR_Y = 16.8
GROUP_X = [6.0, 15.0, 24.0]
for g, cx in enumerate(GROUP_X):
    for k, net in enumerate(["GND", "+6V", "SIG%d" % (g + 1)]):
        tht(net, cx + (k - 1) * 2.54, HDR_Y, 1.7, 1.0, square=(k == 0))
# C1: 330 uF / 10 V electrolytic, 6.3 mm, pitch 2.5
C1 = (4.8, 11.0)
tht("GND", C1[0] - 1.25, C1[1], 1.6, 0.8)
tht("+6V", C1[0] + 1.25, C1[1], 1.6, 0.8, square=True)
# R1 1k 0805, D1 LED 0805 (power indicator)
R1 = (25.0, 12.0); D1 = (25.0, 10.0)
smd("+6V", R1[0] - 0.95, R1[1], 1.0, 1.3); smd("LED", R1[0] + 0.95, R1[1], 1.0, 1.3)
smd("GND", D1[0] - 0.95, D1[1], 1.0, 1.3); smd("LED", D1[0] + 0.95, D1[1], 1.0, 1.3)   # cathode left
via("GND", 23.0, 9.0)

# ---------------------------------------------------------------- traces
traces = []   # dict(net, layer, w, pts)
def tr(net, layer, w, *pts):
    """Adds a trace of width w through the points. The layer is F for the top or B for the bottom."""
    traces.append(dict(net=net, layer=layer, w=w, pts=list(pts)))
# +6V on top
tr("+6V", "F", 1.5, (J4_COLS[0], J4_ROWS[0]), (J4_COLS[0], 14.5))
tr("+6V", "F", 1.5, (GROUP_X[0], 14.5), (GROUP_X[2], 14.5))
for cx in GROUP_X:
    tr("+6V", "F", 1.2, (cx, 14.5), (cx, HDR_Y))
tr("+6V", "F", 1.0, (C1[0] + 1.25, C1[1]), (J4_COLS[0], C1[1]))
tr("+6V", "F", 0.6, (R1[0] - 0.95, R1[1]), (R1[0] - 0.95, 14.5))
tr("LED", "F", 0.4, (R1[0] + 0.95, R1[1]), (D1[0] + 0.95, D1[1]))
tr("GND", "F", 0.4, (D1[0] - 0.95, D1[1]), (23.0, 9.0))
# signals on the bottom
tr("SIG1", "B", 0.5, (J4_COLS[1], J4_ROWS[0]), (13.3, 9.8), (GROUP_X[0] + 2.54, 14.56), (GROUP_X[0] + 2.54, HDR_Y))
tr("SIG2", "B", 0.5, (J4_COLS[2], J4_ROWS[0]), (J4_COLS[2], 10.0), (GROUP_X[1] + 2.54, 11.66), (GROUP_X[1] + 2.54, HDR_Y))
tr("SIG3", "B", 0.5, (J4_COLS[2], J4_ROWS[1]), (23.5, J4_ROWS[1]), (GROUP_X[2] + 2.54, J4_ROWS[1] + 3.04), (GROUP_X[2] + 2.54, HDR_Y))

# ---------------------------------------------------------------- geometry helpers
def pad_geom(p, grow=0.0):
    """Returns the shape of a pad, made larger by grow on every side."""
    w, h = p["size"]
    if p["shape"] == "circle":
        return Point(p["x"], p["y"]).buffer(w / 2 + grow, 32)
    return sbox(p["x"] - w / 2 - grow, p["y"] - h / 2 - grow, p["x"] + w / 2 + grow, p["y"] + h / 2 + grow)

def trace_geom(t, grow=0.0):
    """Returns the shape of a trace, made larger by grow on every side."""
    return LineString(t["pts"]).buffer(t["w"] / 2 + grow, 16)

def copper(layer, grow=0.0):
    """list of (net, geometry) on a layer"""
    out = [(p["net"], pad_geom(p, grow)) for p in pads if layer in p["layers"]]
    out += [(v["net"], Point(v["x"], v["y"]).buffer(v["d"] / 2 + grow, 24)) for v in vias]
    out += [(t["net"], trace_geom(t, grow)) for t in traces if t["layer"] == layer]
    return out

# bottom GND pour: everything not GND gets a clearance
area = sbox(EDGE_X_KEEPOUT, EDGE_Y_KEEPOUT, W - EDGE_X_KEEPOUT, H - EDGE_Y_KEEPOUT)
keep_out = unary_union([g for n, g in copper("B", CLEAR) if n != "GND"])
pour = area.difference(keep_out)
pour = pour.buffer(-0.1).buffer(0.1)          # drop slivers
if pour.geom_type == "Polygon":
    pour_polys = [pour]
else:
    pour_polys = [g for g in pour.geoms if g.area > 1.0]

# ---------------------------------------------------------------- design rule checks
def drc():
    """Returns the places where copper is too close to other copper or to the edge of the board."""
    problems = []
    for layer in ("F", "B"):
        items = copper(layer)
        if layer == "B":
            items += [("GND", g) for g in pour_polys]
        for i in range(len(items)):
            for j in range(i + 1, len(items)):
                (na, ga), (nb, gb) = items[i], items[j]
                if na != nb:
                    d = ga.distance(gb)
                    if d < 0.2:
                        problems.append((layer, na, nb, round(d, 3)))
    # board edge
    for layer in ("F", "B"):
        for n, g in copper(layer):
            minx, miny, maxx, maxy = g.bounds
            if minx < EDGE_X_KEEPOUT - 0.6 or maxx > W - EDGE_X_KEEPOUT + 0.6 or miny < 0.3 or maxy > H - 0.3:
                problems.append((layer, n, "edge", (round(minx, 2), round(maxx, 2))))
    return problems

# connectivity: every net must be one connected piece once both layers are joined through drilled holes
def connectivity():
    """Returns the number of loose pieces of every net. Each must be 1."""
    import itertools
    nets = sorted({p["net"] for p in pads} | {t["net"] for t in traces})
    report = {}
    for net in nets:
        shapes = []
        for layer in ("F", "B"):
            for n, g in copper(layer):
                if n == net:
                    shapes.append((layer, g))
            if layer == "B" and net == "GND":
                shapes += [("B", g) for g in pour_polys]
        holes = [Point(p["x"], p["y"]) for p in pads if p["net"] == net and p["drill"]] + \
                [Point(v["x"], v["y"]) for v in vias if v["net"] == net]
        # union-find over shapes
        parent = list(range(len(shapes)))
        def f(a):
            """Returns the first shape of the group that a shape belongs to."""
            while parent[a] != a:
                parent[a] = parent[parent[a]]; a = parent[a]
            return a
        for a, b in itertools.combinations(range(len(shapes)), 2):
            la, ga = shapes[a]; lb, gb = shapes[b]
            joined = (la == lb and ga.intersects(gb)) or (la != lb and any(ga.contains(h) and gb.contains(h) for h in holes))
            if joined:
                parent[f(a)] = f(b)
        report[net] = len({f(i) for i in range(len(shapes))})
    return report

# ---------------------------------------------------------------- gerber writer
def fmt(v):
    """Returns a length in mm as the whole number that a Gerber file needs."""
    return "%d" % round(v * 1e6)

class Gerber:
    """Collects the shapes of one layer, and writes them to a Gerber file."""
    def __init__(self, fname, func):
        """Opens the file. func says what the layer is for."""
        self.f = open(os.path.join(OUT, fname), "w")
        self.ap = {}
        self.body = []
        self.func = func
    def aperture(self, kind, *dims):
        """Returns the number of a drawing tool with this shape and size, and adds it when it is new."""
        key = (kind,) + tuple(round(d, 4) for d in dims)
        if key not in self.ap:
            self.ap[key] = 10 + len(self.ap)
        return self.ap[key]
    def flash(self, kind, x, y, *dims):
        """Draws one shape at a point, such as a pad."""
        self.body.append("D%d*" % self.aperture(kind, *dims))
        self.body.append("X%sY%sD03*" % (fmt(x), fmt(y)))
    def line(self, pts, w):
        """Draws a line of width w through the points."""
        self.body.append("D%d*" % self.aperture("C", w))
        self.body.append("X%sY%sD02*" % (fmt(pts[0][0]), fmt(pts[0][1])))
        for x, y in pts[1:]:
            self.body.append("X%sY%sD01*" % (fmt(x), fmt(y)))
    def region(self, ring, clear=False):
        """Fills the area inside a ring, or clears it."""
        self.body.append("%LPC*%" if clear else "%LPD*%")
        self.body.append("G36*")
        pts = list(ring.coords)
        self.body.append("X%sY%sD02*" % (fmt(pts[0][0]), fmt(pts[0][1])))
        for x, y in pts[1:]:
            self.body.append("X%sY%sD01*" % (fmt(x), fmt(y)))
        self.body.append("G37*")
        if clear:
            self.body.append("%LPD*%")
    def polygon(self, poly):
        """Fills a polygon, and clears the holes in it."""
        self.region(poly.exterior)
        for hole in poly.interiors:
            self.region(hole, clear=True)
    def close(self):
        """Writes everything to the file and closes it."""
        w = self.f.write
        w("%%TF.FileFunction,%s*%%\n" % self.func)
        w("%FSLAX46Y46*%\n%MOMM*%\n%LPD*%\nG01*\n")
        for key, num in self.ap.items():
            kind = key[0]
            if kind == "C":
                w("%%ADD%dC,%.4f*%%\n" % (num, key[1]))
            elif kind == "R":
                w("%%ADD%dR,%.4fX%.4f*%%\n" % (num, key[1], key[2]))
        w("\n".join(self.body) + "\n")
        w("M02*\n")
        self.f.close()

def flash_pad(g, p, grow=0.0):
    """Draws a pad on a layer, made larger by grow on every side."""
    w, h = p["size"]
    if p["shape"] == "circle":
        g.flash("C", p["x"], p["y"], w + 2 * grow)
    else:
        g.flash("R", p["x"], p["y"], w + 2 * grow, h + 2 * grow)

def text_polys(s, x, y, size, mirror=False, anchor="center"):
    """Returns the shapes of a text around x, y. mirror makes it readable from the back of the board."""
    tp = TextPath((0, 0), s, size=size, prop=FontProperties(family="DejaVu Sans", weight="bold"))
    polys = [Polygon(p) for p in tp.to_polygons() if len(p) > 2]
    # even-odd: outer shapes minus holes
    geom = None
    for p in polys:
        p = p.buffer(0)
        geom = p if geom is None else geom.symmetric_difference(p)
    minx, miny, maxx, maxy = geom.bounds
    dx = -(minx + maxx) / 2 if anchor == "center" else -minx
    from shapely.affinity import translate, scale
    geom = translate(geom, dx, -(miny + maxy) / 2)
    if mirror:
        geom = scale(geom, -1, 1, origin=(0, 0))
    geom = translate(geom, x, y)
    return [geom] if geom.geom_type == "Polygon" else list(geom.geoms)

# ---------------------------------------------------------------- write layers
def write_all():
    """Writes the Gerber files, the drill file and the parts list."""
    # copper
    for layer, ext, func in (("F", "GTL", "Copper,L1,Top"), ("B", "GBL", "Copper,L2,Bot")):
        g = Gerber("%s.%s" % (NAME, ext), func)
        if layer == "B":
            for poly in pour_polys:
                g.polygon(poly)
        for t in traces:
            if t["layer"] == layer:
                g.line(t["pts"], t["w"])
        for p in pads:
            if layer in p["layers"]:
                flash_pad(g, p)
        for v in vias:
            g.flash("C", v["x"], v["y"], v["d"])
        g.close()
    # solder mask (openings)
    for layer, ext, func in (("F", "GTS", "Soldermask,Top"), ("B", "GBS", "Soldermask,Bot")):
        g = Gerber("%s.%s" % (NAME, ext), func)
        for p in pads:
            if layer in p["layers"]:
                flash_pad(g, p, MASK_EXP)
        g.close()
    # silkscreen top
    g = Gerber("%s.GTO" % NAME, "Legend,Top")
    sw = 0.15
    bx0, bx1 = J4_C[0] - 6.4, J4_C[0] + 6.4
    by0, by1 = J4_C[1] - 4.8, J4_C[1] + 4.8
    g.line([(bx0, by0), (bx1, by0), (bx1, by1), (bx0, by1), (bx0, by0)], sw)
    circ = Point(*C1).buffer(3.15, 48).exterior
    g.line(list(circ.coords), sw)
    for poly in text_polys("+", C1[0] + 1.25, C1[1] + 2.0, 1.4):
        g.polygon(poly)
    for cx in GROUP_X:
        g.line([(cx - 3.9, 17.9), (cx + 3.9, 17.9), (cx + 3.9, 19.75), (cx - 3.9, 19.75), (cx - 3.9, 17.9)], sw)
    g.line([(D1[0] - 1.7, D1[1] - 0.9), (D1[0] - 1.7, D1[1] + 0.9)], 0.25)               # LED cathode bar
    g.close()
    # silkscreen bottom (mirrored text so it reads correctly from the back)
    g = Gerber("%s.GBO" % NAME, "Legend,Bot")
    labels = [("HEXLEG LEG v2", 15, 19.05, 1.0)]
    labels += [(nm, cx, 14.85, 0.85) for nm, cx in zip(("COXA", "FEMUR", "TIBIA"), GROUP_X)]
    labels += [("pins: SIG  +6V  GND", 15, 13.4, 0.85)]
    for r, y in enumerate(J4_ROWS):
        for c, x in enumerate(J4_COLS):
            labels.append((J4_LABEL[r][c], x, y + (2.05 if r == 0 else -2.05), 0.8))
    for txt, x, y, s_ in labels:
        for poly in text_polys(txt, x, y, s_, mirror=True):
            g.polygon(poly)
    g.close()
    # outline
    g = Gerber("%s.GKO" % NAME, "Profile,NP")
    g.line([(0, 0), (W, 0), (W, H), (0, H), (0, 0)], 0.1)
    g.close()
    # drill (Excellon, metric, all plated)
    tools = sorted({p["drill"] for p in pads if p["drill"]} | {v["drill"] for v in vias})
    with open(os.path.join(OUT, NAME + ".DRL"), "w") as f:
        f.write("M48\n; HEXLEG leg board v2, plated holes\nMETRIC,TZ\nFMAT,2\n")
        for i, d in enumerate(tools):
            f.write("T%dC%.3f\n" % (i + 1, d))
        f.write("G90\n%\nG05\n")
        for i, d in enumerate(tools):
            f.write("T%d\n" % (i + 1))
            for p in pads:
                if p["drill"] == d:
                    f.write("X%.3fY%.3f\n" % (p["x"], p["y"]))
            for v in vias:
                if v["drill"] == d:
                    f.write("X%.3fY%.3f\n" % (v["x"], v["y"]))
        f.write("T0\nM30\n")
    # BOM
    with open(os.path.join(OUT, "..", NAME + "_BOM.csv"), "w", newline="") as f:
        wr = csv.writer(f)
        wr.writerow(["Designator", "Qty", "Value", "Footprint", "Example part"])
        wr.writerow(["J1,J2,J3", 3, "1x3 male header, right angle", "2.54 mm THT", "any 2.54 mm right-angle pin header (cut to 3)"])
        wr.writerow(["J4", 1, "Molex Mini-Fit Jr 2x3 vertical header, no pegs", "4.20 mm THT, 1.4 mm holes", "Molex 5566-06A (39-28-1063)"])
        wr.writerow(["C1", 1, "330 uF 10 V low-ESR electrolytic", "radial 6.3 mm, 2.5 mm pitch", "Panasonic EEU-FR1A331 or similar"])
        wr.writerow(["R1", 1, "1 k", "0805", "any 0805 1 kOhm"])
        wr.writerow(["D1", 1, "LED green", "0805", "any 0805 green LED"])
        wr.writerow(["(body cable)", 1, "Mini-Fit Jr 2x3 receptacle housing + 5 female crimps", "", "Molex 5557-06R (39-01-2060) + 5556 terminals"])

if __name__ == "__main__":
    probs = drc()
    conn = connectivity()
    print("DRC problems:", probs if probs else "none")
    print("connectivity (pieces per net, should all be 1):", conn)
    write_all()
    with zipfile.ZipFile(os.path.join(OUT, "..", NAME + "_gerbers.zip"), "w", zipfile.ZIP_DEFLATED) as z:
        for fn in sorted(os.listdir(OUT)):
            z.write(os.path.join(OUT, fn), fn)
    print("written:", sorted(os.listdir(OUT)))
