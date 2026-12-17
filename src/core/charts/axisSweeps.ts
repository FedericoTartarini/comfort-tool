import { chartType, type ChartType } from "$lib/core/chartType";
import type { ChartAxes, ModelDeclaration } from "$lib/core/modelDeclaration";
import type { ValueEntryModes } from "$lib/core/slot";
import { adaptiveAxesFor } from "./adaptiveChart";
import { dynamicAxesFor } from "./dynamicChart";
import { psychrometricAxesFor } from "./psychrometricChart";
import type { Sweep } from "./scan";

/** The two axes of one chart, each a quantity and its whole axis range in SI. */
export interface AxisSweeps {
  readonly x: Sweep;
  readonly y: Sweep;
}

/**
 * The axes `model`'s chart of `type` draws, each across its whole axis range,
 * under the session's entry modes `modes` and at `atmosphericPressure`: what
 * the Chart settings dialog offers to narrow and a zoom is cut to (ADR-0002
 * decision 102). The dynamic chart's are its picked `axes`; `null` for a
 * dynamic chart with none, which draws nothing.
 */
export function axisSweepsOf(
  model: ModelDeclaration,
  type: ChartType,
  axes: ChartAxes | null,
  modes: ValueEntryModes,
  atmosphericPressure: number,
): AxisSweeps | null {
  if (type === chartType.psychrometric) {
    return psychrometricAxesFor(model, modes, atmosphericPressure);
  }
  if (type === chartType.adaptive) {
    return adaptiveAxesFor(model);
  }
  return axes ? dynamicAxesFor(model, axes, modes) : null;
}
