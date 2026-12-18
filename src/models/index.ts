import type { ModelDeclaration } from "$lib/core/modelDeclaration";
import { adaptiveAshrae } from "./adaptiveAshrae";
import { adaptiveEn } from "./adaptiveEn";
import { ankleDraft } from "./ankleDraft";
import { at } from "./at";
import { coolingEffect } from "./coolingEffect";
import { discomfortIndex } from "./discomfortIndex";
import { esi } from "./esi";
import { heatIndexLu } from "./heatIndexLu";
import { heatIndexRothfusz } from "./heatIndexRothfusz";
import { heatIndexSchoen } from "./heatIndexSchoen";
import { humidex } from "./humidex";
import { ireq } from "./ireq";
import { net } from "./net";
import { petSteady } from "./petSteady";
import { phs } from "./phs";
import { pmvA } from "./pmvA";
import { pmvAthb } from "./pmvAthb";
import { pmvE } from "./pmvE";
import { pmvPpdAshrae } from "./pmvPpdAshrae";
import { pmvPpdIso } from "./pmvPpdIso";
import { setTmp } from "./setTmp";
import { solarGain } from "./solarGain";
import { sportsHeatStressRisk } from "./sportsHeatStressRisk";
import { thi } from "./thi";
import { twoNodesGagge } from "./twoNodesGagge";
import { useFansHeatwaves } from "./useFansHeatwaves";
import { utci } from "./utci";
import { verticalTmpGradPpd } from "./verticalTmpGradPpd";
import { wbgt } from "./wbgt";
import { wci } from "./wci";
import { windChillTemperature } from "./windChillTemperature";

/**
 * The registry. Adding a model is one declaration file plus one line here.
 * Its order is the tool's one order (ADR-0002 decision 74): the models of one
 * standard together, ASHRAE 55 first, then ISO 7730, then other standards,
 * then the models with no standard last. `defaultModel` reads the default from
 * this order.
 */
export const registeredModels: readonly ModelDeclaration[] = [
  pmvPpdAshrae,
  adaptiveAshrae,
  ankleDraft,
  coolingEffect,
  solarGain,
  verticalTmpGradPpd,
  pmvPpdIso,
  pmvA,
  pmvE,
  adaptiveEn,
  phs,
  ireq,
  wbgt,
  sportsHeatStressRisk,
  heatIndexRothfusz,
  heatIndexSchoen,
  utci,
  discomfortIndex,
  humidex,
  at,
  esi,
  twoNodesGagge,
  heatIndexLu,
  net,
  petSteady,
  pmvAthb,
  setTmp,
  useFansHeatwaves,
  wci,
  windChillTemperature,
  thi,
];
