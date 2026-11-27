/**
 * Nothing a registered model does while its charts are drawn reaches the
 * console. A scanned chart calls `run` for every cell of its grid, the
 * dynamic chart's and the psychrometric chart's, so one line a kernel logs
 * per call is thousands per chart, and the app's own messages drown in it.
 * The deployed front end logs nothing; neither may this one.
 */
import { describe, expect, it, vi } from "vitest";
import { registeredModels } from "$lib/models";
import { pmvPpdIso } from "$lib/models/pmvPpdIso";
import { defaultSlot } from "$lib/core/slot";
import {
  adaptiveChartOf,
  dynamicChartOf,
  psychrometricChartOf,
  type LibraryInputs,
  type ModelDeclaration,
} from "$lib/core/modelDeclaration";
import { adaptiveSpec } from "./adaptiveChart";
import { chartRequestFor, chartRequestForSlots } from "./chartTestRequests";
import { dynamicSpec } from "./dynamicChart";
import { psychrometricSpec } from "./psychrometricChart";

const consoleMethods = ["warn", "log", "error"] as const;

/**
 * Every console write made while each chart `model` declares is drawn, the
 * dynamic chart at its declared axes, all at the model's own defaults, of one
 * slot and of three compared ones. Each write reads
 * `console.<method>: <args>`.
 */
function consoleWritesWhileDrawing(model: ModelDeclaration): string[] {
  const spies = consoleMethods.map((method) => [method, vi.spyOn(console, method).mockImplementation(() => undefined)] as const);
  try {
    const slot = defaultSlot(model);
    for (const request of [chartRequestFor(model, slot), chartRequestForSlots(model, [slot, slot, slot])]) {
      const dynamic = dynamicChartOf(model);
      if (dynamic) {
        dynamicSpec(request, dynamic.axes);
      }
      if (psychrometricChartOf(model)) {
        psychrometricSpec(request);
      }
      if (adaptiveChartOf(model)) {
        adaptiveSpec(request);
      }
    }
    return spies.flatMap(([method, spy]) => spy.mock.calls.map((args) => `console.${method}: ${args.map(String).join(" ")}`));
  } finally {
    // Restored per model, so one model's writes are never counted against the next.
    for (const [, spy] of spies) {
      spy.mockRestore();
    }
  }
}

describe("drawing a model's charts", () => {
  // One test per model, so each has the whole timeout: PHS's scans alone take
  // about a second, and the models together passed vitest's 5 s under load.
  // The sports heat stress risk's take about 2.6 s alone, and passed 5 s
  // under the whole suite's load, so each model has 15 s.
  it.each(registeredModels)(
    "writes nothing to the console, for $info.label",
    (model) => {
      expect(consoleWritesWhileDrawing(model)).toEqual([]);
    },
    15_000,
  );

  it("is caught writing a single line", () => {
    let logged = false;
    const logsOnce = {
      ...pmvPpdIso,
      run: (inputs: LibraryInputs) => {
        if (!logged) {
          logged = true;
          console.warn("cooling effect assumed 0");
        }
        return pmvPpdIso.run(inputs);
      },
    } satisfies ModelDeclaration;
    expect(consoleWritesWhileDrawing(logsOnce)).toEqual(["console.warn: cooling effect assumed 0"]);
  });
});
