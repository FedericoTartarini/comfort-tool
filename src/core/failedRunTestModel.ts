/**
 * A declaration made for the tests of a failed run (ADR-0002 decision 90,
 * rule 7, as noted 2026-12-14): {@link scanWithoutClassifierTestModel}, whose
 * `run` throws wherever `fails` says so of the dry-bulb temperature and the
 * relative humidity it is handed, and gives the stub's plane everywhere else.
 * The throw is the library's own for a humidity it refuses, a `RangeError`
 * with its message. Registered nowhere.
 */
import type { ModelDeclaration } from "./modelDeclaration";
import { scanWithoutClassifierTestModel } from "./scanWithoutClassifierTestModel";

export function testModelFailingWhere(fails: (tdb: number, rh: number) => boolean): ModelDeclaration {
  return {
    ...scanWithoutClassifierTestModel,
    run: (inputs) => {
      if (fails(inputs.tdb, inputs.rh)) {
        throw new RangeError("Relative humidity (rh) must be between 0 and 100%.");
      }
      return scanWithoutClassifierTestModel.run(inputs);
    },
  };
}
