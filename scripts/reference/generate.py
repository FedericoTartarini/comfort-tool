# /// script
# requires-python = ">=3.12"
# dependencies = ["pythermalcomfort==4.8.1", "scipy"]
# ///
"""Fill the browser tests' reference files with pythermalcomfort's results.

Each file in ``tests/browser/reference/`` names a model, how pythermalcomfort is
called for it, and cases written as a person types them into the app: in the
case's unit system, in whichever entry mode the keys name (``operative_tmp``,
``dew_point_tmp``, ``hr`` ...). For every case this script works out the SI
inputs pythermalcomfort takes, the way the app does but with pythermalcomfort's
own functions, calls the model, and writes both back into the case as
``library_inputs`` and ``expected``. Everything else in the file is left as
written, the hand-recorded ``cbe_tool`` values among it.

Run from the repository root:

    uv run scripts/reference/generate.py

A file whose case pythermalcomfort cannot reproduce stops the script with the
case's name, rather than writing a guess.

The header pins pythermalcomfort to the version jsthermalcomfort is compared
with, because the app follows the library (ADR-0002 decision 82). Before it
writes anything, the script reads that version from the library's parity data,
at the tag the app's ``package.json`` installs, in the local jsthermalcomfort
checkout. It stops when the pin differs, naming the version to pin. So after
``npm install jsthermalcomfort@<version>``, run this script: it either confirms
the pin or says what to change.
"""

import inspect
import json
import math
import subprocess
import warnings
from importlib import import_module
from importlib.metadata import version
from pathlib import Path

from pythermalcomfort import models
from pythermalcomfort.clothing import clo_dynamic_ashrae, clo_dynamic_iso
from pythermalcomfort.environment import v_relative
from pythermalcomfort.psychrometrics import psy_ta_rh
from scipy.optimize import brentq

APP = Path(__file__).resolve().parents[2]
REFERENCE = APP / "tests" / "browser" / "reference"
# The local checkout of jsthermalcomfort's repository (AGENTS.md). A worktree of
# this repository sits beside the main checkout, so both look for it there.
LIBRARY_CHECKOUT = APP.parent / "jsthermalcomfort"

# The app's default atmospheric pressure, 101 325 Pa; no case changes it yet.
P_ATM = 101325

TEMPERATURES = {"tdb", "tr", "operative_tmp", "dew_point_tmp", "wet_bulb_tmp", "t_running_mean"}
AIR_SPEEDS = {"v", "vr"}
UNCHANGED = {"rh", "met", "clo", "clo_dynamic"}
FPM = 0.00508  # 1 ft/min in m/s, exact

# The humidity a case may enter, each as pythermalcomfort's psy_ta_rh reports it.
HUMIDITY_FIELDS = {"hr": "hr", "dew_point_tmp": "dew_point_tmp", "wet_bulb_tmp": "wet_bulb_tmp"}


def to_si(key: str, value: float, units: str) -> float:
    """A typed value in the SI unit pythermalcomfort takes."""
    if key in UNCHANGED:
        return value
    if key == "hr":  # g/kg in SI, lb/klb in IP: both are kg/kg times 1000
        return value / 1000
    if units == "SI":
        return value
    if units != "IP":
        raise ValueError(f"unknown unit system {units!r}")
    if key in TEMPERATURES:
        return (value - 32) * 5 / 9
    if key in AIR_SPEEDS:
        return value * FPM
    raise ValueError(f"no IP conversion for {key!r}")


def relative_humidity(key: str, value: float, tdb: float) -> float:
    """The relative humidity at which psy_ta_rh reports the entered humidity."""
    field = HUMIDITY_FIELDS[key]
    return brentq(
        lambda rh: getattr(psy_ta_rh(tdb, rh, p_atm=P_ATM), field) - value,
        1e-9,
        100,
        xtol=1e-12,
    )


def library_inputs(case: dict, call: dict, parameters: set[str]) -> dict:
    """The SI keyword arguments pythermalcomfort takes for this case, among `parameters`, the model's."""
    si = {key: to_si(key, value, case["units"]) for key, value in case["inputs"].items()}

    if "operative_tmp" in si:
        si["tdb"] = si["tr"] = si.pop("operative_tmp")

    for key in HUMIDITY_FIELDS:
        if key in si:
            si["rh"] = relative_humidity(key, si.pop(key), si["tdb"])

    # The app derives the relative air speed only for a model that takes `vr`.
    v = si.get("v")
    if v is not None and "vr" in parameters and "v" not in parameters:
        si["vr"] = v_relative(v, si["met"]).item()
        del si["v"]

    if "clo_dynamic" in si:
        si["clo"] = si.pop("clo_dynamic")
    elif call.get("clothing_correction") == "clo_dynamic_ashrae":
        si["clo"] = clo_dynamic_ashrae(si["clo"], si["met"]).item()
    elif call.get("clothing_correction") == "clo_dynamic_iso":
        if v is None:
            raise ValueError("clo_dynamic_iso takes the air speed v, and the case entered none")
        si["clo"] = clo_dynamic_iso(si["clo"], si["met"], v).item()

    return si


def plain(value):
    """A numpy scalar as the JSON value it stands for."""
    if hasattr(value, "item"):
        value = value.item()
    if isinstance(value, float) and not math.isfinite(value):
        return None
    return value


def bin_of(value: float, rule: dict) -> str:
    """The label of the bin `value` falls below the edge of."""
    x = abs(value) if rule.get("absolute") else value
    for edge, label in zip(rule["edges"], rule["labels"]):
        if x < edge:
            return label
    raise ValueError(f"{value} is past the last edge")


def enum_value(call: dict, key: str, value):
    """An option as pythermalcomfort takes it: a member of the class `call["enums"]` names, else as written."""
    path = call.get("enums", {}).get(key)
    if path is None:
        return value
    module, name = path.split(":")
    return getattr(getattr(import_module(module), name), value)


def library_pythermalcomfort() -> str | None:
    """The pythermalcomfort version jsthermalcomfort's parity data was made with, at the version the app installs.

    Read from the tag in the local jsthermalcomfort checkout beside this repository, as its
    ``tests/parity/data/*.json`` header records it; ``None`` when the checkout or the tag is missing.
    """
    library = json.loads((APP / "package.json").read_text())["dependencies"]["jsthermalcomfort"]
    data = subprocess.run(
        ["git", "-C", str(LIBRARY_CHECKOUT), "show", f"v{library}:tests/parity/data/pmv_ppd_ashrae.json"],
        capture_output=True,
        text=True,
    )
    if data.returncode != 0:
        print(f"Could not read jsthermalcomfort v{library}'s parity data from {LIBRARY_CHECKOUT}: {data.stderr.strip()}")
        print(f"Run `git -C {LIBRARY_CHECKOUT} fetch --tags` to check the pin against the library.")
        return None
    return json.loads(data.stdout)["header"]["packages"]["pythermalcomfort"]


def fill(reference: dict) -> None:
    call = reference["call"]
    function = getattr(models, call["function"])
    derived = reference.get("derived", {})
    for case in reference["cases"]:
        try:
            inputs = library_inputs(case, call, set(inspect.signature(function).parameters))
        except Exception as error:
            raise SystemExit(f"{reference['model']}: {case['name']}: {error}") from error
        options = {key: enum_value(call, key, value) for key, value in case.get("options", {}).items()}
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter("always")
            result = function(**inputs, **options, **call.get("fixed", {}))
        expected = {}
        for key in reference["outputs"]:
            if key in derived:
                rule = derived[key]
                expected[key] = bin_of(getattr(result, rule["from"]), rule)
            else:
                expected[key] = plain(getattr(result, key))
        case["library_inputs"] = {key: round(value, 12) for key, value in inputs.items()}
        case["expected"] = expected
        messages = sorted({str(warning.message) for warning in caught if "deprecated" not in str(warning.message)})
        if messages:
            case["pythermalcomfort_warnings"] = messages
        else:
            case.pop("pythermalcomfort_warnings", None)
    reference["generated_by"] = {"pythermalcomfort": version("pythermalcomfort"), "script": "scripts/reference/generate.py"}


def dumps(value, indent: int = 0) -> str:
    """JSON with each short object or list of plain values on one line, the rest indented."""
    line = json.dumps(value, ensure_ascii=False, separators=(", ", ": "))
    flat = isinstance(value, dict) and all(not isinstance(v, (dict, list)) for v in value.values())
    flat = flat or (isinstance(value, list) and all(not isinstance(v, (dict, list)) for v in value))
    if (flat and len(line) <= 140) or not isinstance(value, (dict, list)):
        return line
    pad = "  " * (indent + 1)
    if isinstance(value, list):
        items = [pad + dumps(v, indent + 1) for v in value]
        return "[\n" + ",\n".join(items) + "\n" + "  " * indent + "]"
    items = [f"{pad}{json.dumps(k, ensure_ascii=False)}: {dumps(v, indent + 1)}" for k, v in value.items()]
    return "{\n" + ",\n".join(items) + "\n" + "  " * indent + "}"


def main() -> None:
    pinned = version("pythermalcomfort")
    expected = library_pythermalcomfort()
    if expected is not None and expected != pinned:
        raise SystemExit(
            f"jsthermalcomfort is compared with pythermalcomfort {expected}, and this script pins {pinned}. "
            f"Change the pin in this script's header to {expected} and run it again."
        )
    for path in sorted(REFERENCE.glob("*.json")):
        reference = json.loads(path.read_text())
        fill(reference)
        path.write_text(dumps(reference) + "\n")
        print(f"{path.name}: {len(reference['cases'])} cases")


if __name__ == "__main__":
    main()
