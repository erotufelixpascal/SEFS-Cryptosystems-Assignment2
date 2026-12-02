"""Part 4 interoperability: build our exchange package and check a partner's package.

    python tools\\interop.py outgoing --group "Group 3"
        Builds interop\\group3\\outgoing\\ (a throwaway master.key, user group6user, the six
        agreed test files encrypted with our SEFS) and zips it for the partner group.

    python tools\\interop.py incoming interop\\group3\\incoming -u THEIR_USER -p THEIR_PW --group "Group 3" --log
        Runs every Part 4 check on the partner's package with our code and, with --log,
        appends one row per check to logs\\interop_log.csv.

The package layout follows docs/PART4_INTEROPERABILITY.md: passwd, master.key, masterlist,
*.meta, chunks/ and the original plaintexts in originals/ for byte-for-byte comparison.
"""

import argparse
import csv
import datetime as dt
import hashlib
import os
import random
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "src"))
import sefs  # noqa: E402

USER, PASSWORD = "group6user", "Interop#2026"
LOG = ROOT / "logs" / "interop_log.csv"
LOG_FIELDS = ["date", "group", "direction", "file_or_entry", "result", "mismatch", "resolution"]


def test_files() -> dict[str, bytes]:
    """The six agreed test files. Deterministic, so both groups can regenerate them."""
    rnd = random.Random(2026)
    binary = bytearray(rnd.randbytes(2000))
    binary[0:5] = b"\x00\x0d\x0a\x1a\xff"  # NUL, CR, LF, Ctrl-Z, 0xFF: catch text-mode bugs
    text = (b"SEFS interoperability test file from Group 6. " * 70)
    return {
        "empty": b"",
        "small": text[:100],
        "exact": text[:1024],
        "twochunk": text[:1025],
        "multi": text[:3000],
        "binary": bytes(binary),
    }


def slug(group: str) -> str:
    return "".join(c for c in group.lower() if c.isalnum())


def outgoing(a) -> int:
    out = ROOT / "interop" / slug(a.group) / "outgoing"
    if out.exists():
        if not a.force:
            print(f"{out} exists; use --force to rebuild it (a new throwaway key is made)")
            return 1
        shutil.rmtree(out)
    out.mkdir(parents=True)
    files = test_files()
    cwd = os.getcwd()
    os.chdir(out)
    try:
        if a.key:
            shutil.copyfile(a.key, sefs.config.MASTER_KEY_FILE)
        elif sefs.generate_master_key() != sefs.OK:
            print("could not create master.key"); return 1
        assert sefs.register_user(USER, PASSWORD, sefs.config.PASSWD_FILE) == sefs.OK
        os.mkdir("originals")
        for name, data in files.items():
            Path(name).write_bytes(data)
            r = sefs.encrypt_file(name, USER, PASSWORD)
            print(f"encrypt {name:9} {len(data):5} B  {'OK' if r == sefs.OK else 'ERROR'}")
            if r != sefs.OK:
                return 1
            shutil.move(name, Path("originals") / name)  # plaintexts kept apart from SEFS files
        health = sefs.system_health_check(USER, PASSWORD)
        print("health check:", "OK" if health == sefs.OK else "ERROR")
        if health != sefs.OK:
            return 1
        rows = ["file,size_bytes,chunks,sha256"]
        for name, data in files.items():
            rows.append(f"{name},{len(data)},{max(1, -(-len(data) // 1024))},{hashlib.sha256(data).hexdigest()}")
        Path("MANIFEST.csv").write_text("\n".join(rows) + "\n", encoding="ascii", newline="\n")
        Path("README_FOR_PARTNER.md").write_text(partner_readme(a.group), encoding="utf-8", newline="\n")
        Path("RESULTS_TEMPLATE.csv").write_text(results_template(), encoding="ascii", newline="\n")
    finally:
        os.chdir(cwd)
    zpath = out.parent / f"Group6_SEFS_interop_package_for_{slug(a.group)}.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(out.rglob("*")):
            if p.is_file():
                z.write(p, p.relative_to(out).as_posix())
    print(f"\npackage: {out}\nzip:     {zpath}")
    return 0


def partner_readme(group: str) -> str:
    return f"""# Group 6 SEFS interoperability package for {group}

This folder was produced with Group 6's SEFS (pure Python). Please check that your
implementation can use it, then fill in RESULTS_TEMPLATE.csv and send it back.

## Credentials (throwaway, used only for this exchange)

- master.key: included (16-byte AES key followed by the 16-byte master IV, raw bytes)
- user: `{USER}`   password: `{PASSWORD}`

## Contents

| Path | What it is |
|---|---|
| `passwd` | one line per user: `user:salthex:hashhex` (PBKDF2-HMAC-SHA1, 20,000 iterations, 32-byte salt, 20-byte hash, lowercase hex, `\\n` line ends) |
| `master.key` | throwaway master key + IV |
| `masterlist` | plaintext; one line per file: file name and SHA-256 of its meta file |
| `*.meta` | meta files, AES-128-CTR under the master key and master IV |
| `chunks/` | 1,076-byte chunks: 16-byte IV + AES-128-CTR(32-byte next name, 4-byte big-endian size, 1,024 content bytes padded with 0x00); HMAC-SHA256 over IV + ciphertext, stored in the meta file |
| `originals/` | the six plaintexts, for byte-for-byte comparison |
| `MANIFEST.csv` | size, expected chunk count and SHA-256 of each plaintext |

Full byte-level format: docs/FILE_FORMAT.md in https://github.com/erotufelixpascal/SEFS-Cryptosystems-Assignment2

## Checks to run with your code (in this folder)

1. `{USER}` / `{PASSWORD}` logs in (your match_user / login).
2. System health check returns OKAY.
3. For each file in MANIFEST.csv: file size matches; decrypting it gives exactly the bytes in `originals/`.
4. Boundary read: `multi`, position 1020, length 10, equals bytes 1020-1029 of `originals/multi`.

Please also send us your own package in the same layout (your passwd, master.key,
masterlist, meta files, chunks and originals) with a test user and password.
"""


def results_template() -> str:
    rows = ["check,result (pass/fail),details if failed", "login,,", "health,,"]
    for name in test_files():
        rows += [f"size {name},,", f"decrypt {name},,"]
    rows.append("read multi 1020 10,,")
    return "\n".join(rows) + "\n"


def incoming(a) -> int:
    pkg = Path(a.package).resolve()
    if not pkg.is_dir():
        print(f"{pkg} is not a folder (unzip their package first)"); return 1
    originals = Path(a.originals).resolve() if a.originals else pkg / "originals"
    results: list[tuple[str, bool, str]] = []
    cwd = os.getcwd()
    os.chdir(pkg)
    try:
        u, p = a.user, a.password
        ok = sefs.match_user(u, p, sefs.config.PASSWD_FILE) == sefs.OK
        results.append(("passwd", ok, "" if ok else "their passwd entry does not verify with our code"))
        ok = sefs.system_health_check(u, p) == sefs.OK
        results.append(("health", ok, "" if ok else "system health check failed"))
        names = sefs.meta.masterlist_names() or []
        if not names:
            results.append(("masterlist", False, "masterlist missing or unreadable"))
        for name in names:
            orig = originals / name
            expected = orig.read_bytes() if orig.is_file() else None
            size = sefs.file_size(name, u, p)
            if expected is None:
                results.append((name, False, f"no original in {originals.name}/ to compare with (size reported {size})"))
                continue
            problems = []
            if size != len(expected):
                problems.append(f"size {size}, expected {len(expected)}")
            tmp = pkg / f"_decrypted_{name}"
            if sefs.decrypt_file(name, str(tmp), u, p) != sefs.OK:
                problems.append("decrypt failed")
            else:
                got = tmp.read_bytes()
                tmp.unlink()
                if got != expected:
                    diff = next((i for i in range(min(len(got), len(expected))) if got[i] != expected[i]), min(len(got), len(expected)))
                    problems.append(f"decrypted bytes differ from byte {diff}")
            if len(expected) > 1030:
                part = sefs.read_from_file(name, 1020, 10, u, p)
                if part != expected[1020:1030]:
                    problems.append("boundary read at 1020 (10 bytes) wrong")
            results.append((name, not problems, "; ".join(problems)))
    finally:
        os.chdir(cwd)
    for what, ok, why in results:
        print(f"{'PASS' if ok else 'FAIL'}  {what:10} {why}")
    passed = sum(ok for _, ok, _ in results)
    print(f"\n{passed}/{len(results)} checks passed")
    if a.log:
        new = not LOG.exists() or LOG.stat().st_size == 0
        with LOG.open("a", newline="", encoding="utf-8") as f:
            w = csv.DictWriter(f, LOG_FIELDS, lineterminator="\n")
            if new:
                w.writeheader()
            today = dt.date.today().isoformat()
            for what, ok, why in results:
                w.writerow({"date": today, "group": a.group, "direction": "incoming", "file_or_entry": what,
                            "result": "pass" if ok else "fail", "mismatch": why, "resolution": ""})
        print(f"logged {len(results)} rows to {LOG.relative_to(ROOT)}")
    return 0 if passed == len(results) else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    o = sub.add_parser("outgoing", help="build our package for a partner group")
    o.add_argument("--group", required=True, help='partner group, e.g. "Group 3"')
    o.add_argument("--key", help="use this agreed master.key instead of a fresh throwaway one")
    o.add_argument("--force", action="store_true", help="rebuild an existing package")
    i = sub.add_parser("incoming", help="check a partner's package with our code")
    i.add_argument("package", help="folder with their passwd, master.key, masterlist, *.meta, chunks/")
    i.add_argument("-u", "--user", required=True)
    i.add_argument("-p", "--password", required=True)
    i.add_argument("--group", required=True)
    i.add_argument("--originals", help="folder with their plaintexts (default: PACKAGE/originals)")
    i.add_argument("--log", action="store_true", help="append the results to logs/interop_log.csv")
    a = ap.parse_args()
    return outgoing(a) if a.cmd == "outgoing" else incoming(a)


if __name__ == "__main__":
    sys.exit(main())
