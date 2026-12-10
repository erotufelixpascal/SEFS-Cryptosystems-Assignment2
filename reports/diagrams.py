"""Draws the system-design diagrams for the report into figures/ (300 dpi PNG).

    python diagrams.py            (needs matplotlib; run from this folder)

Each diagram is drawn in inch coordinates so text sizes match the printed page.
"""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse, FancyArrowPatch, FancyBboxPatch, Polygon, Rectangle

OUT = Path(__file__).resolve().parent / "figures"
plt.rcParams.update({"font.family": "Arial", "font.size": 9})

INK = "#222222"
NAVY = "#1F3A5F"
BLUE = "#E6EDF5"
TEAL = "#D6ECEA"
TEAL_D = "#0E7C7B"
AMBER = "#FBEAD0"
AMBER_D = "#B8741A"
RED = "#F6DCD8"
RED_D = "#B83A2E"
GREY = "#F1F1F1"
GREEN = "#DCEFE2"
GREEN_D = "#2E8B57"


def canvas(w, h):
    fig = plt.figure(figsize=(w, h))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")
    return fig, ax


def save(fig, name):
    fig.savefig(OUT / f"{name}.png", dpi=300, facecolor="white")
    plt.close(fig)
    print("wrote", name)


def box(ax, x, y, w, h, title=None, body=None, fill=GREY, edge=INK, size=9, title_size=None,
        bold=True, color=INK, align="center", r=0.06, lw=0.9, ls="-"):
    """Rounded box; (x, y) is the bottom-left corner. Title bold, body regular, both centred."""
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle=f"round,pad=0,rounding_size={r}",
                                fc=fill, ec=edge, lw=lw, ls=ls))
    ha = {"center": "center", "left": "left"}[align]
    tx = x + w / 2 if align == "center" else x + 0.1
    lines = []
    if title:
        lines.append((title, title_size or size + 0.5, "bold" if bold else "normal"))
    if body:
        for b in body.split("\n"):
            lines.append((b, size - 0.5, "normal"))
    lh = [s * 1.45 / 72 for _, s, _ in lines]
    total = sum(lh)
    cy = y + h / 2 + total / 2
    for (t, s, wgt), l in zip(lines, lh):
        cy -= l
        ax.text(tx, cy + l * 0.22, t, ha=ha, va="bottom", fontsize=s, fontweight=wgt, color=color)


def header_box(ax, x, y, w, h, title, rows, head=NAVY, fill="white", size=8.5, mono=False):
    """UML-style box: a dark title band and one attribute per line."""
    th = 0.3
    ax.add_patch(Rectangle((x, y), w, h, fc=fill, ec=INK, lw=0.9))
    ax.add_patch(Rectangle((x, y + h - th), w, th, fc=head, ec=INK, lw=0.9))
    ax.text(x + w / 2, y + h - th / 2, title, ha="center", va="center", color="white", fontsize=size + 0.5, fontweight="bold")
    ly = y + h - th - 0.06
    for r in rows:
        ly -= size * 1.5 / 72
        ax.text(x + 0.08, ly, r, ha="left", va="bottom", fontsize=size, family="Consolas" if mono else None, color=INK)


def cylinder(ax, x, y, w, h, title, body=None, fill=BLUE):
    e = 0.16
    ax.add_patch(Rectangle((x, y + e / 2), w, h - e, fc=fill, ec="none"))
    ax.add_patch(Ellipse((x + w / 2, y + e / 2), w, e, fc=fill, ec=INK, lw=0.9))
    ax.plot([x, x], [y + e / 2, y + h - e / 2], color=INK, lw=0.9)
    ax.plot([x + w, x + w], [y + e / 2, y + h - e / 2], color=INK, lw=0.9)
    ax.add_patch(Rectangle((x + 0.005, y + e / 2), w - 0.01, 0.02, fc=fill, ec="none"))
    ax.add_patch(Ellipse((x + w / 2, y + h - e / 2), w, e, fc="white", ec=INK, lw=0.9))
    box(ax, x, y, w, h - e, title, body, fill="none", edge="none")


def arrow(ax, p1, p2, label=None, color=INK, ls="-", lw=1.0, both=False, label_pos=0.5, off=(0, 0.07),
          size=8, rad=0.0, ha="center"):
    st = "<|-|>" if both else "-|>"
    ax.add_patch(FancyArrowPatch(p1, p2, arrowstyle=st, mutation_scale=9, color=color, lw=lw, ls=ls,
                                 shrinkA=0, shrinkB=0, connectionstyle=f"arc3,rad={rad}"))
    if label:
        mx = p1[0] + (p2[0] - p1[0]) * label_pos + off[0]
        my = p1[1] + (p2[1] - p1[1]) * label_pos + off[1]
        ax.text(mx, my, label, ha=ha, va="bottom", fontsize=size, color=color, style="italic")


def diamond(ax, cx, cy, w, h, text, fill=AMBER, size=8):
    ax.add_patch(Polygon([(cx - w / 2, cy), (cx, cy + h / 2), (cx + w / 2, cy), (cx, cy - h / 2)],
                         closed=True, fc=fill, ec=INK, lw=0.9))
    ax.text(cx, cy, text, ha="center", va="center", fontsize=size, color=INK, linespacing=1.15)


# ======================================================================
def context():
    fig, ax = canvas(6.5, 3.3)
    ax.add_patch(FancyBboxPatch((0.15, 0.95), 3.5, 2.2, boxstyle="round,pad=0,rounding_size=0.08",
                                fc="none", ec=TEAL_D, lw=1.1, ls=(0, (4, 3))))
    ax.text(0.28, 2.98, "Trusted: the user and the running SEFS process", fontsize=8, color=TEAL_D, style="italic")
    box(ax, 0.35, 1.45, 1.15, 1.1, "User", "registered\nusername and\npassword", fill=BLUE)
    box(ax, 2.2, 1.25, 1.35, 1.5, "SEFS", "Python package\nand command line\n14 functions", fill=TEAL)
    arrow(ax, (1.5, 2.1), (2.2, 2.1), "calls", off=(0, 0.05))
    arrow(ax, (2.2, 1.75), (1.5, 1.75), "1 / −1, data", off=(0, -0.2))
    cylinder(ax, 4.8, 1.0, 1.6, 2.05, "Working folder", "passwd\nmaster.key\nmasterlist\n<name>.meta\nchunks/<32 hex>")
    arrow(ax, (3.55, 2.2), (4.8, 2.2))
    ax.text(4.22, 2.27, "ciphertext, tags,\ndigests", ha="center", va="bottom", fontsize=7.5, style="italic")
    arrow(ax, (4.8, 1.6), (3.55, 1.6))
    ax.text(4.22, 1.52, "verified\nbefore use", ha="center", va="top", fontsize=7.5, style="italic")
    box(ax, 4.2, 0.08, 2.25, 0.62, "Attacker", "can read and modify any stored file;\ncannot read SEFS process memory", fill=RED, size=8)
    arrow(ax, (5.6, 0.7), (5.6, 1.0), color=RED_D, ls="--", lw=1.1)
    ax.text(5.68, 0.78, "read / tamper", fontsize=8, color=RED_D, style="italic")
    ax.text(0.2, 0.45, "Goals: confidentiality of contents, integrity of\ncontents and metadata, authentication of users", fontsize=8, color=INK)
    save(fig, "d_context")


def architecture():
    fig, ax = canvas(6.5, 4.6)
    bands = [(3.85, "Interface"), (2.95, "Public\nfunctions"), (2.05, "Stored\nobjects"), (1.05, "Primitives\nand utilities"), (0.12, "External\nlibraries")]
    for y, label in bands:
        ax.text(0.05, y + 0.32, label, fontsize=7.5, color="#555555", rotation=0, va="center")
    X0 = 1.0
    box(ax, X0, 3.85, 2.15, 0.62, "Python API", "import sefs", fill=BLUE)
    box(ax, X0 + 2.35, 3.85, 2.15, 0.62, "Command line", "python -m sefs …", fill=BLUE)
    box(ax, X0, 2.95, 1.6, 0.62, "auth.py", "Part 1: five user functions", fill=TEAL)
    box(ax, X0 + 1.8, 2.95, 2.7, 0.62, "fs.py", "Parts 2–3: nine file functions", fill=TEAL)
    box(ax, X0 + 1.8, 2.05, 1.25, 0.62, "chunk.py", "one chunk", fill=GREY)
    box(ax, X0 + 3.25, 2.05, 1.25, 0.62, "meta.py", "meta + list", fill=GREY)
    box(ax, X0, 1.0, 2.0, 0.75, "crypto.py", "AES-128-CTR · HMAC-SHA256\nSHA-256 · PBKDF2 · CSPRNG", fill=AMBER, size=8.5)
    box(ax, X0 + 2.15, 1.0, 1.1, 0.75, "util.py", "atomic writes\nbinary I/O", fill=AMBER, size=8.5)
    box(ax, X0 + 3.4, 1.0, 1.1, 0.75, "config.py", "all format\nconstants", fill=AMBER, size=8.5)
    box(ax, X0, 0.15, 2.0, 0.55, "cryptography", "(OpenSSL) for AES", fill="white", size=8.5)
    box(ax, X0 + 2.15, 0.15, 2.35, 0.55, "Python standard library", "hashlib · hmac · secrets", fill="white", size=8.5)
    # dependencies
    for xa, xb in [(X0 + 1.075, X0 + 0.8), (X0 + 3.425, X0 + 3.15)]:
        arrow(ax, (xa, 3.85), (xb, 3.57))
    arrow(ax, (X0 + 3.425, 3.85), (X0 + 0.8, 3.57), lw=0.8)
    arrow(ax, (X0 + 1.8, 3.26), (X0 + 1.6, 3.26), label=None)
    ax.text(X0 + 1.7, 3.33, "auth", fontsize=7, ha="center", style="italic")
    arrow(ax, (X0 + 2.42, 2.95), (X0 + 2.42, 2.67))
    arrow(ax, (X0 + 3.87, 2.95), (X0 + 3.87, 2.67))
    arrow(ax, (X0 + 0.8, 2.95), (X0 + 0.8, 1.75))
    arrow(ax, (X0 + 2.42, 2.05), (X0 + 1.6, 1.75))
    arrow(ax, (X0 + 3.87, 2.05), (X0 + 2.7, 1.75))
    arrow(ax, (X0 + 1.0, 1.0), (X0 + 1.0, 0.7))
    arrow(ax, (X0 + 2.7, 1.0), (X0 + 2.9, 0.7))
    # storage
    cylinder(ax, 5.7, 1.15, 0.75, 3.0, "", None, fill=BLUE)
    ax.text(6.075, 3.8, "disk", ha="center", fontsize=8, fontweight="bold")
    for i, t in enumerate(["passwd", "master.key", "masterlist", "*.meta", "chunks/"]):
        ax.text(6.075, 3.4 - i * 0.46, t, ha="center", fontsize=6.8, family="Consolas")
    arrow(ax, (X0 + 4.5, 2.36), (5.7, 2.36), ls=":", lw=0.8)
    save(fig, "d_arch")


def keys():
    fig, ax = canvas(6.5, 3.6)
    box(ax, 0.15, 2.75, 1.85, 0.7, "User password", "typed on every call", fill=BLUE)
    box(ax, 0.15, 1.45, 1.85, 0.85, "passwd entry", "salt (32 B)\nPBKDF2-HMAC-SHA1 hash", fill=GREY, size=8.5)
    arrow(ax, (1.07, 2.75), (1.07, 2.3), "PBKDF2, 20,000×", off=(0.08, -0.12), ha="left")
    ax.text(0.15, 1.05, "Verifies the user only;\nno key is derived from it.", fontsize=8, style="italic", color="#555555")
    box(ax, 2.45, 2.75, 1.85, 0.7, "Master key + IV", "master.key (16 B + 16 B)", fill=AMBER)
    box(ax, 2.45, 1.45, 1.85, 0.85, "<name>.meta", "owner, size, chunk list\nwith chunk keys and tags", fill=TEAL, size=8.5)
    arrow(ax, (3.37, 2.75), (3.37, 2.3), "AES-128-CTR", off=(0.08, -0.12), ha="left")
    box(ax, 2.45, 0.2, 1.85, 0.75, "masterlist entry", "SHA-256 of the stored\nmeta file", fill=GREY, size=8.5)
    arrow(ax, (3.37, 1.45), (3.37, 0.95), "SHA-256", off=(0.08, -0.12), ha="left")
    box(ax, 4.75, 1.45, 1.6, 0.85, "Chunk key kᵢ", "16 B, random, new\non every write", fill=TEAL, size=8.5)
    arrow(ax, (4.3, 1.87), (4.75, 1.87))
    ax.text(4.52, 1.95, "holds", ha="center", fontsize=7.5, style="italic")
    box(ax, 4.75, 0.2, 1.6, 0.75, "Chunk i", "AES-128-CTR(kᵢ, IVᵢ)\nHMAC-SHA256(kᵢ)", fill=GREY, size=8.5)
    arrow(ax, (5.55, 1.45), (5.55, 0.95))
    ax.text(5.62, 1.12, "encrypts + MACs", fontsize=7.5, style="italic")
    ax.text(4.75, 2.85, "One secret protects\nthe next level down.", fontsize=8, color="#555555", style="italic")
    save(fig, "d_keys")


def datamodel():
    fig, ax = canvas(6.5, 3.9)
    header_box(ax, 0.1, 2.55, 1.7, 1.2, "passwd", ["username", "salt (32 B, hex)", "hash (20 B, hex)"], mono=False)
    header_box(ax, 0.1, 0.35, 1.7, 1.0, "master.key", ["key (16 B)", "IV (16 B)"])
    header_box(ax, 2.35, 2.75, 1.85, 1.0, "masterlist", ["file name", "SHA-256(meta)"])
    header_box(ax, 2.35, 0.25, 1.85, 2.05, "<name>.meta", ["owner", "number of chunks", "file size", "start chunk name", "end chunk name", "per chunk:", "  name, key, HMAC"], head=TEAL_D)
    header_box(ax, 4.55, 0.6, 1.6, 1.75, "chunks/<name>", ["IV (16 B, plain)", "encrypted:", "  next name (32 B)", "  size (4 B)", "  content (1,024 B)"], head=AMBER_D)
    arrow(ax, (3.27, 2.75), (3.27, 2.3), "1 : 1 digest", off=(0.07, -0.1), ha="left")
    arrow(ax, (1.8, 3.1), (2.35, 1.95), None)
    ax.text(2.12, 2.48, "owns", fontsize=7.5, style="italic")
    arrow(ax, (1.8, 0.85), (2.35, 0.85), None)
    ax.text(1.84, 0.92, "encrypts", fontsize=7.5, style="italic")
    arrow(ax, (4.2, 1.4), (4.55, 1.4), None)
    ax.text(4.22, 1.48, "1 : n", fontsize=7.5, style="italic")
    ax.add_patch(FancyArrowPatch((6.15, 1.95), (6.15, 1.05), arrowstyle="-|>", mutation_scale=9, color=INK, lw=0.9, connectionstyle="arc3,rad=-0.8"))
    ax.text(6.22, 1.45, "next", fontsize=7.5, style="italic")
    ax.text(4.6, 0.3, "chain ends with \"NULL\"", fontsize=7.5, style="italic", color="#555555")
    save(fig, "d_datamodel")


def chunk_layout():
    fig, ax = canvas(6.5, 2.35)
    segs = [("IV", "16 B", 0.9, GREY), ("next chunk name", "32 B", 1.35, TEAL), ("size", "4 B", 0.6, TEAL), ("content, padded with 0x00", "1,024 B", 3.15, TEAL)]
    x = 0.2
    y = 1.05
    offs = ["0", "16", "48", "52", "1,076"]
    for i, (t, n, w, f) in enumerate(segs):
        ax.add_patch(Rectangle((x, y), w, 0.6, fc=f, ec=INK, lw=0.9))
        ax.text(x + w / 2, y + 0.36, t, ha="center", fontsize=8.5, fontweight="bold")
        ax.text(x + w / 2, y + 0.14, n, ha="center", fontsize=8)
        ax.text(x, y + 0.66, offs[i], ha="center", fontsize=7.5, color="#555555")
        x += w
    ax.text(x, y + 0.66, offs[-1], ha="center", fontsize=7.5, color="#555555")
    ax.text(0.2, 1.95, "byte offset", fontsize=7.5, color="#555555", style="italic")
    # braces as lines
    ax.plot([0.2, 1.1], [0.92, 0.92], color=INK, lw=0.8)
    ax.text(0.65, 0.72, "plaintext,\nrandom per write", ha="center", va="top", fontsize=7.5)
    ax.plot([1.1, 6.2], [0.92, 0.92], color=TEAL_D, lw=1.6)
    ax.text(3.65, 0.72, "encrypted with AES-128-CTR (chunk key, IV)", ha="center", va="top", fontsize=8, color=TEAL_D, fontweight="bold")
    ax.plot([0.2, 6.2], [0.32, 0.32], color=AMBER_D, lw=1.6)
    ax.text(3.2, 0.1, "HMAC-SHA256 (chunk key, all 1,076 bytes) → stored in the meta file, checked before decrypting", ha="center", fontsize=8, color=AMBER_D, fontweight="bold")
    save(fig, "d_chunk")


def chain():
    fig, ax = canvas(6.5, 3.0)
    box(ax, 0.2, 2.35, 2.4, 0.5, "masterlist", "doc  SHA-256(doc.meta)", fill=GREY, size=8.5)
    header_box(ax, 2.95, 1.75, 3.4, 1.1, "doc.meta  (encrypted)", ["owner alice01 · 3 chunks · 3,000 bytes", "start A · end C", "A kA tagA | B kB tagB | C kC tagC"], head=TEAL_D, size=8)
    arrow(ax, (2.6, 2.6), (2.95, 2.6))
    xs = [0.45, 2.35, 4.25]
    names = [("Chunk A", "1,024 B · next B"), ("Chunk B", "1,024 B · next C"), ("Chunk C", "952 B · next NULL")]
    for i, (x, (t, b)) in enumerate(zip(xs, names)):
        box(ax, x, 0.3, 1.5, 0.75, t, b, fill=AMBER if i < 2 else AMBER, size=8.5)
        if i < 2:
            arrow(ax, (x + 1.5, 0.67), (xs[i + 1], 0.67))
        arrow(ax, (3.6 + i * 0.95, 1.75), (x + 0.75, 1.05), ls=":", lw=0.8)
    ax.text(6.0, 0.6, "NULL", fontsize=8.5, fontweight="bold")
    arrow(ax, (5.75, 0.67), (5.98, 0.67))
    ax.text(0.2, 1.6, "chunks = max(1, ceil(3000 / 1024)) = 3", fontsize=8, style="italic")
    ax.text(0.2, 1.38, "every chunk but the last is full", fontsize=8, style="italic")
    ax.text(3.0, 1.45, "key + tag per chunk", fontsize=7.5, style="italic", color="#555555")
    save(fig, "d_chain")


def read_flow():
    fig, ax = canvas(6.5, 4.25)
    box(ax, 0.1, 3.2, 1.55, 0.55, "Call", "f, u, p", fill=BLUE, size=8.5)
    D = [(2.55, 3.47, "name valid and\npassword correct?"), (4.55, 3.47, "file listed and\nu is the owner?"),
         (4.55, 2.05, "meta SHA-256 =\nmasterlist digest?"), (2.55, 2.05, "meta decrypts and\nstructure valid?"),
         (0.95, 2.05, "every chunk HMAC\nvalid (before\ndecrypting)?"), (0.95, 0.65, "chain valid: links,\ncount, sizes,\nstart, end?")]
    dw, dh = 1.6, 0.95
    for cx, cy, t in D:
        diamond(ax, cx, cy, dw, dh, t, size=7.3)
    arrow(ax, (1.65, 3.47), (2.55 - dw / 2, 3.47))
    arrow(ax, (2.55 + dw / 2, 3.47), (4.55 - dw / 2, 3.47), "yes", off=(0, 0.04))
    arrow(ax, (4.55, 3.47 - dh / 2), (4.55, 2.05 + dh / 2), "yes", off=(0.08, -0.05), ha="left")
    arrow(ax, (4.55 - dw / 2, 2.05), (2.55 + dw / 2, 2.05), "yes", off=(0, 0.04))
    arrow(ax, (2.55 - dw / 2, 2.05), (0.95 + dw / 2, 2.05), "yes", off=(0, 0.04))
    arrow(ax, (0.95, 2.05 - dh / 2), (0.95, 0.65 + dh / 2), "yes", off=(0.08, -0.05), ha="left")
    box(ax, 2.35, 0.37, 1.65, 0.56, "Perform operation", "return data / 1", fill=GREEN, size=8.5)
    arrow(ax, (0.95 + dw / 2, 0.65), (2.35, 0.65), "yes", off=(0, 0.04))
    box(ax, 5.2, 0.37, 1.2, 0.56, "Fail closed", "return −1 / None", fill=RED, size=8.5)
    # all "no" edges to the error box
    ax.plot([5.35, 6.3, 6.3], [3.47, 3.47, 0.93], color=RED_D, lw=0.9)
    arrow(ax, (6.3, 1.2), (6.3, 0.93), color=RED_D)
    ax.text(5.42, 3.53, "no", fontsize=7.5, color=RED_D, style="italic")
    ax.plot([2.55, 2.55, 6.3], [3.47 + dh / 2, 4.12, 4.12], color=RED_D, lw=0.9)
    ax.plot([6.3, 6.3], [4.12, 3.47], color=RED_D, lw=0.9)
    ax.text(2.62, 4.0, "no", fontsize=7.5, color=RED_D, style="italic")
    ax.plot([5.35, 6.3], [2.05, 2.05], color=RED_D, lw=0.9)
    ax.text(5.42, 2.11, "no", fontsize=7.5, color=RED_D, style="italic")
    ax.plot([2.55, 2.55, 6.3], [2.05 - dh / 2, 1.35, 1.35], color=RED_D, lw=0.9)
    ax.text(2.62, 1.4, "no", fontsize=7.5, color=RED_D, style="italic")
    ax.plot([0.95 - dw / 2, 0.08, 0.08, 6.3], [2.05, 2.05, 0.12, 0.12], color=RED_D, lw=0.9)
    ax.plot([6.3, 6.3], [0.12, 0.37], color=RED_D, lw=0.9)
    ax.text(0.12, 2.11, "no", fontsize=7.5, color=RED_D, style="italic")
    ax.plot([0.95, 0.95], [0.65 - dh / 2, 0.12], color=RED_D, lw=0.9)
    ax.text(1.0, 0.13, "no", fontsize=7.5, color=RED_D, style="italic", va="bottom")
    save(fig, "d_flow")


def write_seq():
    fig, ax = canvas(6.5, 3.2)
    steps = [
        ("1  Verify", "whole file via the\nread path", BLUE),
        ("2  Rebuild", "new plaintext with\nthe insert applied", BLUE),
        ("3  New chunks", "fresh key + IV each;\nnew random names", TEAL),
        ("4  New meta", "atomic replace of\n<name>.meta", AMBER),
        ("5  Masterlist", "atomic replace of\nthe digest entry", AMBER),
        ("6  Clean up", "delete the old\nchunk files", GREY),
    ]
    w, gap = 0.95, 0.12
    for i, (t, b, f) in enumerate(steps):
        x = 0.15 + i * (w + gap)
        box(ax, x, 1.7, w, 0.95, t, b, fill=f, size=7.4, title_size=8.3)
        if i < 5:
            arrow(ax, (x + w, 2.17), (x + w + gap, 2.17))
    # outcome bands
    def band(x1, x2, y, text, fc, ec):
        ax.add_patch(Rectangle((x1, y), x2 - x1, 0.42, fc=fc, ec=ec, lw=0.8))
        ax.text((x1 + x2) / 2, y + 0.21, text, ha="center", va="center", fontsize=7.6)
    x_of = lambda i: 0.15 + i * (w + gap)
    band(x_of(0), x_of(3) + 0.02, 1.05, "crash here: old version intact (new chunks unreferenced)", GREEN, GREEN_D)
    band(x_of(3) + 0.02, x_of(5) - gap / 2, 1.05, "crash here: integrity check fails", RED, RED_D)
    band(x_of(5) - gap / 2, x_of(5) + w, 1.05, "new version", GREEN, GREEN_D)
    ax.text(0.15, 0.62, "Every individual file is written to a temporary name, flushed to disk and renamed, so no file is ever half-written.", fontsize=7.8)
    ax.text(0.15, 0.4, "In the short window between steps 4 and 5 the meta digest does not match the masterlist, so the file is", fontsize=7.8)
    ax.text(0.15, 0.18, "reported as damaged and no data is returned: SEFS fails closed rather than returning wrong data.", fontsize=7.8)
    ax.text(0.15, 2.85, "write_to_file(f, position, content, u, p)", fontsize=9, family="Consolas", fontweight="bold")
    save(fig, "d_write")


def method():
    fig, ax = canvas(6.5, 3.5)
    ax.text(0.1, 3.25, "Phase A: build the system", fontsize=9, fontweight="bold", color=TEAL_D)
    A = [("Specification", "brief + clarifications\nQ1–Q8 settled"), ("Implement", "Parts 1–3\nin Python"), ("Verify", "18 tests + demos\n(52/52 checks)"), ("Freeze", "tag sefs-v1.0")]
    for i, (t, b) in enumerate(A):
        x = 0.1 + i * 1.62
        box(ax, x, 2.35, 1.42, 0.75, t, b, fill=TEAL, size=8)
        if i < 3:
            arrow(ax, (x + 1.42, 2.72), (x + 1.62, 2.72))
    ax.text(0.1, 1.95, "Phase B: controlled experiment", fontsize=9, fontweight="bold", color=AMBER_D)
    box(ax, 0.1, 0.55, 1.3, 1.2, "Seed faults", "20 bugs, 5 per\narea, hidden from\ntesters and AI", fill=RED, size=8)
    box(ax, 1.75, 1.05, 1.75, 0.7, "Manual arm (first)", "tester, no AI,\n120-min budget", fill=BLUE, size=8)
    box(ax, 1.75, 0.15, 1.75, 0.75, "AI-assisted arm", "isolated agent, 5 prompts;\ntester reviews each", fill=BLUE, size=8)
    box(ax, 3.85, 0.55, 1.25, 1.2, "Score", "every suite vs\nevery fault;\ncoverage", fill=AMBER, size=8)
    box(ax, 5.35, 0.55, 1.05, 1.2, "Analyse", "Wilson CI,\nMcNemar,\nbootstrap", fill=AMBER, size=8)
    arrow(ax, (1.4, 1.35), (1.75, 1.4))
    arrow(ax, (1.4, 0.95), (1.75, 0.55))
    arrow(ax, (3.5, 1.4), (3.85, 1.3))
    arrow(ax, (3.5, 0.55), (3.85, 0.95))
    arrow(ax, (5.1, 1.15), (5.35, 1.15))
    arrow(ax, (5.62, 2.35), (4.5, 1.75), ls=":", lw=0.8)
    ax.text(5.1, 2.0, "frozen code", fontsize=7.5, style="italic")
    save(fig, "d_method")


def interop():
    fig, ax = canvas(6.5, 2.7)
    box(ax, 0.15, 0.55, 1.45, 1.8, "Group 6", "our SEFS\n(Python)", fill=TEAL)
    box(ax, 4.9, 0.55, 1.45, 1.8, "Group 3", "their SEFS", fill=BLUE)
    box(ax, 1.95, 1.65, 2.6, 0.62, "Our package", "status: built, self-check 8/8", fill=GREEN, size=8.5)
    box(ax, 1.95, 0.63, 2.6, 0.62, "Group 3's package", "status: awaited", fill=AMBER, size=8.5)
    arrow(ax, (1.6, 1.55), (4.9, 1.55), "they decrypt ours with their code", off=(0, -0.2), color=TEAL_D)
    arrow(ax, (4.9, 0.5), (1.6, 0.5), "we decrypt theirs with our code (tools/interop.py)", off=(0, -0.2), color=AMBER_D)
    ax.text(0.15, 2.5, "Each package: passwd · throwaway master.key · masterlist · *.meta · chunks/ · original plaintexts", fontsize=8, style="italic")
    save(fig, "d_interop")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for f in (context, architecture, keys, datamodel, chunk_layout, chain, read_flow, write_seq, method, interop):
        f()
