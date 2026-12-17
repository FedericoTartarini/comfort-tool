import type { ModelOutputs, ModelWarning } from "jsthermalcomfort";
import { optionsReader, toLibraryInputs } from "./libraryInputs";
import type { ModelDeclaration } from "./modelDeclaration";
import type { Quantity } from "./quantities";
import { MissingValueError, type Slot } from "./slot";

/**
 * The run of `model` on `slot` at `atmosphericPressure`, ready to make: the
 * library's inputs resolved from it ({@link toLibraryInputs}) and the options
 * it holds, and the call that hands them to the declaration's `run`. The one
 * statement of the call. The slot is resolved here, before the call, so that
 * whoever catches the call's throws catches none of the resolving's.
 */
function preparedRunOn(slot: Slot, model: ModelDeclaration, atmosphericPressure: number): () => ModelOutputs {
  const inputs = toLibraryInputs(slot, model, atmosphericPressure);
  const options = optionsReader(slot.options);
  return () => model.run(inputs, options);
}

/**
 * `model` run on `slot` at `atmosphericPressure`, every throw let through:
 * what a test of a model's own numbers reads. The page runs a model through
 * {@link tryRunOn}.
 */
export function runOn(slot: Slot, model: ModelDeclaration, atmosphericPressure: number): ModelOutputs {
  return preparedRunOn(slot, model, atmosphericPressure)();
}

/**
 * {@link runOn} for the page: the outputs, or `null` for a failed run, one
 * the library threw on. The page shows a failed run as one with no number,
 * never the numbers of the run before it (ADR-0002 decision 90, rule 7, as
 * noted 2026-12-14). This is the one catch around the library's call.
 *
 * A throw is still a bug at its source, and the app's own throws are not
 * caught where they can be told apart. A throw while the slot is resolved
 * comes before the `try`. Inside it, `run` reads its inputs and options
 * before it calls the library, and a read of a value the slot does not hold
 * throws a {@link MissingValueError}, which is thrown on. Any other throw
 * inside `run` is taken as the library's, whose errors have no class of their
 * own: "Max iterations exceeded" is a plain `Error`.
 *
 * `onFailed` is handed what the library threw, for a caller that reports it:
 * a slot's own run writes it to the console, so a tester can quote the
 * library's reason. A scan passes none, since it may fail at thousands of
 * cells.
 */
export function tryRunOn(
  slot: Slot,
  model: ModelDeclaration,
  atmosphericPressure: number,
  onFailed?: (thrown: unknown) => void,
): ModelOutputs | null {
  const run = preparedRunOn(slot, model, atmosphericPressure);
  try {
    return run();
  } catch (error) {
    if (error instanceof MissingValueError) {
      throw error;
    }
    onFailed?.(error);
    return null;
  }
}

/**
 * The mirror read: a quantity's value off the model's own outputs, by key.
 * `undefined` for a key the outputs do not carry, `null` for an output the
 * library returns as no value. The one cast onto `ModelOutputs`, which types
 * `warnings` alone (`core/modelDeclaration.ts`).
 */
export function outputValue(outputs: ModelOutputs, quantity: Quantity): number | string | boolean | null | undefined {
  return (outputs as unknown as Readonly<Record<string, number | string | boolean | null>>)[quantity.key];
}

/** {@link outputValue} as a number: `NaN` when the outputs carry no number for `quantity`, `null` included. */
export function outputNumber(outputs: ModelOutputs, quantity: Quantity): number {
  const value = outputValue(outputs, quantity);
  return typeof value === "number" ? value : Number.NaN;
}

/**
 * The applicability rows the library says the call broke: the `range` rows of
 * the outputs' `warnings` (ADR-0002 decision 23). A `notice` row is no bound,
 * and is not read.
 */
export function rangeRowsOf(outputs: ModelOutputs): readonly Extract<ModelWarning, { kind: "range" }>[] {
  return outputs.warnings.filter((warning) => warning.kind === "range");
}
