/**
 * How every registered declaration's `run` calls its library function, in the
 * two ways the compiler cannot see: each quantity key of the inputs object has
 * to carry that quantity's own number (ADR-0002 decision 34); and each option
 * has to sit under the key its `key` names, since the key and the property are
 * spelled separately in the declaration (decision 36). What `run` returns is
 * the sibling `modelDeclarationRun.test.ts`'s.
 */
import { describe, expect, it, vi } from "vitest";
import { pmv_ppd_ashrae, pmv_ppd_iso, wind_chill_temperature } from "jsthermalcomfort";
import { registeredModels } from "$lib/models";
import { phs } from "$lib/models/phs";
import { pmvPpdAshrae } from "$lib/models/pmvPpdAshrae";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { windChillTemperature } from "$lib/models/windChillTemperature";
import { declaredChoice, declaredSwitch } from "./declarationTestSlots";
import { toLibraryUnits, inputsReader, optionsReader, resolveQuantities } from "./libraryInputs";
import {
  choiceValuesOf,
  declaredQuantitiesOf,
  optionsOf,
  type LibraryInputs,
  type ModelDeclaration,
  type OptionSpec,
  type OptionsReader,
  type OptionValue,
  type SwitchOption,
} from "./modelDeclaration";
import { runOn } from "./modelRun";
import { DEFAULT_ATMOSPHERIC_PRESSURE, quantityFor, type Quantity } from "./quantities";
import { defaultSlot } from "./slot";

/** The arguments of the last call of each library function, by export name. */
const lastCalls = vi.hoisted(() => new Map<string, readonly unknown[]>());

// Every function the package exports, wrapped to record its arguments and
// otherwise unchanged. A declaration imports its function from the package,
// so its `run` calls the wrapper.
vi.mock("jsthermalcomfort", async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return Object.fromEntries(
    Object.entries(actual).map(([name, value]) => {
      if (typeof value !== "function") {
        return [name, value];
      }
      const original = value as (...args: unknown[]) => unknown;
      return [
        name,
        (...args: unknown[]) => {
          lastCalls.set(name, args);
          return original(...args);
        },
      ];
    }),
  );
});

/** The switch PMV (ASHRAE 55) reads through `run`'s second reader. */
const airSpeedControl = declaredSwitch(pmvPpdAshrae);

/** The inputs object of the last call `model.run` made to the library function it is named after. */
function receivedInputs(model: ModelDeclaration, inputs: LibraryInputs, options: OptionsReader): Readonly<Record<string, unknown>> {
  lastCalls.delete(model.info.name);
  model.run(inputs, options);
  const received = lastCalls.get(model.info.name)?.[0];
  if (typeof received !== "object" || received === null) {
    throw new Error(`${model.info.name}'s run did not call the library function it is named after with an inputs object`);
  }
  return received as Readonly<Record<string, unknown>>;
}

/**
 * The quantity keys of the inputs object `model.run` hands its library
 * function whose number is not the one `model.run` was given for that
 * quantity. The values are the model's own resolved defaults, each moved by a
 * different thousandth so that no two quantities share a number and the
 * kernel still runs on numbers it runs on in the app, then put in the units
 * the model's info gives each key, as the page's run puts them
 * (`toLibraryUnits`, ADR-0002 decision 104 rule 6). A key whose quantity the
 * slot does not hold, a literal, has no number to compare and is skipped; the
 * rest are the ones the compiler cannot pair.
 */
function mispairedKeys(model: ModelDeclaration): { checked: string[]; mispaired: string[] } {
  const slot = defaultSlot(model);
  const distinct = new Map<Quantity, number>(
    [...resolveQuantities(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE)].map(([quantity, value], index) => [quantity, value + (index + 1) / 1000]),
  );
  const sent = toLibraryUnits(distinct, model);
  expect(new Set(sent.values()).size, `${model.info.name} distinct values`).toBe(sent.size);
  const received = receivedInputs(model, inputsReader(sent), optionsReader(slot.options));
  const checked: string[] = [];
  const mispaired: string[] = [];
  for (const [key, value] of Object.entries(received)) {
    const quantity = quantityFor(key);
    if (!quantity || !sent.has(quantity)) continue;
    checked.push(key);
    if (value !== sent.get(quantity)) mispaired.push(key);
  }
  return { checked, mispaired };
}

describe("run's inputs object", () => {
  it("carries each quantity's own number under that quantity's key, for every registered model", () => {
    for (const model of registeredModels) {
      const { checked, mispaired } = mispairedKeys(model);
      // A `run` that passed no quantity would pass vacuously.
      expect(checked.length, model.info.name).toBeGreaterThan(0);
      expect(mispaired, model.info.name).toEqual([]);
    }
  });

  it("catches two quantities in each other's place, which is all the compiler cannot see", () => {
    // The same swap in the real declaration is what the registry test above
    // catches and `npm run check` does not, because both keys are numbers.
    // Written out rather than wrapped: spreading `inputs` would read every
    // quantity, and throw on the first one the slot does not hold.
    const swapped = {
      ...pmvPpdIso,
      run: (inputs: LibraryInputs) =>
        pmv_ppd_iso({
          tdb: inputs.tr,
          tr: inputs.tdb,
          vr: inputs.vr,
          rh: inputs.rh,
          met: inputs.met,
          clo: inputs.clo,
          limit_inputs: false,
          round_output: false,
        }),
    } satisfies ModelDeclaration;
    expect(mispairedKeys(swapped).mispaired).toEqual(["tdb", "tr"]);
  });

  it("catches the swap where a key is converted to another unit, `wind_chill_temperature`'s `v` in km/h", () => {
    const swapped = {
      ...windChillTemperature,
      run: (inputs: LibraryInputs) => wind_chill_temperature({ tdb: inputs.v, v: inputs.tdb, round_output: false }),
    } satisfies ModelDeclaration;
    expect(mispairedKeys(windChillTemperature)).toEqual({ checked: ["tdb", "v"], mispaired: [] });
    expect(mispairedKeys(swapped).mispaired).toEqual(["tdb", "v"]);
  });

  it("pairs every quantity for a model that also reads an option", () => {
    expect(mispairedKeys(pmvPpdAshrae)).toEqual({ checked: ["tdb", "tr", "vr", "rh", "met", "clo"], mispaired: [] });
  });

  // The library's default external work, 0, is the one source (ADR-0002 decision 93, rule 3).
  it.each([
    { model: pmvPpdAshrae, withNoWork: (received: object) => pmv_ppd_ashrae({ ...(received as Parameters<typeof pmv_ppd_ashrae>[0]), wme: 0 }) },
    { model: pmvPpdIso, withNoWork: (received: object) => pmv_ppd_iso({ ...(received as Parameters<typeof pmv_ppd_iso>[0]), wme: 0 }) },
  ])("carries no `wme` from $model.info.label, and gives the numbers a call with `wme: 0` gives", ({ model, withNoWork }) => {
    const slot = defaultSlot(model);
    const received = receivedInputs(model, inputsReader(toLibraryUnits(resolveQuantities(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE), model)), optionsReader(slot.options));

    expect(received).not.toHaveProperty("wme");
    expect(runOn(slot, model, DEFAULT_ATMOSPHERIC_PRESSURE)).toEqual(withNoWork(received));
  });
});

/**
 * Type-level proof, compiled by `npm run check` and never called: the
 * library's inputs types are what make the compiler check each key, so each
 * `@ts-expect-error` here fails the build the day it stops doing so. Exported
 * only because `noUnusedLocals` would otherwise flag it.
 */
export function inputsTypeProof(inputs: LibraryInputs, options: OptionsReader): void {
  // Spread only where every key is a required quantity, which a wrong key
  // turns into a missing one; the key under test is always written inline.
  const withoutClothingInsulation = { tdb: inputs.tdb, tr: inputs.tr, vr: inputs.vr, rh: inputs.rh, met: inputs.met };
  pmv_ppd_iso({ ...withoutClothingInsulation, clo: inputs.clo, wme: 0, limit_inputs: false });
  // @ts-expect-error a missing required key: the quantity `clo` is forgotten
  pmv_ppd_iso({ ...withoutClothingInsulation, wme: 0 });
  // @ts-expect-error a misspelt key: the library spells it `limit_inputs`
  pmv_ppd_iso({ ...withoutClothingInsulation, clo: inputs.clo, limit_input: false });
  const ashrae = { ...withoutClothingInsulation, clo: inputs.clo };
  pmv_ppd_ashrae({ ...ashrae, airspeed_control: options(airSpeedControl) });
  // @ts-expect-error the reader itself, not its answer: the key takes the boolean `options(…)` returns
  pmv_ppd_ashrae({ ...ashrae, airspeed_control: options });
}

/** The values `option` may take: a switch's two, and a choice's the model info allows (ADR-0002 decision 93, rule 10). */
function valuesOf(model: ModelDeclaration, option: OptionSpec): readonly OptionValue[] {
  return option.kind === "switch" ? [true, false] : choiceValuesOf(model, option);
}

/** The arguments `model.run` hands the library function it is named after, with `option` at `value` and everything else at the model's defaults. */
function argumentsWith(model: ModelDeclaration, option: OptionSpec, value: OptionValue): readonly unknown[] {
  const slot = defaultSlot(model);
  lastCalls.delete(model.info.name);
  runOn({ ...slot, options: new Map(slot.options).set(option, value) }, model, DEFAULT_ATMOSPHERIC_PRESSURE);
  const args = lastCalls.get(model.info.name);
  if (!args) {
    throw new Error(`${model.info.name}'s run did not call the library function it is named after`);
  }
  return args;
}

/**
 * Where `option` reaches the library call: the kwargs whose value differs
 * between a run with the option at its first value and one at each other,
 * everything else at the model's defaults. A positional argument that differs
 * is named by its index.
 */
function kwargsFedBy(model: ModelDeclaration, option: OptionSpec): string[] {
  const [first, ...others] = valuesOf(model, option).map((value) => argumentsWith(model, option, value));
  const fed = new Set<string>();
  for (const other of others) {
    for (const [index, argument] of (first ?? []).entries()) {
      const otherArgument = other[index];
      if (isKwargs(argument) && isKwargs(otherArgument)) {
        for (const key of Object.keys({ ...argument, ...otherArgument }).filter((key) => argument[key] !== otherArgument[key])) {
          fed.add(key);
        }
      } else if (argument !== otherArgument) {
        fed.add(`argument ${index}`);
      }
    }
  }
  return [...fed];
}

function isKwargs(argument: unknown): argument is Readonly<Record<string, unknown>> {
  return typeof argument === "object" && argument !== null;
}

describe("an option's key", () => {
  it("is the kwarg its run feeds the option to, for every registered model", () => {
    for (const model of registeredModels) {
      for (const option of optionsOf(model)) {
        expect(kwargsFedBy(model, option), `${model.info.name} ${option.key}`).toEqual([option.key]);
      }
    }
  });

  it("carries each value the option may take to the library as the slot holds it, or the entry under it of the library object the option names, for every registered model", () => {
    for (const model of registeredModels) {
      for (const option of optionsOf(model)) {
        for (const value of valuesOf(model, option)) {
          const [kwargs] = argumentsWith(model, option, value);
          const expected = option.kind === "choice" && option.values ? option.values[String(value)] : value;
          expect(isKwargs(kwargs) && kwargs[option.key], `${model.info.name} ${option.key} ${String(value)}`).toBe(expected);
        }
      }
    }
  });

  it("is found where the run puts it, a switch's and a choice's", () => {
    expect(kwargsFedBy(pmvPpdAshrae, airSpeedControl)).toEqual(["airspeed_control"]);
    expect(kwargsFedBy(phs, declaredChoice(phs))).toEqual(["posture"]);
  });

  it("catches a key spelled differently from the kwarg, which is all the compiler cannot see", () => {
    const misspelt: SwitchOption = { ...airSpeedControl, key: "airspeed_contol" };
    // The reader answers the misspelt option whatever it is asked, which no
    // reader's generic type can say.
    const misreading = (options: OptionsReader) => (() => options(misspelt)) as OptionsReader;
    const declared = {
      ...pmvPpdAshrae,
      inputs: [...declaredQuantitiesOf(pmvPpdAshrae), { option: misspelt }],
      run: (inputs: LibraryInputs, options: OptionsReader) => pmvPpdAshrae.run(inputs, misreading(options)),
    } satisfies ModelDeclaration;
    expect(kwargsFedBy(declared, misspelt)).not.toEqual([misspelt.key]);
  });

  it("catches an option the run never reads", () => {
    const unread = { ...pmvPpdIso, inputs: [...pmvPpdIso.inputs, { option: airSpeedControl }] } satisfies ModelDeclaration;
    expect(kwargsFedBy(unread, airSpeedControl)).toEqual([]);
  });
});
