import { Buffer } from "node:buffer";
import { inflateRawSync } from "node:zlib";
import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * The one number box takes only a number (ADR-0002 decision 84, rules 1 and
 * 10): a text input that admits digits, one decimal point and, where its
 * bound allows a negative or has no lower end, one leading minus; ↑ and ↓
 * step by the unit's step and stop at the bound, and so do the box's own two
 * step buttons (decision 84's note of 2026-10-27), a held one or a held arrow
 * repeating no faster than a step recomputes, until a step moves nothing (its
 * note of 2026-12-17), a finger's press stepping at its release or its first repeat (its note of 2026-12-18); a numeric keypad where the lower end is at least 0. The line under a quantity's box is its bound with
 * the display unit, and no preset's label. A preset the slot would not take as
 * it is is disabled in the row's menu, its number still shown (rule 5).
 */

/** PMV (ASHRAE 55): dry-bulb 10 – 40 °C, air speed from 0, so neither takes a minus. */
const PMV_ADDRESS = "/standard/ashrae-55-2023/pmv-ppd-ashrae";
const EXPLORE_ADDRESS = "/explore/pmv-ppd-ashrae";

async function open(page: Page, address: string) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(address);
  await expect(page.locator(".chart-plot svg").first()).toBeVisible();
}

const dryBulbTemperature = (page: Page) => page.getByRole("spinbutton", { name: /^Dry-bulb air temperature/ });

/** The line under `box`: the description of the field that holds it alone. */
function captionOf(box: Locator) {
  return box.locator('xpath=ancestor::*[@data-slot="field"][1]').locator(".caption-line");
}

/** Types `text` over `box`'s and commits it at once, as Enter does. */
async function commit(box: Locator, text: string) {
  await box.fill(text);
  await box.press("Enter");
}

/**
 * Types `keys` at the start or the end of `box`, one key at a time as a person
 * does. The caret is placed directly: Home and End do not move it in a text
 * input on macOS.
 */
async function typeAt(box: Locator, where: "start" | "end", keys: string) {
  await box.focus();
  await box.evaluate((input: HTMLInputElement, atStart) => {
    const at = atStart ? 0 : input.value.length;
    input.setSelectionRange(at, at);
  }, where === "start");
  await box.pressSequentially(keys);
}

async function enterHumidityAs(page: Page, mode: RegExp) {
  await page.getByRole("button", { name: "Change humidity", exact: true }).click();
  await page.getByRole("menu").getByRole("menuitemradio", { name: mode }).click();
}

const enterDewPoint = (page: Page) => enterHumidityAs(page, /^Dew-point temperature/);

async function openBands(page: Page) {
  await open(page, EXPLORE_ADDRESS);
  await page.getByRole("button", { name: "Bands", exact: true }).click();
  return page.getByRole("dialog").getByRole("spinbutton").first();
}

test.describe("typing", () => {
  test("'e', '+', a letter and a second decimal point leave the text unchanged", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    const before = await box.inputValue();

    for (const key of ["e", "E", "+", "a"]) {
      await typeAt(box, "end", key);
      await expect(box).toHaveValue(before);
    }
    await typeAt(box, "end", "..");
    await expect(box).toHaveValue(`${before}.`);
  });

  test("a minus is not admitted where the lower end is at least 0", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    for (const box of [dryBulbTemperature(page), page.getByRole("spinbutton", { name: /^Air speed/ })]) {
      const before = await box.inputValue();
      await typeAt(box, "start", "-");
      await expect(box).toHaveValue(before);
    }
  });

  test("a minus is admitted, leading only, in the dew-point box", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    await enterDewPoint(page);
    const box = page.getByRole("spinbutton", { name: /^Dew-point temperature/ });
    await box.fill("10");

    await typeAt(box, "end", "-");
    await expect(box).toHaveValue("10");
    await typeAt(box, "start", "-");
    await expect(box).toHaveValue("-10");
    await typeAt(box, "start", "-");
    await expect(box).toHaveValue("-10");
  });

  test("a minus is admitted in an Edge box, which has no bound", async ({ page }) => {
    const edge = await openBands(page);
    await edge.fill("");

    await edge.pressSequentially("-");
    await expect(edge).toHaveValue("-");
  });
});

test.describe("the arrow keys", () => {
  test("↑ and ↓ step by the unit's step, each a commit", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "25");

    await box.press("ArrowUp");
    await expect(box).toHaveValue("25.1");
    await box.press("ArrowUp");
    await box.press("ArrowDown");
    await box.press("ArrowDown");
    await expect(box).toHaveValue("25");
    await box.press("ArrowDown");
    // Leaving the box shows what the slot holds: the step was committed.
    await box.blur();
    await expect(box).toHaveValue("24.9");
  });

  test("↑ at the bound's upper end and ↓ at its lower end leave the value there", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);

    await commit(box, "40");
    await box.press("ArrowUp");
    await expect(box).toHaveValue("40");
    await commit(box, "39.95");
    await box.press("ArrowUp");
    await expect(box).toHaveValue("40");

    await commit(box, "10");
    await box.press("ArrowDown");
    await expect(box).toHaveValue("10");
  });

  // The model's row, which holds an entered clothing insulation and air speed (ADR-0002 decision 93, rule 1).
  test("↑ at PMV (ASHRAE 55)'s 1.5 clo and 2 m/s leaves the clothing insulation and the air speed there", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    for (const [name, end] of [
      [/^Clothing insulation/, "1.5"],
      [/^Air speed/, "2"],
    ] as const) {
      const box = page.getByRole("spinbutton", { name });
      await commit(box, end);
      await box.press("ArrowUp");
      await box.blur();
      await expect(box).toHaveValue(end);
    }
  });

  test("a held ↑ drops the repeats that queued behind a recompute, so the value stops when it is let go", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "25");
    const after = await box.evaluate(async (input: HTMLInputElement) => {
      // The press and ten repeats 33 ms apart, as the system sends them, made while the page is busy.
      const events = [new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true })];
      for (let i = 0; i < 10; i++) {
        const until = performance.now() + 33;
        while (performance.now() < until) {}
        events.push(new KeyboardEvent("keydown", { key: "ArrowUp", repeat: true, bubbles: true, cancelable: true }));
      }
      for (const event of events) {
        input.dispatchEvent(event);
        await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      }
      return input.value;
    });
    // Without the drop the eleven presses step to 26.1; the first steps, the queued repeats are dropped.
    expect(Number(after)).toBeLessThanOrEqual(25.3);
  });

  test("a held ↑ steps two and then three steps at once on a long hold", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "25");
    // The press, then a repeat in the middle of the hold's second and third seconds, timed in the page.
    const values = await box.evaluate(async (input: HTMLInputElement) => {
      const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      const start = performance.now();
      const shown: string[] = [];
      for (const [at, repeat] of [[0, false], [1500, true], [2500, true]] as const) {
        await wait(start + at - performance.now());
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", repeat, bubbles: true, cancelable: true }));
        await wait(0);
        shown.push(input.value);
      }
      return shown;
    });
    expect(values).toEqual(["25.1", "25.3", "25.6"]);
  });
});

/** `box`'s step buttons, up then down: hidden from assistive technology, as the browser's spinner is. */
function stepButtons(box: Locator) {
  const buttons = box.locator('xpath=ancestor::*[@data-slot="input-group"][1]').locator(".step-buttons button");
  return { up: buttons.nth(0), down: buttons.nth(1), all: buttons };
}

test.describe("the step buttons", () => {
  test("a click steps by the unit's step, stops at the bound, and leaves the focus in the box", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "39.9");
    await page.locator("body").click({ position: { x: 1, y: 1 } });
    const { up, down } = stepButtons(box);

    await up.click();
    await expect(box).toHaveValue("40");
    await expect(box).toBeFocused();
    await up.click();
    await expect(box).toHaveValue("40");
    await down.click();
    await down.click();
    await expect(box).toHaveValue("39.8");
    await expect(box).toBeFocused();
  });

  test("every box has the two, out of the tab order", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const boxes = await page.getByRole("spinbutton").all();
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
      const { all } = stepButtons(box);
      await expect(all).toHaveCount(2);
      for (const button of await all.all()) {
        await expect(button).toHaveAttribute("tabindex", "-1");
      }
    }
  });

  test("an Edge box has the two, stepping by its unit's step", async ({ page }) => {
    const edge = await openBands(page);
    // The first Edge, PMV's -2.5: a step up keeps it below the next.
    await expect(edge).toHaveValue("-2.5");
    await stepButtons(edge).up.click();
    await expect(edge).toHaveValue("-2.4");
  });

  test("a held button repeats its step, faster on a long hold, and stops when it is let go", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "25");
    await stepButtons(box).up.hover();
    // Every value the box shows, read more often than a hold steps.
    const shown = await box.evaluateHandle((input: HTMLInputElement) => {
      const values = [Number(input.value)];
      setInterval(() => {
        if (Number(input.value) !== values[values.length - 1]) {
          values.push(Number(input.value));
        }
      }, 5);
      return values;
    });

    await page.mouse.down();
    await page.waitForTimeout(3000);
    await page.mouse.up();
    const atRelease = Number(await box.inputValue());
    const values = await shown.jsonValue();
    const unitSteps = values.slice(1).map((value, index) => Math.round((value - values[index]) * 10));
    // One unit step at a time for a second, then two, then three.
    expect([...new Set(unitSteps)]).toEqual([1, 2, 3]);
    await page.waitForTimeout(1000);
    await expect(box).toHaveValue(String(atRelease));
    await expect(box).toBeFocused();
  });

  test("a held button stops when the window loses the focus, whose release the page is not told of", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "25");
    await stepButtons(box).up.hover();
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    const atBlur = await box.inputValue();
    expect(Number(atBlur)).toBeGreaterThan(25.1);
    await page.waitForTimeout(800);
    await expect(box).toHaveValue(atBlur);
    await page.mouse.up();
  });

  test("a button opens no context menu, which would take the release and leave the hold running", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    for (const button of await stepButtons(dryBulbTemperature(page)).all.all()) {
      const opens = await button.evaluate((element) => element.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })));
      expect(opens).toBe(false);
    }
  });

  test("a press on the other button ends the hold before it, also between a step and its paint", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "25");
    const { up, down } = stepButtons(box);
    const downButton = await down.elementHandle();

    // The other finger lands as soon as the hold's first repeat asks for its paint, before that paint.
    await up.evaluate(async (upButton, downButton) => {
      const press = (button: Node, pointerId: number) => button.dispatchEvent(new PointerEvent("pointerdown", { button: 0, pointerId, bubbles: true }));
      const request = window.requestAnimationFrame.bind(window);
      press(upButton, 1);
      await new Promise((resolve) => setTimeout(resolve, 300));
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame = (callback) => {
          window.requestAnimationFrame = request;
          queueMicrotask(() => {
            press(downButton!, 2);
            resolve();
          });
          return request(callback);
        };
      });
    }, downButton);

    const values: number[] = [];
    for (let i = 0; i < 8; i++) {
      values.push(Number(await box.inputValue()));
      await page.waitForTimeout(200);
    }
    await down.dispatchEvent("pointerup");
    expect(values).toEqual([...values].sort((a, b) => b - a));
    expect(values[values.length - 1]).toBeLessThan(values[0]);
  });

  for (const held of ["button", "arrow"]) {
    test(`a held ${held} stops at a step that is refused, which raises its notice once`, async ({ page }) => {
      await open(page, PMV_ADDRESS);
      const box = dryBulbTemperature(page);
      await commit(box, "25");
      await enterDewPoint(page);
      await commit(page.getByRole("spinbutton", { name: /^Dew-point temperature/ }), "24.9");
      const toasts = page.locator("li[data-sonner-toast]");
      await page.evaluate(() => {
        const counted = window as unknown as { raised: number };
        counted.raised = 0;
        new MutationObserver((records) => {
          for (const node of records.flatMap((record) => [...record.addedNodes])) {
            if (node instanceof Element) {
              // The first notice arrives with the list around it.
              counted.raised += node.matches("li[data-sonner-toast]") ? 1 : node.querySelectorAll("li[data-sonner-toast]").length;
            }
          }
        }).observe(document.body, { childList: true, subtree: true });
      });

      if (held === "button") {
        await stepButtons(box).down.hover();
        await page.mouse.down();
        await page.waitForTimeout(1500);
        await page.mouse.up();
      } else {
        await box.focus();
        // Each press of a key already down is a repeat.
        for (let i = 0; i < 15; i++) {
          await page.keyboard.down("ArrowDown");
          await page.waitForTimeout(100);
        }
        await page.keyboard.up("ArrowDown");
      }
      await expect(box).toHaveValue("24.9");
      await expect(toasts).toHaveCount(1);
      expect(await page.evaluate(() => (window as unknown as { raised: number }).raised)).toBe(1);
    });
  }

  // A finger's press may be the start of a scroll, so it steps at its release, or at its first repeat where it is
  // held (ADR-0002 decision 84's note of 2026-12-18). The touches go through the browser's own input, which is what
  // tells a tap from a scroll and cancels the pointer of a scroll.
  test.describe("under a finger", () => {
    test.use({ hasTouch: true });

    /** One finger moved through `points` of the viewport, `pause` ms after it lands and after each move. */
    async function touch(page: Page, points: readonly { x: number; y: number }[], pause: number) {
      const session = await page.context().newCDPSession(page);
      for (const [index, point] of points.entries()) {
        await session.send("Input.dispatchTouchEvent", { type: index === 0 ? "touchStart" : "touchMove", touchPoints: [point] });
        await page.waitForTimeout(pause);
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await session.detach();
    }

    /** The middle of `button`, in the viewport. */
    async function middleOf(button: Locator) {
      const box = await button.boundingBox();
      if (!box) throw new Error("The step button is not laid out");
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }

    test("a tap takes one step and leaves the focus in the box", async ({ page }) => {
      await open(page, PMV_ADDRESS);
      const box = dryBulbTemperature(page);
      await commit(box, "25");
      await page.locator("body").click({ position: { x: 1, y: 1 } });

      await touch(page, [await middleOf(stepButtons(box).up)], 50);

      await expect(box).toHaveValue("25.1");
      await expect(box).toBeFocused();
      await page.waitForTimeout(800);
      await expect(box).toHaveValue("25.1");
    });

    test("a scroll that begins on a button steps nothing and focuses nothing", async ({ page }) => {
      await open(page, PMV_ADDRESS);
      // Short enough that the page scrolls.
      await page.setViewportSize({ width: 1440, height: 400 });
      const box = dryBulbTemperature(page);
      await commit(box, "25");
      await page.locator("body").click({ position: { x: 1, y: 1 } });
      const up = stepButtons(box).up;
      const start = await middleOf(up);

      await touch(page, [0, 20, 60, 100, 140].map((moved) => ({ x: start.x, y: start.y - moved })), 30);

      // The button moved with the page, so the browser took the touch as a scroll.
      expect((await middleOf(up)).y).toBeLessThan(start.y - 50);
      await page.waitForTimeout(800);
      await expect(box).toHaveValue("25");
      await expect(box).not.toBeFocused();
    });

    test("a finger held on a button steps from its first repeat on, and stops when it is let go", async ({ page }) => {
      await open(page, PMV_ADDRESS);
      const box = dryBulbTemperature(page);
      await commit(box, "25");

      await touch(page, [await middleOf(stepButtons(box).up)], 1500);

      const atRelease = Number(await box.inputValue());
      expect(atRelease).toBeGreaterThan(25.1);
      await page.waitForTimeout(800);
      await expect(box).toHaveValue(String(atRelease));
    });
  });
});

test.describe("the box's attributes", () => {
  /** The `inputmode` a box's caption calls for: a numeric keypad where the bound's lower end is at least 0. */
  function inputModeFor(caption: string): string | null {
    const lower = /^(-?[\d.]+) – |^≥ (-?[\d.]+)/.exec(caption);
    return lower && Number(lower[1] ?? lower[2]) >= 0 ? "decimal" : null;
  }

  async function expectAttributes(boxes: Locator) {
    const modes = [];
    for (const box of await boxes.all()) {
      await expect(box).toHaveAttribute("type", "text");
      expect(await box.getAttribute("title")).toBeNull();
      const caption = (await captionOf(box).count()) > 0 ? await captionOf(box).innerText() : "";
      const mode = await box.getAttribute("inputmode");
      expect(mode, `${await box.getAttribute("aria-label")}: "${caption}"`).toBe(inputModeFor(caption));
      modes.push(mode);
    }
    return modes;
  }

  test("every box on Standard is a text input with no title, and inputmode decimal exactly where its lower end is at least 0", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    await enterDewPoint(page);
    const modes = await expectAttributes(page.getByRole("spinbutton"));
    // Both answers are met: a box from 0 and the dew point, whose lower end is -100 °C.
    expect(modes).toContain("decimal");
    expect(modes).toContain(null);
  });

  test("an Edge box is a text input with no title and no inputmode", async ({ page }) => {
    await openBands(page);
    const modes = await expectAttributes(page.getByRole("dialog").getByRole("spinbutton"));
    expect(modes.length).toBeGreaterThan(0);
  });
});

test.describe("the line under the box", () => {
  test("under metabolic rate it is the bound with 'met' and no preset's label", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = page.getByRole("spinbutton", { name: /^Metabolic rate/ });
    // A preset's value: its label stood on this line before.
    await box.fill("1");
    await expect(captionOf(box)).toHaveText("1 – 4 met");
  });

  test("under dry-bulb temperature it is the bound with '°C' in SI and '°F' in IP", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    await expect(captionOf(dryBulbTemperature(page))).toHaveText("10 – 40 °C");
    await page.getByRole("radio", { name: "IP" }).click();
    await expect(captionOf(dryBulbTemperature(page))).toHaveText("50 – 104 °F");
  });

  test("under wet-bulb temperature it is the upper end, the library's wet bulb of 100 % at the dry bulb", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    await enterHumidityAs(page, /^Wet-bulb temperature/);
    const box = page.getByRole("spinbutton", { name: /^Wet-bulb temperature/ });
    // `psy_ta_rh(t, 100).wet_bulb_tmp` is 25.05 at 25 °C and 9.94 at 10 °C. The wet bulb is lowered first: a dry bulb under it is refused.
    await commit(dryBulbTemperature(page), "25");
    await expect(captionOf(box)).toHaveText("≤ 25.05 °C");
    await commit(box, "5");
    await commit(dryBulbTemperature(page), "10");
    await expect(captionOf(box)).toHaveText("≤ 9.94 °C");
  });

  // ADR-0002 decision 46's note of 2026-12-14: air at 0 % has no dew point, so dew-point entry stops at -100 °C.
  test("under dew-point temperature it is both ends, -100 °C and the dew point of 100 % at the dry bulb, and 0 % entered as a dew point is the lower end, to which a lower entry is cut", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    await commit(dryBulbTemperature(page), "25");
    await commit(page.getByRole("spinbutton", { name: /^Relative humidity/ }), "0");
    await enterDewPoint(page);
    const box = page.getByRole("spinbutton", { name: /^Dew-point temperature/ });
    await expect(box).toHaveValue("-100");
    await expect(captionOf(box)).toHaveText("-100 – 25 °C");
    await commit(box, "10");
    await expect(box).toHaveValue("10");
    await commit(box, "-300");
    await expect(box).toHaveValue("-100");
    await page.getByRole("radio", { name: "IP" }).click();
    await expect(captionOf(box)).toHaveText("-148 – 77 °F");
  });
});

test.describe("the row's presets", () => {
  test("a metabolic rate past the bound is disabled in the menu with its number shown, and one within is picked", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const metabolicRate = page.getByRole("spinbutton", { name: /^Metabolic rate/ });
    await page.locator('[data-slot="input-group"]').filter({ has: metabolicRate }).getByRole("button", { name: "Presets" }).click();
    const list = page.getByRole("listbox");

    // ASHRAE 55 takes 1 – 4 met: basketball's 6.3 is past it, walking about's 1.7 within.
    const basketball = list.getByRole("option", { name: /^Basketball/ });
    await expect(basketball).toHaveAttribute("aria-disabled", "true");
    await expect(basketball).toContainText("6.3");
    await expect(basketball).toHaveCSS("opacity", "0.5");
    const walking = list.getByRole("option", { name: /^Walking about/ });
    await expect(walking).toHaveAttribute("aria-disabled", "false");

    await walking.click();
    await expect(list).toHaveCount(0);
    await expect(metabolicRate).toHaveValue("1.7");
  });

  test("the menu opens on its first preset that can be picked, highlighted, whatever the box holds", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const metabolicRate = page.getByRole("spinbutton", { name: /^Metabolic rate/ });
    const presets = page.locator('[data-slot="input-group"]').filter({ has: metabolicRate }).getByRole("button", { name: "Presets" });
    const list = page.getByRole("listbox");
    /** The highlighted presets' labels, and the label of the first one not disabled. */
    const highlightedAndFirstEnabled = async () => [
      await list.getByRole("option", { selected: true }).allTextContents(),
      [await list.locator('[role="option"][aria-disabled="false"]').first().textContent()],
    ];
    const walking = list.getByRole("option", { name: /^Walking about/ });

    await presets.click();
    const [, [first]] = await highlightedAndFirstEnabled();
    expect(first).not.toEqual(await walking.textContent());
    await expect.poll(highlightedAndFirstEnabled).toEqual([[first], [first]]);
    // A preset picked further down is not where the menu opens next.
    await walking.click();
    await expect(list).toHaveCount(0);
    await presets.click();
    await expect.poll(highlightedAndFirstEnabled).toEqual([[first], [first]]);
  });
});

/** The toasts standing: a closed one stays a moment for Sonner's exit animation, marked `data-removed`. */
function toasts(page: Page) {
  return page.getByRole("region", { name: /^Notifications/ }).locator('li[data-sonner-toast]:not([data-removed="true"])');
}

const atmosphericPressure = (page: Page) => page.getByRole("spinbutton", { name: /^Atmospheric pressure/ });

/** The text the tab keeps, which is the link's, read as JSON: what the page holds, without a click on Share. */
async function keptSession(page: Page): Promise<{ p_atm: number; slots: ({ values: Record<string, number> } | null)[] }> {
  const kept = await page.evaluate(() => sessionStorage.getItem("comfort-tool.session") ?? "");
  return JSON.parse(inflateRawSync(Buffer.from(kept.slice("v1.".length), "base64url")).toString());
}

/** The atmospheric pressure the page holds, in pascals. */
async function heldAtmosphericPressure(page: Page): Promise<number> {
  return (await keptSession(page)).p_atm;
}

// In SI the atmospheric pressure is shown in kPa and held in pascals (ADR-0002 decision 87, rule 6).
test.describe("the atmospheric pressure", () => {
  test("at the default reads 101.33 kPa within 30 – 110 kPa, a step up moves the held value by 100 Pa, and 101.325 typed holds 101 325 Pa", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = atmosphericPressure(page);
    await expect(page.getByText("Atmospheric pressure (kPa)", { exact: true })).toBeVisible();
    await expect(box).toHaveValue("101.33");
    await expect(captionOf(box)).toHaveText("30 – 110 kPa");
    await expect.poll(() => heldAtmosphericPressure(page)).toBe(101325);

    // The box's last digit is the formatter's rounding of 101.425, so the held value is read, not the text.
    await stepButtons(box).up.click();
    await expect.poll(() => heldAtmosphericPressure(page)).toBeCloseTo(101425, 6);

    await commit(box, "101.325");
    await expect.poll(() => heldAtmosphericPressure(page)).toBe(101325);
  });

  test("a focus and a blur with nothing typed keep 101 325 Pa, not the 101 330 Pa the box shows", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = atmosphericPressure(page);
    await expect(box).toHaveValue("101.33");

    await box.focus();
    await box.blur();
    // A later commit writes the kept text, so it holds whatever the blur committed.
    await commit(dryBulbTemperature(page), "26");
    await expect.poll(async () => (await keptSession(page)).slots[0]?.values.tdb).toBe(26);

    expect(await heldAtmosphericPressure(page)).toBe(101325);
  });

  test("101.43 typed over the 101 425 Pa a step holds commits 101 430 Pa, though the box shows 101.43", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = atmosphericPressure(page);
    await stepButtons(box).up.click();
    await expect.poll(() => heldAtmosphericPressure(page)).toBeCloseTo(101425, 6);

    await commit(box, "101.43");

    await expect.poll(() => heldAtmosphericPressure(page)).toBe(101430);
  });

  test("an atmospheric pressure refused for a humidity ratio it would put out of range is written in kPa in the toast", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    await commit(dryBulbTemperature(page), "25");
    await enterHumidityAs(page, /^Humidity ratio/);
    // At 25 °C saturated air holds 20.08 g/kg at 101 325 Pa and 18.45 g/kg at 110 000 Pa.
    await commit(page.getByRole("spinbutton", { name: /^Humidity ratio/ }), "19.5");

    await commit(atmosphericPressure(page), "110");
    await expect(toasts(page)).toHaveCount(1);
    await expect(toasts(page)).toContainText("Atmospheric pressure was not changed to 110 kPa");
    await expect(atmosphericPressure(page)).toHaveValue("101.33");
  });
});

test.describe("a value changed while the box has the focus", () => {
  test("back from PMV (ASHRAE 55) to ISO 7730 cuts 35 °C to 30 °C, and the dry-bulb box, focused still, reads 30", async ({ page }) => {
    await open(page, "/explore/pmv-ppd-iso");
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("option", { name: /^PMV \/ PPD \(ASHRAE 55/ }).click();
    await expect(page).toHaveURL(/pmv-ppd-ashrae/);
    const box = dryBulbTemperature(page);
    await commit(box, "35");
    await expect(box).toHaveValue("35");

    await box.focus();
    await page.goBack();

    await expect(page).toHaveURL(/pmv-ppd-iso/);
    await expect(box).toBeFocused();
    await expect(box).toHaveValue("30");
  });

  test("back to ISO 7730 cuts a 35 °C typed over 30 and committed on its pause to 30 °C, and the box, the 35 still in it and focused, reads 30", async ({ page }) => {
    await open(page, "/explore/pmv-ppd-iso");
    await page.getByRole("button", { name: "Model", exact: true }).click();
    await page.getByRole("option", { name: /^PMV \/ PPD \(ASHRAE 55/ }).click();
    await expect(page).toHaveURL(/pmv-ppd-ashrae/);
    const box = dryBulbTemperature(page);
    await commit(box, "30");

    await box.fill("35");
    // The pause has committed the draft once the kept text, which is what the page holds, has it.
    await expect.poll(async () => (await keptSession(page)).slots[0]?.values.tdb).toBe(35);
    await expect(box).toHaveValue("35");
    await page.goBack();

    await expect(page).toHaveURL(/pmv-ppd-iso/);
    await expect(box).toBeFocused();
    await expect(box).toHaveValue("30");
  });
});

// The box shows the value its slot holds, whatever was typed in it before (ADR-0002 decision 84, rules 1 and 2).
test.describe("a value shown anew after a number typed in the box was cut", () => {
  test("104 typed over 40 °C is cut back to 40, and a switch to IP then shows 104 °F in the box", async ({ page }) => {
    await open(page, PMV_ADDRESS);
    const box = dryBulbTemperature(page);
    await commit(box, "40");

    await box.fill("104");
    await box.press("Tab");
    await expect(box).toHaveValue("40");

    await page.getByRole("radio", { name: "IP" }).click();
    await expect(captionOf(box)).toHaveText("50 – 104 °F");
    await expect(box).toHaveValue("104");
  });
});
