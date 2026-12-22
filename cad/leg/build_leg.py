"""
Hexapod leg (one of six), parametric, for 3x MG996R. Builds every printable part, checks it and exports STL.

Run (bpy module, `pip install bpy`):
    BEARING=608 AXLE=press python3 build_leg.py <output_dir> [--no-render]
or  blender -b -P build_leg.py -- <output_dir>

Environment
    BEARING   608 (default, 22x8x7) or F623 (10x3x4 flanged)
    AXLE      press (default, printed press-fit axle pin) or bolt (M3 + nut). F623 is always bolt.
    AXLE_FIT  oversize of the 608 axle sleeve on diameter, mm (default 0.15 -> 8.15 mm)

Units: mm. Leg points along +X, pitch joints rotate about +Y, coxa joint about +Z.

Parts per leg
    shoulder         slot-in module: coxa servo pod, leg board bay, Mini-Fit window, dovetails into the body
    coxa             U-bracket on the coxa servo + pod holding the femur servo
    femur            U-bracket on the femur servo + pod holding the tibia servo (one solid piece)
    tibia_root       U-bracket on the tibia servo, socket for the tibia link
    tibia_link       long tibia with elbow and mini rail
    tibia_armor_L/R  bolt-on side plates, held by armor_pin (press fit)
    foot_spike / foot_pad / foot_tip_cap (TPU)   swappable feet
    joint_axle       axle for the idler (bearing) side of each joint
    servo_cover      screw-on cover over the pod servos
    test_servo_pod, body_slot_test   fit tests

Every hole is +0.3 mm on diameter (HOLE_COMP). No screws into plastic, no heat-set inserts: M3 bolts + captured nuts.
Measured servo data is near the top (SV_*, tabs, HORN_TOP, cable exit). Re-measure if you change servo or horn.
See docs/design-notes.md for why things are the way they are.
"""

import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
argv = [a for a in argv if not a.startswith("--")]
OUT = os.path.abspath(argv[0]) if argv else os.path.abspath("out")
os.makedirs(OUT, exist_ok=True)
RENDER = "--no-render" not in sys.argv

# ------------------------------------------------------------------ parameters
SV_X0, SV_X1 = -30.55, 10.15
# MG996R as measured: 40.6 x 20.2 case, underside of the tabs 28.7 mm above the bottom
SV_HW, SV_H = 20.2 / 2, 37.2
FL_Z0, FL_Z1 = 28.7, 31.2
FL_X0, FL_X1 = -37.5, 17.1
FL_HOLES = [(-34.6, 5.0), (-34.6, -5.0), (14.2, 5.0), (14.2, -5.0)]
CABLE_Z = (1.0, 13.0)
# MG996R cable: leaves the short end face on the SHAFT side, low down (measured: centre ~7 mm above the case bottom)
CABLE_SLOT_HW = 5.5 / 2 + 0.25   # strain relief is 5.5 wide (measured)
CABLE_STICK = 5.0         # how far the strain relief sticks out of the end face (measured)
RELIEF_ZC, RELIEF_H = 7.0, 4.5   # centre height above the case bottom (measured), height (assumed)
CABLE_BEND = 3.5          # extra room for the wire to turn the corner

# 3D-printing tolerance: added to the DIAMETER of every screw hole, head recess and nut trap
HOLE_COMP = 0.3

HORN_TOP, HORN_R, HORN_HOLE_R = 46.7, 12.5, 7.0      # measured: case bottom to top of horn 46.7, horn holes 7 mm from the axis
M3_CLEAR_R = (3.4 + HOLE_COMP) / 2                       # M3 clearance hole
M3_HEAD_R = (6.0 + HOLE_COMP) / 2                        # M3 socket/button head recess
M3_NUT_R = (5.5 + HOLE_COMP) / math.sqrt(3)              # hex circumradius of an M3 nut trap (5.5 mm across flats)
INSERT_R = 2.0                                           # heat-set insert: no extra, the insert melts in
SELF_TAP_R = 1.1                                         # M2.5 self-tapping screw, cable end of the tab
# Idler bearing, pressed into the idler plate. Choose with the BEARING environment variable:
#   BEARING=608   22 x 8 x 7 deep-groove bearing, printed axle sleeve through the inner ring (default)
#   BEARING=F623  10 x 3 x 4 flanged bearing, the M3 bolt is the axle, printed spacer under the bolt head
BEARING = os.environ.get("BEARING", "608").upper()
if BEARING == "F623":
    BRG_OD, BRG_ID, BRG_W = 10.0, 3.0, 4.0
    BRG_INNER_RING_R = 2.55
    BRG_FLANGE = (11.5, 1.0)                         # flange diameter, thickness (sits on the inside of the plate)
    BRG_LIP = False                                  # flange stops it from moving out, no lip needed
else:
    BRG_OD, BRG_ID, BRG_W = 22.0, 8.0, 7.0
    BRG_INNER_RING_R = 6.0                           # inner ring outer radius (approx.), only this may be clamped
    BRG_FLANGE = None
    BRG_LIP = True
BRG_POCKET_R = (BRG_OD + HOLE_COMP) / 2
INTEGRAL_AXLE = False     # v21 experiment (printed stub + sideways bracket), dropped
# 608: "press" = printed axle pin pressed into the pod (no screw), "bolt" = M3 bolt + nut like before
AXLE_MODE = os.environ.get("AXLE", "press") if BRG_LIP else "bolt"
AX_CB_D = 1.5                 # 8 mm sleeve continues this far into a counterbore in the pod
AX_SHANK_R = 2.5              # D-shaped press-fit shank behind it (5 mm, flat at 4.2)
AX_SHANK_FLAT = 1.7
BRG_LIP_R = BRG_INNER_RING_R + 0.3                   # retaining lip on the outside, clears the inner ring
AXLE_FIT = float(os.environ.get("AXLE_FIT", "0.15"))     # oversize on diameter for a snug fit in the inner ring (was -0.1: too loose)
AXLE_R = (BRG_ID + AXLE_FIT) / 2                     # printed axle sleeve through the inner ring (608 only)
AXLE_FLANGE_R = BRG_INNER_RING_R - 0.25

HALF_W   = 13.0     # half thickness of everything (leg is 26 mm "tall")
PLATE_H  = 3.5      # horn plate
PLATE_I  = BRG_W + (0.6 if BRG_LIP else 0.5)   # idler plate: bearing + retaining lip
ARM_GAP, ARM_T, BOSS_T, FRAME_T, CLR = 1.0, 4.0, 0.5, 6.0, 0.45   # 4 mm tray: room for the idler nut
CHAMFER  = 1.0

COXA_LEN, FEMUR_LEN, TIBIA_LEN = 77.5, 95.0, 225.0
WEB      = (31.5, 35.5)        # short yokes: the held servo has its shaft at the outer end of its pod
WEB_COXA = WEB                 # the coxa servo now sits in a pod in the shoulder module

# link / socket interface
LINK_HY, LINK_Z = 7.0, (-9.0, 6.0)
RAIL_TOP = 10.0
SOCK_IN_Y, SOCK_IN_Z = 7.3, (-9.3, 10.4)
SOCK_HY, SOCK_L, SOCK_FLOOR = 10.5, 18.0, 1.5
CLAMP_AT = (6.0, 14.0)
RAIL_PITCH, RAIL_SLOT = 6.0, 3.0

IDLER_OUT = -(ARM_GAP + ARM_T + BOSS_T + PLATE_I)
HORN_OUT = HORN_TOP + PLATE_H
OFF = (IDLER_OUT + HORN_OUT) / 2
A_HORN = (HORN_TOP - OFF, HORN_OUT - OFF)
A_IDLER = (IDLER_OUT - OFF, IDLER_OUT + PLATE_I - OFF)
A_TRAY = (-ARM_GAP - ARM_T - OFF, -ARM_GAP - OFF)
A_BOSS = (A_TRAY[0] - BOSS_T, A_TRAY[0])
A_FRAME = (FL_Z0 - FRAME_T - OFF, FL_Z0 - OFF)
COVER_TOP = A_HORN[0] - 4.0 - 0.5     # just under the horn

# Pod frame: servo shaft on the pod axis, shaft end of the case towards +X (outer end),
# long end of the case pointing back into the segment that holds it (J.X = S.x).
# M3 nuts for the tab bolts: slid in from inside the servo pocket, held by the servo case
NUT_AF, NUT_T = 5.5 + HOLE_COMP, 2.5 + HOLE_COMP     # measured nuts: 2.5 thick
IDLER_NUT_DEPTH = NUT_T + 0.7                          # idler nut sits deeper, M3x12 ends inside the pocket
NUT_CORNER = NUT_AF / math.sqrt(3)
NUT_Y = (FL_Z0 - FRAME_T - OFF - 0.6 - NUT_T, FL_Z0 - FRAME_T - OFF - 0.6)   # just under the frame
CH_X0 = FL_HOLES[2][0] + NUT_CORNER + 0.45           # cable drop channel starts behind the shaft-end nut
RELIEF_Y0 = RELIEF_ZC - RELIEF_H / 2 - OFF             # bottom of the strain relief in the pod frame
# the low cable exit passes where the shaft-end nut on the duct side would sit, so that corner gets no bolt:
# 3 tab bolts per servo (2 at the long end, 1 at the shaft end)
TAB_BOLTS = [h for h in FL_HOLES if not (h[0] > 0 and h[1] < 0)]
CH_X1 = CH_X0 + 3.6                                  # connector drops through on its 2.7 mm side
SLOT_X1 = CH_X1
CR_X0, CR_X1 = FL_X0 - 3.0, CH_X1 + 2.5
BLOCK_X0 = CR_X0
CAV_X = (SV_X0 - CLR, SV_X1 + CLR)
CAV_HW = SV_HW + CLR
CONNECTOR_W, CONNECTOR_H, CABLE_T = 7.7, 2.7, 1.2
DUCT_W = CONNECTOR_W + HOLE_COMP + 0.6
DUCT_H = CONNECTOR_H + CABLE_T + HOLE_COMP + 1.2
GROOVE_Y = DUCT_W / 2
SPINE_Y = GROOVE_Y + 1.7
DUCT_FLOOR = 1.6          # closed tunnels with a solid floor (no push-in slot, no thin lips)
SPINE_Z = (-HALF_W - DUCT_H - DUCT_FLOOR - 0.6 + 0.5, -HALF_W + 0.5)

SEG = 64

# derived lengths
ROOT_MOUTH = WEB[1] + SOCK_FLOOR + SOCK_L                 # where the link leaves femur/tibia root
LINK0 = WEB[1] + SOCK_FLOOR                               # link start in root frame
KNEE_MOUTH = CR_X0 - SOCK_L - SOCK_FLOOR                  # in pod frame
FEMUR_LINK_L = FEMUR_LEN + CR_X0 - SOCK_FLOOR - LINK0
# tibia link: straight upper part, an elbow towards the body, then a gently curved lower part
TIBIA_UPPER = 103.0        # straight, measured from the tibia root end
ELBOW_R, ELBOW_DEG = 32.0, 16.0
LOWER_R, LOWER_DEG = 300.0, 5.0
TIBIA_LOWER_STRAIGHT = 22.0   # straight end that goes into the foot socket

# ------------------------------------------------------------------ helpers
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
for me in list(bpy.data.meshes):
    bpy.data.meshes.remove(me)
_enum = bpy.types.BooleanModifier.bl_rna.properties["solver"].enum_items.keys()
SOLVER = "MANIFOLD" if "MANIFOLD" in _enum else "EXACT"


def link_ob(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def mesh_obj(name, bm):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return link_ob(bpy.data.objects.new(name, me))


def hull(name, pts):
    bm = bmesh.new()
    for p in pts:
        bm.verts.new(Vector(p))
    res = bmesh.ops.convex_hull(bm, input=bm.verts[:], use_existing_faces=False)
    junk = list({g for g in res["geom_interior"] + res["geom_unused"] if isinstance(g, bmesh.types.BMVert)})
    if junk:
        bmesh.ops.delete(bm, geom=junk, context="VERTS")
    bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(0.5), verts=bm.verts[:], edges=bm.edges[:])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return mesh_obj(name, bm)


def box(name, x, y, z):
    return hull(name, [(a, b, c) for a in x for b in y for c in z])


def circle(axis, c, r, a, seg=SEG, rot=0.0):
    pts = []
    for i in range(seg):
        t = 2 * math.pi * i / seg + rot
        u, v = r * math.cos(t), r * math.sin(t)
        if axis == "Y":
            pts.append((c[0] + u, a, c[2] + v))
        elif axis == "Z":
            pts.append((c[0] + u, c[1] + v, a))
        else:
            pts.append((a, c[1] + u, c[2] + v))
    return pts


def dcircle(axis, r, a, flat, seg=64):
    """circle with one side cut flat at x = flat"""
    return [(min(p[0], flat),) + tuple(p[1:]) for p in circle(axis, (0, 0, 0), r, a, seg)]


def cyl(name, axis, c, r, a0, a1, seg=SEG, rot=0.0):
    return hull(name, circle(axis, c, r, a0, seg, rot) + circle(axis, c, r, a1, seg, rot))


def stadium(name, axis, c0, c1, r, a0, a1):
    return hull(name, circle(axis, c0, r, a0) + circle(axis, c0, r, a1) + circle(axis, c1, r, a0) + circle(axis, c1, r, a1))


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    bpy.data.meshes.remove(old)


def boolean(target, tools, op):
    for t in tools:
        m = target.modifiers.new("b", "BOOLEAN")
        m.operation, m.object, m.solver = op, t, SOLVER
        apply_mods(target)
        bpy.data.objects.remove(t, do_unlink=True)
    return target


def union(name, objs):
    objs[0].name = name
    return boolean(objs[0], objs[1:], "UNION")


def bevel(ob, w=CHAMFER, seg=1, angle=35):
    m = ob.modifiers.new("bev", "BEVEL")
    m.width, m.segments, m.limit_method = w, seg, "ANGLE"
    m.angle_limit = math.radians(angle)
    m.use_clamp_overlap = True
    apply_mods(ob)
    return ob


def move(objs, v):
    for o in (objs if isinstance(objs, list) else [objs]):
        o.data.transform(Matrix.Translation(Vector(v)))
    return objs


def P(axis, x, a, w):
    return (x, a, w) if axis == "Y" else (x, w, a)


def capped(name, x0, x1, y0, y1, z=HALF_W, R=10.0):
    """box with its top-distal edge rounded"""
    pts = []
    for y in (y0, y1):
        pts += [(x0, y, -z), (x0, y, z), (x1, y, -z)]
        for k in range(2):
            t = math.pi / 2 * k
            pts.append((x1 - R + R * math.cos(t), y, z - R + R * math.sin(t)))
    return hull(name, pts)


# ------------------------------------------------------------------ shared features
LOBE_R, CAP_R, CAP_T = 15.5, 13.0, 2.5


def yoke(axis, web, hw):
    parts = []
    for i, (a0, a1) in enumerate((A_HORN, A_IDLER)):
        pts = []
        for i_ in range(6):
            t = 2 * math.pi * i_ / 6
            for a in (a0, a1):
                pts.append(P(axis, LOBE_R * math.cos(t), a, LOBE_R * math.sin(t)))
        pts += [P(axis, web[1], a, w) for a in (a0, a1) for w in (-hw, hw)]
        parts.append(hull(f"plate{i}", pts))
    parts.append(hull("web", [P(axis, x, a, w) for x in web for a in (A_IDLER[0], A_HORN[1]) for w in (-hw, hw)]))
    for i in range(len(parts) - 1):
        bevel(parts[i], 1.2, 1)
    # knuckle caps over the horn and the bearing
    for a0, a1 in ((A_HORN[1] - 0.5, A_HORN[1] + CAP_T), (A_IDLER[0] - CAP_T, A_IDLER[0] + 0.5)):
        c = cyl("cap", axis, (0, 0, 0), CAP_R, a0, a1, 6, math.pi / 6)
        bevel(c, 0.9, 1)
        parts.append(c)
    return parts


def yoke_cuts(axis, web, hw):
    c = [cyl("hc", axis, (0, 0, 0), 4.5, A_HORN[0] - 1, A_HORN[1] + CAP_T + 1)]
    for k in range(4):
        t = math.radians(45 + 90 * k)
        cc = P(axis, HORN_HOLE_R * math.cos(t), 0, HORN_HOLE_R * math.sin(t))
        c.append(cyl("hh", axis, cc, M3_CLEAR_R, A_HORN[0] - 1, A_HORN[1] + CAP_T + 1, 24))
        c.append(cyl("hk", axis, cc, M3_HEAD_R, A_HORN[1] - 1.5, A_HORN[1] + CAP_T + 1, 32))
    if BRG_LIP:
        c.append(cyl("brg", axis, (0, 0, 0), BRG_POCKET_R, A_IDLER[1] - BRG_W, A_IDLER[1] + 1, 96))
        c.append(cyl("lip", axis, (0, 0, 0), BRG_LIP_R, A_IDLER[0] - CAP_T - 1, A_IDLER[1] - BRG_W + 0.01, 64))
        if INTEGRAL_AXLE:
            # open the seat towards -X so the bracket slides sideways over the bearing; the lip stays on the +X half
            lo, hi = A_IDLER[1] - BRG_W, A_IDLER[1] + 1
            c.append(hull("cslot", [P(axis, x, a, w) for x in (-LOBE_R - CAP_R - 2.0, 0.0) for a in (lo, hi) for w in (-BRG_POCKET_R, BRG_POCKET_R)]))
            lo2 = A_IDLER[0] - CAP_T - 1
            c.append(hull("lslot", [P(axis, x, a, w) for x in (-LOBE_R - CAP_R - 2.0, 0.0) for a in (lo2, lo + 0.01) for w in (-BRG_LIP_R, BRG_LIP_R)]))
    else:
        c.append(cyl("brg", axis, (0, 0, 0), BRG_POCKET_R, A_IDLER[0] - CAP_T - 1, A_IDLER[1] + 1, 64))
        c.append(cyl("brf", axis, (0, 0, 0), (BRG_FLANGE[0] + HOLE_COMP) / 2 + 0.1, A_IDLER[1] - BRG_FLANGE[1], A_IDLER[1] + 1, 64))
    # decorative ring groove in each cap
    for face, sg in ((A_HORN[1] + CAP_T, 1), (A_IDLER[0] - CAP_T, -1)):
        lo, hi = sorted((face - sg * 0.7, face + sg * 1.0))
        ring = cyl("ring", axis, (0, 0, 0), 11.2, lo, hi, 6, math.pi / 6)
        boolean(ring, [cyl("rin", axis, (0, 0, 0), 10.0, lo - 1, hi + 1, 6, math.pi / 6)], "DIFFERENCE")
        c.append(ring)
    return c
    # (old lightening slots removed)
    # lightening slots in both plates
    slot_r = min(4.5, hw - 6.0)
    x_a, x_b = HORN_HOLE_R + M3_HEAD_R + 4 + slot_r, web[0] - 5 - slot_r
    for a0, a1 in ((A_HORN, A_IDLER) if x_b > x_a + 4 else ()):
        pts = []
        for xc in (x_a, x_b):
            for i_ in range(32):
                t = 2 * math.pi * i_ / 32
                for a in (a0 - 1, a1 + 1):
                    pts.append(P(axis, xc + slot_r * math.cos(t), a, slot_r * math.sin(t)))
        s = hull("ps", pts)
        bevel(s, 0.6)
        c.append(s)
    return c


def socket_solid(x0, x1):
    s = box("sock", (x0, x1), (-SOCK_HY, SOCK_HY), (-HALF_W, HALF_W))
    return bevel(s)


def socket_cuts(mouth, sign):
    """sign=+1: link goes towards +X from the mouth... i.e. bottom at mouth - sign*SOCK_L"""
    bottom = mouth - sign * SOCK_L
    lo, hi = sorted((mouth + sign * 1.0, bottom))
    c = [box("sin", (lo, hi), (-SOCK_IN_Y, SOCK_IN_Y), SOCK_IN_Z)]
    for d in CLAMP_AT:
        x = mouth - sign * d
        c.append(cyl("cl", "Y", (x, 0, 0), M3_CLEAR_R, -SOCK_HY - 1, SOCK_HY + 1, 24))
        c.append(cyl("hd", "Y", (x, 0, 0), M3_HEAD_R + 0.2, SOCK_HY - 1.3, SOCK_HY + 1, 32))
        c.append(cyl("nut", "Y", (x, 0, 0), M3_NUT_R, -SOCK_HY - 1, -SOCK_HY + 2.4, 6, math.pi / 6))
    return c


def pod(with_socket):
    """servo pod in its own joint frame: servo long end towards +X"""
    sol = [capped("podA", BLOCK_X0, CR_X1, A_TRAY[0], A_FRAME[0]),
           capped("podF", CR_X0, CR_X1, A_FRAME[0], A_FRAME[1])]
    for s in sol:
        bevel(s, 1.4, 1)
    sol.append(cyl("boss", "Y", (0, 0, 0), BRG_INNER_RING_R - 0.1, A_BOSS[0], A_BOSS[1] + 0.5, 48))
    if INTEGRAL_AXLE:
        # printed axle: the 608 inner ring is pressed on, flush with the outside of the bearing
        L = BRG_W - 0.2
        stub = hull("stub", circle("Y", (0, 0, 0), AXLE_R, A_BOSS[0] + 0.5, 64) + circle("Y", (0, 0, 0), AXLE_R, A_BOSS[0] - L + 0.6, 64)
                    + circle("Y", (0, 0, 0), AXLE_R - 0.5, A_BOSS[0] - L, 64))
        sol.append(stub)
    x_sp0 = (KNEE_MOUTH if with_socket else CR_X0)
    sp = box("spine", (x_sp0, CH_X0), (-SPINE_Y, SPINE_Y), (SPINE_Z[0], SPINE_Z[1] + 0.5))
    sol.append(bevel(sp))
    if with_socket:
        sol.append(socket_solid(KNEE_MOUTH, CR_X0 + 0.5))
    cuts = [
        box("cav", CAV_X, (A_TRAY[1], A_FRAME[1] + 1), (-CAV_HW, CAV_HW)),
        # strain relief slot at tab height, then a drop channel behind the bolts down to the duct
        # strain relief slides down this slot with the servo and ends up low; the cable turns into the drop channel
        box("relief", (CAV_X[1] - 0.5, CH_X1), (RELIEF_Y0 - 0.4, A_FRAME[1] + 1), (-CABLE_SLOT_HW, CABLE_SLOT_HW)),
        box("drop", (CH_X0, CH_X1), (min(-GROOVE_Y, RELIEF_Y0 - 0.4), A_FRAME[1] + 1), (SPINE_Z[0] + DUCT_FLOOR, GROOVE_Y)),
        box("groove", (x_sp0 - 1, CH_X1), (-GROOVE_Y, GROOVE_Y), (SPINE_Z[0] + DUCT_FLOOR, SPINE_Z[1] - 0.6)),
        # idler bolt: M3 through the bearing and the boss into a nut dropped in from the servo pocket
    ]
    if AXLE_MODE == "press":
        # counterbore for the 8 mm sleeve, then a through D-hole for the press-fit shank (push it out from the servo pocket)
        cuts += [
            cyl("axcb", "Y", (0, 0, 0), AXLE_R + 0.2, A_BOSS[0] - 1, A_BOSS[0] + AX_CB_D, 64),
            hull("axd", dcircle("Y", AX_SHANK_R + HOLE_COMP / 2, A_BOSS[0] + AX_CB_D - 0.01, AX_SHANK_FLAT + HOLE_COMP / 2)
                 + dcircle("Y", AX_SHANK_R + HOLE_COMP / 2, A_TRAY[1] + 0.01, AX_SHANK_FLAT + HOLE_COMP / 2)),
        ]
    else:
        cuts += [
            cyl("idh", "Y", (0, 0, 0), M3_CLEAR_R, A_BOSS[0] - 1, A_TRAY[1] + 0.01, 32),
            cyl("idn", "Y", (0, 0, 0), NUT_CORNER, A_TRAY[1] - IDLER_NUT_DEPTH, A_TRAY[1] + 0.01, 6, math.pi / 6),
    ]
    for hx, hy in TAB_BOLTS:
        cuts.append(cyl("fh", "Y", (hx, 0, hy), M3_CLEAR_R, NUT_Y[0] - 4.0, A_FRAME[1] + 1, 32))
        if hx > 0:
            # shaft end: nut slides in from the outside face after the servo is in (the cable passes here first)
            cuts.append(box("nut", (hx - NUT_AF / 2, hx + NUT_AF / 2), NUT_Y, (hy - NUT_CORNER - 0.1, HALF_W + 1.0)))
        else:
            # long end: nut drops in from inside the empty servo pocket, the servo case then keeps it there
            cuts.append(box("nut", (hx - NUT_CORNER - 0.1, CAV_X[0] + 0.3), NUT_Y, (hy - NUT_AF / 2, hy + NUT_AF / 2)))
    # open window under the cable corner: the connector exits the slot straight down and is fed into the duct
    if with_socket:
        cuts += socket_cuts(KNEE_MOUTH, -1)
        cuts.append(box("cvr", (CR_X0 - 0.4, CR_X0 + 1.0), (A_FRAME[1], SOCK_HY + 1), (-HALF_W - 1, HALF_W + 1)))
    return sol, cuts


CORNER_WIN_L = 24.0      # length of the open window under the cable corner (connector ~14 mm long + room to tilt)
COVER_BOSS_R = 3.6
M25_CLEAR_R = (2.5 + HOLE_COMP) / 2
M25_HEAD_R = (4.5 + HOLE_COMP) / 2


def build_cover():
    outer = capped("servo_cover", CR_X0, CR_X1, A_FRAME[1] + 0.1, COVER_TOP)
    bevel(outer)
    inner = box("ci", (CR_X0 + 1.6, CR_X1 - 1.6), (A_FRAME[1] - 1, COVER_TOP - 1.6), (-HALF_W + 2.0, HALF_W - 2.0))
    hole = cyl("ch", "Y", (0, 0, 0), 7.5, COVER_TOP - 3, COVER_TOP + 1)
    boolean(outer, [inner, hole], "DIFFERENCE")
    # screw bosses: the servo tab screws go through the cover, so it clamps the tabs (no clips)
    tab_top = FL_Z1 - OFF
    bosses, holes = [], []
    for hx, hy in TAB_BOLTS:
        shaft_end = hx > 0
        bosses.append(cyl("cb", "Y", (hx, 0, hy), COVER_BOSS_R, tab_top + 0.1, COVER_TOP - 1.0, 32))
        holes.append(cyl("cbh", "Y", (hx, 0, hy), M3_CLEAR_R, tab_top - 1, COVER_TOP + 1, 24))
        holes.append(cyl("cbk", "Y", (hx, 0, hy), M3_HEAD_R, COVER_TOP - 1.2, COVER_TOP + 1, 32))
    boolean(outer, bosses, "UNION")
    boolean(outer, holes, "DIFFERENCE")
    # decorative vents
    vents = [box("v", (x, x + 2.0), (COVER_TOP - 2.5, COVER_TOP + 1), (-6.5, 6.5)) for x in (-35.0, -31.0, -27.0)]
    return boolean(outer, vents, "DIFFERENCE")


def build_root(name):
    sol = yoke("Y", WEB, HALF_W)
    # taper from the full-width web down to the tibia's own profile at the mouth
    w, zt, zb, ct, cb = T_HALF + 0.6, RAIL_TOP + 0.6, T_ZB_KNEE - 0.6, 2.6, 5.6
    octo = [(-w, zt - ct), (-w + ct, zt), (w - ct, zt), (w, zt - ct), (w, zb + cb), (w - cb, zb), (-w + cb, zb), (-w, zb + cb)]
    pts = [(WEB[0] + 1.0, y, z) for y in (A_IDLER[0] + 0.5, A_HORN[1] - 0.5) for z in (-HALF_W, HALF_W)]
    pts += [(ROOT_MOUTH, y, z) for (y, z) in octo]
    pts += [(ROOT_MOUTH - 6.0, y * 1.08, z * 1.04) for (y, z) in octo]
    taper = hull("taper", pts)
    bevel(taper, 1.2, 1)
    web = sol.pop(2)
    ob = union(name, [web, taper])
    bevel(ob, 1.2, 1)
    boolean(ob, sol, "UNION")
    cuts = yoke_cuts("Y", WEB, HALF_W) + socket_cuts(ROOT_MOUTH, 1)
    for d in CLAMP_AT:                     # deep counterbores through the taper
        x = ROOT_MOUTH - d
        cuts.append(cyl("hd2", "Y", (x, 0, 0), M3_HEAD_R + 0.2, SOCK_HY - 1.3, 32.0, 32))
        cuts.append(cyl("nt2", "Y", (x, 0, 0), M3_NUT_R, -32.0, -SOCK_HY + 2.4, 6, math.pi / 6))
    # cable passage from the link groove through the web
    cuts.append(box("pass", (WEB[0] - 2, LINK0 + 1), (-GROOVE_Y, GROOVE_Y), (LINK_Z[0] + 1.0, LINK_Z[0] + 4.5)))
    return boolean(ob, cuts, "DIFFERENCE")


def build_coxa():
    sol = yoke("Z", WEB_COXA, HALF_W)
    x_cr = COXA_LEN + CR_X0
    pts = [(WEB_COXA[0], y, z) for y in (-HALF_W, HALF_W) for z in (A_IDLER[0], A_HORN[1])]
    pts += [(x_cr + 0.5, y, z) for y in (A_TRAY[0], A_FRAME[1]) for z in (-HALF_W, HALF_W)]
    sol.append(hull("beam", pts))
    ob = union("coxa", sol)
    bevel(ob)
    psol, pcuts = pod(False)
    move(psol + pcuts, (COXA_LEN, 0, 0))
    sp = box("spine2", (WEB_COXA[0], x_cr + 1), (-SPINE_Y, SPINE_Y), (SPINE_Z[0], SPINE_Z[1] + 0.5))
    bevel(sp)
    boolean(ob, psol + [sp], "UNION")
    cuts = yoke_cuts("Z", WEB_COXA, HALF_W) + pcuts
    cuts.append(box("g2", (WEB_COXA[0] - 1, x_cr + 2), (-GROOVE_Y, GROOVE_Y), (SPINE_Z[0] + DUCT_FLOOR, SPINE_Z[1] - 0.6)))
    return boolean(ob, cuts, "DIFFERENCE")


def build_knee():
    sol, cuts = pod(True)
    ob = union("knee_pod", sol)
    return boolean(ob, cuts, "DIFFERENCE")


# ------------------------------------------------------------------ swept shapes (curved links, feet)
def superellipse(a, b, n, N=48, zc=0.0):
    pts = []
    for i in range(N):
        t = 2 * math.pi * i / N
        c, s = math.cos(t), math.sin(t)
        pts.append((a * math.copysign(abs(c) ** (2 / n), c), zc + b * math.copysign(abs(s) ** (2 / n), s)))
    return pts


class Path:
    """straight s0, arc of radius R over angle th bending towards -Z, then straight. Plane XZ."""

    def __init__(self, s0, R, th):
        self.s0, self.R, self.th = s0, R, th
        self.s1 = s0 + R * th

    def frame(self, s):
        if s <= self.s0 or self.th == 0:
            p, u = Vector((s, 0, 0)), 0.0
        elif s <= self.s1:
            u = (s - self.s0) / self.R
            p = Vector((self.s0 + self.R * math.sin(u), 0, -self.R + self.R * math.cos(u)))
        else:
            u = self.th
            pe = Vector((self.s0 + self.R * math.sin(u), 0, -self.R + self.R * math.cos(u)))
            p = pe + (s - self.s1) * Vector((math.cos(u), 0, -math.sin(u)))
        t = Vector((math.cos(u), 0, -math.sin(u)))
        n = Vector((math.sin(u), 0, math.cos(u)))
        return p, t, n

    def matrix(self, s):
        p, t, n = self.frame(s)
        M = Matrix.Identity(4)
        for i in range(3):
            M[i][0], M[i][1], M[i][2], M[i][3] = t[i], (0, 1, 0)[i], n[i], p[i]
        return M


class PiecePath(Path):
    """chain of ('line', length) and ('arc', radius, angle_rad) pieces, arcs bend towards -Z"""

    def __init__(self, pieces):
        self.pieces = []
        p, u, s = Vector((0, 0, 0)), 0.0, 0.0
        for pc in pieces:
            L = pc[1] if pc[0] == "line" else pc[1] * pc[2]
            self.pieces.append((s, L, pc, p.copy(), u))
            if pc[0] == "line":
                p = p + L * Vector((math.cos(u), 0, -math.sin(u)))
            else:
                R, th = pc[1], pc[2]
                c = p + R * Vector((-math.sin(u), 0, -math.cos(u)))   # centre of curvature
                p = c + R * Vector((math.sin(u + th), 0, math.cos(u + th)))
                u += th
            s += L
        self.length = s
        self.end = (p, u)

    def frame(self, s):
        if s < 0:
            s0, L, pc, p0, u = self.pieces[0]
            p = p0 + s * Vector((math.cos(u), 0, -math.sin(u)))
        elif s >= self.length:
            p0, u = self.end
            p = p0 + (s - self.length) * Vector((math.cos(u), 0, -math.sin(u)))
        else:
            for s0, L, pc, p0, u0 in self.pieces:
                if s0 <= s <= s0 + L:
                    break
            d = s - s0
            if pc[0] == "line":
                u = u0
                p = p0 + d * Vector((math.cos(u), 0, -math.sin(u)))
            else:
                R = pc[1]
                c = p0 + R * Vector((-math.sin(u0), 0, -math.cos(u0)))
                u = u0 + d / R
                p = c + R * Vector((math.sin(u), 0, math.cos(u)))
        return p, Vector((math.cos(u), 0, -math.sin(u))), Vector((math.sin(u), 0, math.cos(u)))


def sweep(name, path, stations):
    """stations: list of (s, [(y,z),...]) with equal point counts; capped at both ends"""
    bm = bmesh.new()
    rings = []
    for s, sec in stations:
        p, t, n = path.frame(s)
        rings.append([bm.verts.new(p + y * Vector((0, 1, 0)) + z * n) for (y, z) in sec])
    N = len(rings[0])
    for r0, r1 in zip(rings, rings[1:]):
        for i in range(N):
            bm.faces.new((r0[i], r0[(i + 1) % N], r1[(i + 1) % N], r1[i]))
    bm.faces.new(rings[0][::-1])
    bm.faces.new(rings[-1])
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return mesh_obj(name, bm)


def samples(a, b, step=1.5):
    n = max(2, int(math.ceil((b - a) / step)) + 1)
    return [a + (b - a) * i / (n - 1) for i in range(n)]


def box_at(name, M, x, y, z):
    o = box(name, x, y, z)
    o.data.transform(M)
    return o


def cyl_y_at(name, M, r, y0, y1, seg=24, rot=0.0):
    o = cyl(name, "Y", (0, 0, 0), r, y0, y1, seg, rot)
    o.data.transform(M)
    return o


LINK_SEC = superellipse(LINK_HY, (LINK_Z[1] - LINK_Z[0]) / 2, 7, 48, (LINK_Z[1] + LINK_Z[0]) / 2)
NECK_SEC = [(-4.5, LINK_Z[1] - 0.4), (4.5, LINK_Z[1] - 0.4), (4.5, 7.2), (-4.5, 7.2)]
HEAD_SEC = [(-4.5, 7.2), (4.5, 7.2), (6.35, 8.6), (6.35, 9.5), (5.85, RAIL_TOP), (-5.85, RAIL_TOP), (-6.35, 9.5), (-6.35, 8.6)]


def build_link(name, L, path):
    ss = samples(0, L, 1.2)
    body = sweep(name, path, [(s, LINK_SEC) for s in ss])
    neck = sweep("neck", path, [(s, NECK_SEC) for s in samples(0.6, L - 0.6, 1.2)])
    head = sweep("head", path, [(s, HEAD_SEC) for s in samples(0.6, L - 0.6, 1.2)])
    boolean(body, [neck, head], "UNION")
    cuts = []
    s = 3.0
    while s + RAIL_SLOT < L - 2.0:
        cuts.append(box_at("rs", path.matrix(s + RAIL_SLOT / 2), (-RAIL_SLOT / 2, RAIL_SLOT / 2), (-7.5, 7.5), (7.2, RAIL_TOP + 1.5)))
        s += RAIL_PITCH
    gsec = [(-GROOVE_Y, LINK_Z[0] + 1.0), (GROOVE_Y, LINK_Z[0] + 1.0), (GROOVE_Y, LINK_Z[0] + 4.5), (-GROOVE_Y, LINK_Z[0] + 4.5)]
    ssec = [(-1.9, LINK_Z[0] - 0.6), (1.9, LINK_Z[0] - 0.6), (1.9, LINK_Z[0] + 1.05), (-1.9, LINK_Z[0] + 1.05)]
    cuts.append(sweep("lg", path, [(s, gsec) for s in samples(-1, L + 1, 1.2)]))
    cuts.append(sweep("ls", path, [(s, ssec) for s in samples(-1, L + 1, 1.2)]))
    for d in CLAMP_AT:
        for s in (SOCK_L - d, L - SOCK_L + d):
            cuts.append(cyl_y_at("lh", path.matrix(s), M3_CLEAR_R, -LINK_HY - 1, LINK_HY + 1))
    return boolean(body, cuts, "DIFFERENCE")


# ------------------------------------------------------------------ armoured tibia link
T_END, T_TR = 18.0, 5.0          # standard section inside the sockets, then a flare
T_HALF = 10.0                     # half width of the armoured core (flat sides for the plates)
T_ZB_KNEE, T_ZB_FOOT = -17.5, -13.0
PLATE_T = 2.4
PLATE_TOP = 8.5


def _smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def core_param(s, L):
    d = min(s, L - s)
    f = _smooth((d - T_END) / T_TR)
    zb_mid = T_ZB_KNEE + (T_ZB_FOOT - T_ZB_KNEE) * max(0.0, min(1.0, s / L))
    w = LINK_HY + f * (T_HALF - LINK_HY)
    zt = LINK_Z[1]
    zb = LINK_Z[0] + f * (zb_mid - LINK_Z[0])
    ct = 1.0 + f * 1.0
    cb = 1.0 + f * 4.0
    return w, zt, zb, ct, cb


def core_sec(s, L):
    w, zt, zb, ct, cb = core_param(s, L)
    return [(-w, zt - ct), (-w + ct, zt), (w - ct, zt), (w, zt - ct), (w, zb + cb), (w - cb, zb), (-w + cb, zb), (-w, zb + cb)][::-1]


def plate_stations(L, side):
    sa, sb = T_END + T_TR, L - T_END - T_TR
    st = []
    for s in samples(sa, sb, 1.0):
        e = max(0.0, min(1.0, min(s - sa, sb - s) / 16.0))
        _, _, zb_core, _, _ = core_param(s, L)
        zt = 1.0 + min(1.0, e * 1.6) * (PLATE_TOP - 1.0)
        zb = -4.0 + e * ((zb_core - 1.5) + 4.0)
        y0, y1 = T_HALF, T_HALF + PLATE_T
        sec = [(y0, zb + 0.6), (y1 - 0.8, zb), (y1, zb + 1.0), (y1, zt - 1.0), (y1 - 0.8, zt), (y0, zt - 0.4)]
        if side < 0:
            sec = [(-y, z) for (y, z) in sec][::-1]
        st.append((s, sec))
    return st


def strip_stations(L, side):
    sa, sb = T_END + T_TR + 14.0, L - T_END - T_TR - 14.0
    st = []
    for s in samples(sa, sb, 1.0):
        e = max(0.0, min(1.0, min(s - sa, sb - s) / 5.0))
        z0, z1 = 3.0 - e * 2.8, 3.0 + e * 2.8
        y0, y1 = T_HALF + PLATE_T - 0.3, T_HALF + PLATE_T + 1.3
        sec = [(y0, z0), (y1, z0 + 1.0), (y1, max(z1 - 1.0, z0 + 1.01)), (y0, z1)]
        if side < 0:
            sec = [(-y, z) for (y, z) in sec][::-1]
        st.append((s, sec))
    return st


def armor_screw_s(L):
    sa, sb = T_END + T_TR, L - T_END - T_TR
    return (sa + 22.0, sb - 22.0)


ARMOR_SCREW_Z = -4.0
PIN_D = 4.0                          # printed press-fit pin for the armour plates
PIN_HOLE_R = (PIN_D + HOLE_COMP) / 2  # same hole in the plate and in the tibia core
PIN_CORE_DEPTH = 6.0
PIN_HEAD_AF, PIN_HEAD_T = 6.5, 1.6


def build_tibia_link(name, path):
    L = path.length
    body = sweep(name, path, [(s, core_sec(s, L)) for s in samples(0, L, 1.0)])
    neck = sweep("neck", path, [(s, NECK_SEC) for s in samples(0.6, L - 0.6, 1.2)])
    head = sweep("head", path, [(s, HEAD_SEC) for s in samples(0.6, L - 0.6, 1.2)])
    boolean(body, [neck, head], "UNION")
    cuts = []
    s = 3.0
    while s + RAIL_SLOT < L - 2.0:
        cuts.append(box_at("rs", path.matrix(s + RAIL_SLOT / 2), (-RAIL_SLOT / 2, RAIL_SLOT / 2), (-7.5, 7.5), (7.2, RAIL_TOP + 1.5)))
        s += RAIL_PITCH * 2 if False else RAIL_PITCH
    for d in CLAMP_AT:
        for s in (SOCK_L - d, L - SOCK_L + d):
            cuts.append(cyl_y_at("lh", path.matrix(s), M3_CLEAR_R, -LINK_HY - 1, LINK_HY + 1))
    # heat-set inserts for the armour plates (both sides)
    for s in armor_screw_s(L):
        M = path.matrix(s) @ Matrix.Translation((0, 0, ARMOR_SCREW_Z))
        cuts.append(cyl_y_at("ai", M, PIN_HOLE_R, T_HALF - PIN_CORE_DEPTH, T_HALF + 1, 32))
        cuts.append(cyl_y_at("ai", M, PIN_HOLE_R, -T_HALF - 1, -T_HALF + PIN_CORE_DEPTH, 32))
    # lightening/accent slot through the keel
    return boolean(body, cuts, "DIFFERENCE")


def build_pin():
    """hex-head pin along +X, fully round, printed standing on its head"""
    shaft_len = PLATE_T + PIN_CORE_DEPTH - 0.4
    head = cyl("armor_pin", "X", (0, 0, 0), PIN_HEAD_AF / math.sqrt(3), -PIN_HEAD_T, 0.0, 6, 0.0)
    bevel(head, 0.4, 1)
    shaft = hull("shaft", circle("X", (0, 0, 0), PIN_D / 2, -0.2, 32)
                 + circle("X", (0, 0, 0), PIN_D / 2, shaft_len - 0.6, 32)
                 + circle("X", (0, 0, 0), PIN_D / 2 - 0.5, shaft_len, 32))
    ribs = []
    for ang in (90, 210, 330):          # crush ribs, evenly spaced, they make the press fit
        t = math.radians(ang)
        cy, cz = (PIN_D / 2) * math.cos(t), (PIN_D / 2) * math.sin(t)
        rib = hull("rib", [(x, cy + dy, cz + dz) for x in (PLATE_T + 0.6, shaft_len - 1.0)
                           for (dy, dz) in ((-0.3 * math.sin(t), 0.3 * math.cos(t)), (0.3 * math.sin(t), -0.3 * math.cos(t)),
                                            (0.35 * math.cos(t), 0.35 * math.sin(t)))])
        ribs.append(rib)
    return union("armor_pin", [head, shaft] + ribs)


def build_armor(name, path, side):
    L = path.length
    ob = sweep(name, path, plate_stations(L, side))
    strip = sweep("strip", path, strip_stations(L, side))
    boolean(ob, [strip], "UNION")
    cuts = []
    sa, sb = T_END + T_TR + 8.0, L - T_END - T_TR - 8.0
    gz = (-9.6, -8.8)
    yg = (T_HALF + PLATE_T - 0.5, T_HALF + PLATE_T + 1.0)
    if side < 0:
        yg = (-yg[1], -yg[0])
    gsec = [(yg[0], gz[0]), (yg[1], gz[0]), (yg[1], gz[1]), (yg[0], gz[1])]
    if side < 0:
        gsec = gsec[::-1]
    cuts.append(sweep("pg", path, [(s, gsec) for s in samples(sa, sb, 1.0)]))
    for s in armor_screw_s(L):
        M = path.matrix(s) @ Matrix.Translation((0, 0, ARMOR_SCREW_Z))
        cuts.append(cyl_y_at("ah", M, PIN_HOLE_R, -T_HALF - 4, T_HALF + 4, 32))
    # slanted vent slots
    y0, y1 = (T_HALF - 0.3, T_HALF + PLATE_T + 2.0) if side > 0 else (-T_HALF - PLATE_T - 2.0, -T_HALF + 0.3)
    mid = L / 2
    for k in (-2, -1, 0, 1, 2):
        sc = mid + k * 7.0
        v = hull("vent", [(ds, y, z) for (ds, z) in ((-1.4, -13.0), (1.4, -13.0), (4.4, -7.0), (1.6, -7.0)) for y in (y0, y1)])
        v.data.transform(path.matrix(sc))
        cuts.append(v)
    return boolean(ob, cuts, "DIFFERENCE")


# ------------------------------------------------------------------ one-piece armoured femur
def build_carapace(K):
    """angular dorsal armour on top of the femur, K = femur length"""
    pts = []
    for sgn in (1, -1):
        pts += [(50.0, sgn * 18.0, 12.0), (50.0, sgn * 11.0, 17.5),
                (60.0, sgn * 21.0, 12.0), (62.0, sgn * 5.5, 25.0),
                (K - 6.0, sgn * 4.0, 27.0), (K - 6.0, sgn * 21.0, 12.0),
                (K + 34.0, sgn * 15.0, 12.0), (K + 30.0, sgn * 7.0, 18.5)]
    shell = hull("carapace", pts)
    bevel(shell, 0.8)
    fins = []
    for i, x in enumerate((64.0, 74.0, 84.0)):
        h = 33.5 - 1.5 * i
        f = hull("fin", [(px, y, pz) for y in (-1.4, 1.4) for (px, pz) in ((x, 22.0), (x + 9.0, 22.0), (x + 10.5, h))])
        bevel(f, 0.4)
        fins.append(f)
    boolean(shell, fins, "UNION")
    # angled gill grooves on both flanks
    gills = []
    for sgn in (1, -1):
        for x in (60.0, 68.0, 76.0):
            g = hull("gill", [(x + dx, sgn * y, z) for (dx, z) in ((0, 13.5), (3, 13.5), (9, 20.5), (6, 20.5)) for y in (13.0, 23.0)])
            gills.append(g)
    return boolean(shell, gills, "DIFFERENCE")


def build_femur():
    K = FEMUR_LEN
    sol = yoke("Y", WEB, HALF_W)
    x_pod = K + CR_X0
    pts = [(WEB[0] + 1.0, y, z) for y in (A_TRAY[0], A_HORN[1]) for z in (-HALF_W, HALF_W)]
    pts += [(x_pod + 0.5, y, z) for y in (A_TRAY[0], A_FRAME[1]) for z in (-HALF_W, HALF_W)]
    sol.append(hull("beam", pts))
    ob = union("femur", sol)
    bevel(ob)
    psol, pcuts = pod(False)
    move(psol + pcuts, (K, 0, 0))
    sp = box("spineb", (WEB[0], x_pod + 1.0), (-SPINE_Y, SPINE_Y), (SPINE_Z[0], SPINE_Z[1] + 0.5))
    bevel(sp)
    boolean(ob, psol + [sp], "UNION")
    cuts = yoke_cuts("Y", WEB, HALF_W) + pcuts
    cuts.append(box("g3", (WEB[0] - 1, x_pod + 2), (-GROOVE_Y, GROOVE_Y), (SPINE_Z[0] + DUCT_FLOOR, SPINE_Z[1] - 0.6)))
    # room for the snap-on knee cover under the carapace
    cuts.append(box("cvr", (K + CR_X0 - 0.6, K + CR_X1 + 0.6), (A_FRAME[1] + 0.05, COVER_TOP + 0.6), (-HALF_W - 1, HALF_W + 0.4)))
    return boolean(ob, cuts, "DIFFERENCE")


# feet -----------------------------------------------------------------
FOOT_SOCK_END = SOCK_FLOOR + SOCK_L + 2.5
SPIKE_X0, SPIKE_TIP = 36.0, 92.0
FOOT_PATH = Path(SPIKE_X0, 230.0, math.radians(14))
N_SEC = 8


def spike_r(x):
    if x <= SPIKE_X0:
        return 8.0
    return 0.7 + 7.3 * ((SPIKE_TIP - x) / (SPIKE_TIP - SPIKE_X0)) ** 1.35


def foot_outer_stations(kind):
    st = [(0.0, superellipse(11.5, 13.5, 4, N_SEC)), (FOOT_SOCK_END - 2, superellipse(11.5, 13.5, 4, N_SEC))]
    if kind == "spike":
        st += [(FOOT_SOCK_END + 3, superellipse(10.2, 11.5, 3.2, N_SEC)),
               (FOOT_SOCK_END + 8, superellipse(8.6, 8.8, 2.4, N_SEC))]
        for x in samples(SPIKE_X0, SPIKE_TIP - 0.4, 1.5):
            r = spike_r(x)
            st.append((x, superellipse(r, r, 2, N_SEC)))
        st.append((SPIKE_TIP, superellipse(0.15, 0.15, 2, N_SEC)))
    else:  # hoof pad
        for x, a, b, n in ((FOOT_SOCK_END + 3, 10.5, 12, 3.5), (FOOT_SOCK_END + 8, 9.0, 9.2, 2.4),
                           (FOOT_SOCK_END + 14, 8.2, 8.2, 2), (FOOT_SOCK_END + 20, 11.5, 11.5, 2),
                           (FOOT_SOCK_END + 25, 13.5, 13.5, 2), (FOOT_SOCK_END + 29, 13.8, 13.8, 2),
                           (FOOT_SOCK_END + 32, 12.6, 12.6, 2), (FOOT_SOCK_END + 33.6, 9.5, 9.5, 2),
                           (FOOT_SOCK_END + 34.2, 0.2, 0.2, 2)):
            st.append((x, superellipse(a, b, n, N_SEC)))
    return st


def build_foot(name, kind):
    ob = sweep(name, FOOT_PATH, foot_outer_stations(kind))
    cuts = socket_cuts(0.0, -1)
    if kind == "spike":
        # accent ring
        ring_out = [(x, superellipse(9, 9, 2, N_SEC)) for x in (SPIKE_X0 + 4.0, SPIKE_X0 + 5.6)]
        ring_in = superellipse(spike_r(SPIKE_X0 + 4.8) - 0.7, spike_r(SPIKE_X0 + 4.8) - 0.7, 2, N_SEC)
        ring = sweep("ring", FOOT_PATH, ring_out)
        core = sweep("core", FOOT_PATH, [(SPIKE_X0 + 3.0, ring_in), (SPIKE_X0 + 6.6, ring_in)])
        boolean(ring, [core], "DIFFERENCE")
        cuts.append(ring)
    return boolean(ob, cuts, "DIFFERENCE")


def build_tip_cap():
    """TPU cap that slips over the last part of the spike"""
    x0 = SPIKE_TIP - 20.0
    outer = [(x, superellipse(spike_r(x) + 1.6, spike_r(x) + 1.6, 2, N_SEC)) for x in samples(x0, SPIKE_TIP - 0.5, 1.5)]
    outer.append((SPIKE_TIP + 1.4, superellipse(1.2, 1.2, 2, N_SEC)))
    outer.append((SPIKE_TIP + 1.6, superellipse(0.2, 0.2, 2, N_SEC)))
    ob = sweep("foot_tip_cap", FOOT_PATH, outer)
    inner = [(x, superellipse(spike_r(x) + 0.12, spike_r(x) + 0.12, 2, N_SEC)) for x in samples(x0 - 1, SPIKE_TIP - 0.4, 1.5)]
    inner.append((SPIKE_TIP + 0.1, superellipse(0.15, 0.15, 2, N_SEC)))
    return boolean(ob, [sweep("ci", FOOT_PATH, inner)], "DIFFERENCE")


# ------------------------------------------------------------------ shoulder module (slides into the body)
CART_L, CART_HW, CART_HZ = 36.0, 24.0, 32.5     # cartridge behind the coxa servo pod
# Leg board v2: Mini-Fit Jr 5566-06A header on the board faces the back wall; the body cable plugs in through a window.
MF_W, MF_D, MF_H = 12.8, 9.6, 12.8               # header body: width (3 columns), depth (2 rows), height above the PCB
BOARD_LIFT = 3.4                                 # board rests this far above the bay floor
BOARD_J4 = (15.0, 6.0)                           # header centre on the board (x across, y up from the bottom edge)
FLANGE_T, FLANGE_HW = 3.0, CART_HW + 8.0
DT_BASE, DT_TIP, DT_D = 5.0, 7.0, 4.0            # dovetail half-heights and depth on both sides
SLIDE_CLR = 0.3                                  # clearance in the body slot
BOARD_W, BOARD_H, BOARD_T = 30.0, 20.0, 1.6      # perfboard, stands upright in card guides
M_JC = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))   # pod frame -> coxa frame


def cart_x():
    x1 = CR_X0                       # front face of the flange (leg side)
    return x1 - FLANGE_T - CART_L, x1 - FLANGE_T, x1


def dovetail(name, side, grow=0.0, x=(0, 1)):
    y0 = side * (CART_HW - 1.0)
    y1 = side * (CART_HW + DT_D + grow)
    pts = [(xx, y, z) for xx in x for (y, z) in ((y0, -DT_BASE - grow), (y0, DT_BASE + grow), (y1, -DT_TIP - grow), (y1, DT_TIP + grow))]
    return hull(name, pts)


def build_shoulder():
    x0, xf, x1 = cart_x()
    psol, pcuts = pod(False)
    for o in psol + pcuts:
        o.data.transform(M_JC)
    cart = box("shoulder", (x0, xf + 0.5), (-CART_HW, CART_HW), (-CART_HZ, CART_HZ))
    bevel(cart, 1.4, 1)
    flange = box("flange", (xf, x1 + 0.5), (-FLANGE_HW, FLANGE_HW), (-CART_HZ, CART_HZ))
    bevel(flange, 1.2, 1)
    tails = [dovetail("dt", s, 0.0, (x0 + 1.0, xf - 0.2)) for s in (1, -1)]
    ob = union("shoulder", [cart, flange] + tails)
    boolean(ob, psol, "UNION")
    bx = (x0 + 3.0, xf - 2.5)
    bay = box("bay", bx, (-CART_HW + 2.5, CART_HW - 2.5), (-CART_HZ + 3.0, CART_HZ + 1.0))
    cuts = list(pcuts) + [bay]
    # duct from the coxa pod into the bay, and an entry for the femur + tibia cables
    gy = (-(SPINE_Z[1] - 0.6), -(SPINE_Z[0] + DUCT_FLOOR))
    cuts.append(box("feed", (xf - 3.0, x1 + 1.0), gy, (-GROOVE_Y, GROOVE_Y)))
    cuts.append(box("entry", (xf - 3.0, x1 + 1.0), (-CART_HW + 2.5, -CART_HW + 2.5 + DUCT_W + 1.0), (-CART_HZ + 4.0, -CART_HZ + 4.0 + DUCT_H + 3.0)))
    # room for the servo cover where it meets the flange
    cuts.append(box("cvgap", (x1 - 0.8, x1 + 1.0), (-HALF_W - 0.6, HALF_W + 0.6), (A_FRAME[1] - 0.2, COVER_TOP + 1.0)))
    # pigtail exit in the back wall
    # window for the Mini-Fit plug, with room for the latch on either side
    z_board = -CART_HZ + 3.0 + BOARD_LIFT
    zc = z_board + BOARD_J4[1]
    cuts.append(box("mfwin", (x0 - 1, x0 + 4.0), (-MF_W / 2 - 0.6, MF_W / 2 + 0.6), (zc - MF_D / 2 - 4.0, zc + MF_D / 2 + 4.0)))
    # bolt holes through the flange (2x M3 into nuts in the body)
    for s in (1, -1):
        cuts.append(cyl("fb", "X", (0, s * (CART_HW + 4.0), CART_HZ - 9.0), M3_CLEAR_R, xf - 1, x1 + 1, 24))
        cuts.append(cyl("fk", "X", (0, s * (CART_HW + 4.0), CART_HZ - 9.0), M3_HEAD_R, x1 - 1.5, x1 + 1, 32))
    boolean(ob, cuts, "DIFFERENCE")
    # card guides for the leg board
    xg = x0 + MF_H + BOARD_T / 2                   # component side faces the back wall, header flush with its outside
    ribs = []
    for s in (1, -1):
        ribs.append(box("rib", (xg - 3.0, xg + 3.0), sorted((s * (BOARD_W / 2 - 1.2), s * (CART_HW - 2.4))), (-CART_HZ + 2.9, CART_HZ - 8.0)))
    boolean(ob, ribs, "UNION")
    gcuts = []
    for s in (1, -1):
        gcuts.append(box("grv", (xg - (BOARD_T + 0.4) / 2, xg + (BOARD_T + 0.4) / 2),
                         sorted((s * (BOARD_W / 2 - 1.4), s * (BOARD_W / 2 + 0.6))), (-CART_HZ + 3.0 + BOARD_LIFT, CART_HZ + 1)))
    return boolean(ob, gcuts, "DIFFERENCE")


def build_joint_axle():
    """608: flange + 8 mm sleeve through the inner ring. F623: spacer between the bolt head and the inner ring.
    Either way an M3 bolt clamps it and the inner ring to the pod boss."""
    if not BRG_LIP:
        h = (PLATE_I - BRG_W) + CAP_T + 0.6
        sp = cyl("joint_axle", "Z", (0, 0, 0), BRG_INNER_RING_R - 0.05, 0.0, h, 48)
        boolean(sp, [cyl("sh", "Z", (0, 0, 0), M3_CLEAR_R, -1, h + 1, 32)], "DIFFERENCE")
        return sp, h
    fl_t = 1.6
    if AXLE_MODE == "press":
        # flange on the outside, 8 mm sleeve through the inner ring and into the counterbore, D-shank pressed into the pod
        wall = BOSS_T + ARM_T
        s_end = fl_t + BRG_W + AX_CB_D - 0.2
        k_end = fl_t + BRG_W + wall - 0.3
        ax = cyl("joint_axle", "Z", (0, 0, 0), AXLE_FLANGE_R, 0.0, fl_t, 64)
        sl = hull("sl", circle("Z", (0, 0, 0), AXLE_R, fl_t - 0.1, 64) + circle("Z", (0, 0, 0), AXLE_R, s_end - 0.4, 64)
                  + circle("Z", (0, 0, 0), AXLE_R - 0.4, s_end, 64))
        sk = hull("sk", dcircle("Z", AX_SHANK_R, s_end - 0.1, AX_SHANK_FLAT) + dcircle("Z", AX_SHANK_R, k_end - 0.4, AX_SHANK_FLAT)
                  + dcircle("Z", AX_SHANK_R - 0.4, k_end, AX_SHANK_FLAT - 0.4))
        union("joint_axle", [ax, sl, sk])
        return ax, k_end
    sleeve = BRG_W - 0.3                          # a bit shorter than the bearing so the flange clamps the inner ring
    ax = cyl("joint_axle", "Z", (0, 0, 0), AXLE_FLANGE_R, 0.0, fl_t, 64)
    sl = hull("sl", circle("Z", (0, 0, 0), AXLE_R, fl_t - 0.1, 48) + circle("Z", (0, 0, 0), AXLE_R, fl_t + sleeve - 0.5, 48)
              + circle("Z", (0, 0, 0), AXLE_R - 0.4, fl_t + sleeve, 48))
    union("joint_axle", [ax, sl])
    boolean(ax, [cyl("ah", "Z", (0, 0, 0), M3_CLEAR_R, -1, fl_t + sleeve + 1, 32)], "DIFFERENCE")
    return ax, fl_t + sleeve


def build_body_slot():
    """test piece of the body side: receives the shoulder cartridge, 2 captured M3 nuts for the flange bolts"""
    x0, xf, x1 = cart_x()
    xa, xb = x0 - 2.0, xf - 0.2
    parts = []
    for s in (1, -1):
        parts.append(box("side", (xa, xb), sorted((s * (CART_HW + SLIDE_CLR), s * (CART_HW + 12.0))), (-CART_HZ - 3.0, CART_HZ)))
    parts.append(box("floor", (xa, xb), (-CART_HW - 12.0, CART_HW + 12.0), (-CART_HZ - 3.0, -CART_HZ - SLIDE_CLR)))
    for p in parts:
        bevel(p, 1.0, 1)
    ob = union("body_slot_test", parts)
    cuts = [dovetail("dtg", s, SLIDE_CLR, (xa - 1, xb + 1)) for s in (1, -1)]
    for s in (1, -1):
        y, z = s * (CART_HW + 4.0), CART_HZ - 9.0
        cuts.append(cyl("bh", "X", (0, y, z), M3_CLEAR_R, xb - 14.0, xb + 1, 24))
        cuts.append(box("bn", (xb - 7.0 - NUT_T, xb - 7.0), (y - NUT_AF / 2, y + NUT_AF / 2), (z - NUT_CORNER, CART_HZ + 1)))
    return boolean(ob, cuts, "DIFFERENCE")


# ------------------------------------------------------------------ servo dummies
M_SJ = Matrix(((1, 0, 0, 0), (0, 0, 1, -OFF), (0, -1, 0, 0), (0, 0, 0, 1)))
M_SC = Matrix(((1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, -OFF), (0, 0, 0, 1)))


def servo(name, M):
    parts = [box(name, (SV_X0, SV_X1), (-SV_HW, SV_HW), (0, SV_H)),
             box("fl", (FL_X0, FL_X1), (-SV_HW, SV_HW), (FL_Z0 + 0.05, FL_Z1)),   # tabs rest on the frame
             cyl("top", "Z", (0, 0, 0), 6.5, SV_H - 0.1, SV_H + 2.0, 48),
             cyl("spl", "Z", (0, 0, 0), 2.95, SV_H + 1.9, HORN_TOP - 3.5, 32),
             box("strain", (SV_X1 - 0.5, SV_X1 + CABLE_STICK), (-2.75, 2.75), (RELIEF_ZC - RELIEF_H / 2, RELIEF_ZC + RELIEF_H / 2))]   # cable strain relief
    case = union(name, parts)
    bevel(case, 0.6)
    horn = cyl(name + "_horn", "Z", (0, 0, 0), HORN_R, HORN_TOP - 4.0, HORN_TOP, 64)
    for o in (case, horn):
        o.data.transform(M)
    return case, horn


# ------------------------------------------------------------------ build
print("solver", SOLVER)
coxa = build_coxa()
shoulder = build_shoulder()
# leg board v2 dummy (board + Mini-Fit header body) for the fit check
_x0, _xf, _x1 = cart_x()
_xg = _x0 + MF_H + BOARD_T / 2
_zb = -CART_HZ + 3.0 + BOARD_LIFT
pcb_dummy = union("leg_board", [box("pcb", (_xg - BOARD_T / 2 + 0.05, _xg + BOARD_T / 2 - 0.05), (-BOARD_W / 2 + 0.2, BOARD_W / 2 - 0.2), (_zb + 0.05, _zb + BOARD_H)),
                               box("mf", (_xg - BOARD_T / 2 - MF_H, _xg - BOARD_T / 2), (-MF_W / 2, MF_W / 2), (_zb + BOARD_J4[1] - MF_D / 2, _zb + BOARD_J4[1] + MF_D / 2))])
joint_axle, AXLE_LEN = build_joint_axle()
if INTEGRAL_AXLE:
    bpy.data.objects.remove(joint_axle, do_unlink=True)
    joint_axle = None
if joint_axle:
    joint_axle.hide_render = True; joint_axle.hide_viewport = True
body_slot = build_body_slot()
femur = build_femur()
tibia_root = build_root("tibia_root")

TIBIA_PATH = PiecePath([("line", TIBIA_UPPER), ("arc", ELBOW_R, math.radians(ELBOW_DEG)),
                        ("arc", LOWER_R, math.radians(LOWER_DEG)), ("line", TIBIA_LOWER_STRAIGHT)])
TIBIA_LINK_L = TIBIA_PATH.length
tibia_link = build_tibia_link("tibia_link", TIBIA_PATH)
armor_r = build_armor("tibia_armor_R", TIBIA_PATH, 1)
armor_l = build_armor("tibia_armor_L", TIBIA_PATH, -1)

foot = build_foot("foot_spike", "spike")
foot_ball = build_foot("foot_pad", "pad")
tip_cap = build_tip_cap()
armor_pin = build_pin()
cover_h = build_cover()
# quick fit-test print: one bare servo pod (servo pocket, cable slot, tab holes, cover clips)
_ps, _pc = pod(False)
test_pod = union("test_servo_pod", _ps)
boolean(test_pod, _pc, "DIFFERENCE")
cover_k = cover_h.copy(); cover_k.data = cover_h.data.copy(); cover_k.name = "servo_cover_knee"; link_ob(cover_k)

PRINTABLE = ([] if INTEGRAL_AXLE else [joint_axle]) + [armor_pin, test_pod, shoulder, body_slot, coxa, femur, tibia_root, tibia_link, armor_r, armor_l, foot, foot_ball, tip_cap, cover_h]
R = lambda deg, ax: Matrix.Rotation(math.radians(deg), 4, ax)
PRINT_ROT = {"joint_axle": Matrix.Identity(4), "shoulder": R(180, "X") if INTEGRAL_AXLE else Matrix.Identity(4), "body_slot_test": Matrix.Identity(4), "test_servo_pod": R(90, "X"), "coxa": R(-90, "X") if INTEGRAL_AXLE else R(90, "X"), "femur": Matrix.Identity(4), "tibia_root": Matrix.Identity(4),
             "tibia_link": R(90, "X"),
             "tibia_armor_R": R(90, "X"), "tibia_armor_L": R(-90, "X"),
             "foot_spike": R(-90, "Y"), "foot_pad": R(-90, "Y"), "foot_tip_cap": R(-90, "Y"), "armor_pin": R(-90, "Y"), "servo_cover": R(-90, "X")}


def check(ob):
    bm = bmesh.new(); bm.from_mesh(ob.data)
    nm = sum(1 for e in bm.edges if not e.is_manifold)
    vol = bm.calc_volume(signed=True); bm.free()
    return nm, vol


lines = []
for ob in PRINTABLE:
    nm, vol = check(ob)
    me = ob.data.copy(); me.transform(PRINT_ROT[ob.name])
    xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zs = [v.co.z for v in me.vertices]
    me.transform(Matrix.Translation((-(min(xs) + max(xs)) / 2, -(min(ys) + max(ys)) / 2, -min(zs))))
    tmp = link_ob(bpy.data.objects.new(ob.name + "_print", me))
    for o in bpy.context.scene.objects:
        o.select_set(False)
    tmp.select_set(True); bpy.context.view_layer.objects.active = tmp
    bpy.ops.wm.stl_export(filepath=os.path.join(OUT, ob.name + ".stl"), export_selected_objects=True, ascii_format=False)
    bpy.data.objects.remove(tmp, do_unlink=True)
    l = "%-12s non-manifold %d  volume %5.1f cm3  print %5.1f x %5.1f x %5.1f mm" % (
        ob.name, nm, vol / 1000, max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))
    print(l); lines.append(l)

# ------------------------------------------------------------------ rig
def empty(name, parent=None, loc=(0, 0, 0)):
    e = link_ob(bpy.data.objects.new(name, None))
    e.parent, e.location = parent, loc
    e.empty_display_size = 12
    return e


j_c = empty("J_coxa")
j_f = empty("J_femur", j_c, (COXA_LEN, 0, 0))
j_t = empty("J_tibia", j_f, (FEMUR_LEN, 0, 0))


def attach(ob, parent, offset=(0, 0, 0)):
    ob.parent = parent
    ob.location = offset


attach(coxa, j_c); attach(cover_h, j_c, (COXA_LEN, 0, 0))
attach(femur, j_f)
attach(cover_k, j_f, (FEMUR_LEN, 0, 0))
attach(tibia_root, j_t); attach(tibia_link, j_t, (LINK0, 0, 0))
attach(armor_r, j_t, (LINK0, 0, 0)); attach(armor_l, j_t, (LINK0, 0, 0))
M_FOOT = Matrix.Translation((LINK0, 0, 0)) @ TIBIA_PATH.matrix(TIBIA_LINK_L - SOCK_L)
for o in (foot, tip_cap):
    o.parent = j_t
    o.matrix_parent_inverse = Matrix.Identity(4)
    o.matrix_basis = M_FOOT
foot_ball.hide_render = True; foot_ball.hide_viewport = True
test_pod.hide_render = True; test_pod.hide_viewport = True
armor_pin.hide_render = True; armor_pin.hide_viewport = True

sv_c, sv_c_h = servo("servo_coxa", M_SC); sv_c_h.parent = j_c
cover_s = cover_h.copy(); cover_s.data = cover_h.data.copy(); cover_s.name = "servo_cover_shoulder"; link_ob(cover_s)
cover_s.parent = None; cover_s.location = (0, 0, 0); cover_s.data.transform(M_JC)
body_slot.hide_render = True; body_slot.hide_viewport = True
sv_f, sv_f_h = servo("servo_femur", M_SJ); attach(sv_f, j_c, (COXA_LEN, 0, 0)); sv_f_h.parent = j_f
sv_t, sv_t_h = servo("servo_tibia", M_SJ); attach(sv_t, j_f, (FEMUR_LEN, 0, 0)); sv_t_h.parent = j_t


POSE_T = 80   # tibia angle for the standing render: curved tibia + spike end up near vertical


def pose(c, f, t):
    j_c.rotation_euler = (0, 0, math.radians(c))
    j_f.rotation_euler = (0, math.radians(-f), 0)
    j_t.rotation_euler = (0, math.radians(t), 0)
    bpy.context.view_layer.update()


# ------------------------------------------------------------------ servo cable routes
def cable_route(which):
    """world-space polyline of a servo cable at the current pose"""
    Mc, Mf = j_c.matrix_world, j_f.matrix_world
    zc = SPINE_Z[0] + 2.8
    pod_pts = [(SV_X1 + 3.0, 6.0, 0.0), (SLOT_X1 - 2.5, 3.0, 0.0), (SLOT_X1 - 2.5, -8.0, -2.0), (SLOT_X1 - 2.0, -3.0, zc), (CR_X0 + 1.0, 0.0, zc)]
    hip_side = [Mc @ Vector((COXA_LEN + x, y, z)) for (x, y, z) in ((CR_X1 - 4.0, 0.0, zc), (CR_X0, 0.0, zc), (-COXA_LEN + WEB_COXA[0] + 6, 0.0, zc))]
    body = [Mc @ Vector((WEB_COXA[0] - 2.0, 0.0, zc))] + [Vector(p) for p in ((0.0, -18.0, -20.0), (CR_X0 - 6.0, -18.0, -22.0))]
    if which == "femur":
        start = [Mc @ Vector((COXA_LEN + x, y, z)) for (x, y, z) in pod_pts]
        return start + hip_side[1:] + body
    knee = [Mf @ Vector((FEMUR_LEN + x, y, z)) for (x, y, z) in pod_pts]
    along = [Mf @ Vector((x, 0.0, zc)) for x in (WEB[0] + 2.0, WEB[0] - 3.0)]
    a, b = along[-1], hip_side[0]
    sag = (a + b) / 2 + Vector((0, 0, -22.0))
    return knee + along + [sag] + hip_side + body


def polylen(pts):
    return sum((b - a).length for a, b in zip(pts, pts[1:]))


def make_cable(name, pts, m):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", 1.5, 3
    sp = cu.splines.new("NURBS")
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        p.co = (q.x, q.y, q.z, 1.0)
    sp.order_u, sp.use_endpoint_u = 3, True
    ob = link_ob(bpy.data.objects.new(name, cu))
    ob.data.materials.append(m)
    return ob

def bvh(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new(); bm.from_object(ob, dg); bm.transform(ob.matrix_world)
    t = BVHTree.FromBMesh(bm); bm.free()
    return t


def free_range(moving, fixed, setter):
    good = []
    for a in range(-150, 151, 5):
        setter(a)
        fm = [bvh(o) for o in fixed]
        hit = any(bvh(m).overlap(f) for m in moving for f in fm)
        if not hit:
            good.append(a)
    return good


pose(0, 0, 0)
rc = free_range([coxa, cover_h, sv_f], [shoulder, cover_s, sv_c], lambda a: pose(a, 0, 0))
rf = free_range([femur, cover_k, sv_t], [coxa, sv_f, cover_h], lambda a: pose(0, a, 0))
rt = free_range([tibia_root, tibia_link, armor_r, armor_l, foot, tip_cap], [femur, sv_t, cover_k], lambda a: pose(0, 0, a))
# static fit: no part should touch another at rest (servo horns excluded: they are bolted on)
pose(0, 0, 0)
static = []
allp = [shoulder, pcb_dummy, cover_s, sv_c, coxa, cover_h, femur, cover_k, tibia_root, tibia_link, armor_r, armor_l, foot, tip_cap, sv_f, sv_t]
for i, a in enumerate(allp):
    for b in allp[i + 1:]:
        if bvh(a).overlap(bvh(b)):
            static.append(f"{a.name}/{b.name}")


def slide_test():
    """608 only: slide each bracket on sideways (along its own +X), with a 22 x 7 bearing sitting on the pod axle"""
    if not INTEGRAL_AXLE:
        return []
    pose(0, 0, 0)
    out = []
    def brg(name, parent, off, axis):
        o = cyl(name, axis, (0, 0, 0), BRG_OD / 2 - 0.1, A_IDLER[1] - BRG_W + 0.1, A_IDLER[1] - 0.1, 64)   # sliding contact is fine
        o.parent = parent; o.location = off
        return o
    bc = brg("brg_c", None, (0, 0, 0), "Z")
    bf = brg("brg_f", j_c, (COXA_LEN, 0, 0), "Y")
    bt = brg("brg_t", j_f, (FEMUR_LEN, 0, 0), "Y")
    bpy.context.view_layer.update()
    for label, mover, fixed in (("coxa", coxa, [shoulder, sv_c, cover_s, bc]),
                                ("femur", femur, [coxa, sv_f, cover_h, bf]),
                                ("tibia", tibia_root, [femur, sv_t, cover_k, bt])):
        hits = []
        for d in [x * 1.0 for x in range(1, 61)]:
            mover.location.x = d
            bpy.context.view_layer.update()
            tm = bvh(mover)
            if any(tm.overlap(bvh(f)) for f in fixed):
                hits.append(d)
        mover.location.x = 0.0
        out.append("%s bracket slide-on: %s" % (label, "clear" if not hits else "blocked at %s mm" % hits[:5]))
    for o in (bc, bf, bt):
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.update()
    return out


def span(g):
    return f"{min(g)}..{max(g)} ({len(g)} steps)" if g else "none"


pose(0, 0, 0)
lines.append("cable length servo->body entry: femur servo %.0f mm, tibia servo %.0f mm (incl. joint loop)" % (
    polylen(cable_route("femur")) + 30, polylen(cable_route("tibia")) + 30))
if AXLE_MODE == "press":
    lines.append("press-fit axle pin, length %.1f mm (no idler bolt)" % AXLE_LEN)
else:
    stack = AXLE_LEN + BOSS_T + ARM_T + (0.3 if BRG_LIP else BRG_W)   # 608 sleeve sits inside the bearing
    lines.append("idler bolt stack %.1f mm, nut pocket %.1f deep: nut face at %.1f, pocket ends at %.1f" % (stack, IDLER_NUT_DEPTH, stack - IDLER_NUT_DEPTH + NUT_T, stack))
lines += slide_test()
lines += ["coxa free: " + span(rc), "femur free: " + span(rf), "tibia free: " + span(rt), "touching at rest: " + (", ".join(static) or "none")]
print("\n".join(lines[-8:]))
open(os.path.join(OUT, "check.txt"), "w").write("\n".join(lines) + "\n")


# ------------------------------------------------------------------ materials, save, render
def mat(name, rgb, rough=0.5, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    try:
        b.inputs["Coat Weight"].default_value = coat
    except Exception:
        pass
    return m


M_FRAME = mat("frame_grey", (0.075, 0.08, 0.085), 0.5)
M_SHELL = mat("armor_tan", (0.43, 0.36, 0.25), 0.62)
M_LINK = mat("link_graphite", (0.16, 0.165, 0.17), 0.55)
M_ACC = mat("accent", (0.43, 0.36, 0.25), 0.62)
M_LINK_ = None
M_SERVO = mat("servo", (0.02, 0.02, 0.02), 0.35)
M_ALU = mat("alu", (0.6, 0.62, 0.65), 0.3, 1.0)


def finish(ob, m):
    ob.data.materials.clear(); ob.data.materials.append(m)
    for p in ob.data.polygons:
        p.use_smooth = True
    try:
        ob.data.set_sharp_from_angle(angle=math.radians(30))
    except Exception:
        pass


for o in (coxa, femur, tibia_root, shoulder, body_slot):
    finish(o, M_FRAME)
# knuckle caps in the armour colour
for o, ax in ((femur, 1), (tibia_root, 1), (coxa, 2)):
    o.data.materials.append(M_SHELL)
    for p in o.data.polygons:
        if abs(p.center[ax]) > A_HORN[1] + 0.3 and (p.center.x ** 2 + p.center[3 - ax] ** 2) < (CAP_R + 1) ** 2:
            p.material_index = 1
for o in (cover_h, cover_k, cover_s, armor_r, armor_l):
    finish(o, M_SHELL)
for o in (tibia_link,):
    finish(o, M_LINK)
for o in (foot, foot_ball):
    finish(o, M_ACC)
finish(tip_cap, M_LINK)
for o in (sv_c, sv_f, sv_t):
    finish(o, M_SERVO)
for o in (sv_c_h, sv_f_h, sv_t_h):
    finish(o, M_ALU)

scn = bpy.context.scene
scn.unit_settings.system = "METRIC"; scn.unit_settings.scale_length = 0.001
pose(0, 25, POSE_T)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "hexapod_leg_v26.blend"))

if RENDER:
    scn.render.engine = "CYCLES"; scn.cycles.device = "CPU"; scn.cycles.samples = 48
    try:
        scn.cycles.use_denoising = True; scn.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    scn.render.resolution_x, scn.render.resolution_y = 1400, 950
    world = bpy.data.worlds.new("w"); scn.world = world; world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.16, 0.17, 0.19, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.9
    floor = cyl("floor", "Z", (0, 0, 0), 3000, -1, 0, 8); finish(floor, mat("floor", (0.22, 0.23, 0.25), 0.6))

    def light(name, loc, rot, energy, size):
        ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.size = size
        lo = link_ob(bpy.data.objects.new(name, ld)); lo.location = loc
        lo.rotation_euler = [math.radians(r) for r in rot]

    light("key", (300, -380, 450), (40, 0, 38), 1.8e6, 320)
    light("fill", (-350, 200, 300), (55, 0, -120), 0.6e6, 400)
    light("rim", (250, 400, 150), (70, 0, 150), 0.7e6, 200)
    cam_d = bpy.data.cameras.new("cam"); cam = link_ob(bpy.data.objects.new("cam", cam_d)); scn.camera = cam

    def shoot(fname, loc, target, lens):
        cam_d.lens = lens; cam.location = loc
        cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        scn.render.filepath = os.path.join(OUT, fname)
        bpy.ops.render.render(write_still=True)

    pose(0, 25, POSE_T)
    zmin = min((o.matrix_world @ v.co).z for o in (tip_cap,) for v in o.data.vertices)
    floor.location.z = zmin - 0.3
    shoot("v26_standing.png", (660, -720, 180), (125, 0, -100), 60)
    shoot("v26_top.png", (330, -330, 480), (95, 0, -20), 55)
    floor.hide_render = True
    shoot("v26_knee_detail.png", (290, -230, 170), (150, 0, 20), 55)
    cover_k.hide_render = True
    pose(0, 0, 60)
    shoot("v26_pod_slot.png", (FEMUR_LEN + 120, 150, 120), (FEMUR_LEN + 20, 0, 0), 60)
    cover_k.hide_render = False
    pose(0, 20, 75)
    M_CAB1 = mat("cable_tibia", (0.95, 0.42, 0.02), 0.4)
    M_CAB2 = mat("cable_femur", (0.05, 0.55, 0.95), 0.4)
    cab = [make_cable("cable_tibia", cable_route("tibia"), M_CAB1), make_cable("cable_femur", cable_route("femur"), M_CAB2)]
    shoot("v26_wiring.png", (120, -330, -230), (85, 0, -20), 50)
    for c in cab:
        c.hide_render = True
    pose(0, 0, 0)
    floor.hide_render = False; floor.location.z = -150
    shoot("v26_straight.png", (210, -520, 560), (195, 0, 0), 48)

    # exploded modules
    for o in list(scn.objects):
        if o.type == "MESH" and o is not floor:
            o.hide_render = True
    lay = []
    spots = [(shoulder, (-270, 40)), (coxa, (-150, 90)), (femur, (-150, -20)), (tibia_root, (20, 90)),
             (tibia_link, (20, -20)), (armor_r, (20, -60)), (cover_h, (20, -110)), (foot, (170, 70)), (foot_ball, (170, -20)), (tip_cap, (170, -90))]
    for ob, (px, py) in spots:
        me = ob.data.copy(); me.transform(PRINT_ROT[ob.name])
        xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]; zs = [v.co.z for v in me.vertices]
        me.transform(Matrix.Translation((px - (min(xs) + max(xs)) / 2, py - (min(ys) + max(ys)) / 2, -min(zs))))
        o2 = link_ob(bpy.data.objects.new(ob.name + "_lay", me))
        o2.data.materials.clear(); o2.data.materials.append(ob.data.materials[0])
        lay.append(o2)
    floor.location.z = 0
    shoot("v26_modules.png", (-50, -380, 700), (-40, 0, 0), 38)
print("done")
