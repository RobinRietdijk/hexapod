import sys, io, cairosvg
from PIL import Image
from gerbonara import GerberFile, ExcellonFile
from gerbonara.utils import MM
d = sys.argv[1]; name = sys.argv[2] if len(sys.argv) > 2 else "hexleg_leg_board_v2"
def png(path, color, drill=False, W=1500, bg="none"):
    """Returns a picture of one layer in the given colour. drill reads a drill file instead of a Gerber file."""
    f = (ExcellonFile if drill else GerberFile).open(f"{d}/{name}.{path}")
    bounds = ((-1, -1), (31, 21))
    svg = f.to_svg(fg=color, bg=bg, margin=0, force_bounds=bounds, arg_unit=MM)
    data = cairosvg.svg2png(bytestring=str(svg).encode(), output_width=W)
    return Image.open(io.BytesIO(data)).convert("RGBA")
def compose(layers, out, mirror=False):
    """Puts pictures of layers on top of each other and saves the result. mirror shows it from the back."""
    base = None
    for args in layers:
        im = png(*args)
        if base is None:
            base = Image.new("RGBA", im.size, (20, 70, 40, 255))
        base.alpha_composite(im)
    if mirror:
        base = base.transpose(Image.FLIP_LEFT_RIGHT)
    base.save(out)
compose([("GTL", "#c87533", False, 1500, "#144628"), ("GKO", "#d0d0d0"), ("GTS", "#e8b04a"), ("GTO", "#ffffff"), ("DRL", "#101010", True)], f"view_top_{name}.png")
compose([("GBL", "#c87533", False, 1500, "#144628"), ("GKO", "#d0d0d0"), ("GBS", "#e8b04a"), ("GBO", "#ffffff"), ("DRL", "#101010", True)], f"view_bottom_{name}.png", mirror=True)
print("ok")
