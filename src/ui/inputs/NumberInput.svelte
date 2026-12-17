<!--
  A number typed in a display unit and committed in SI: the one number box
  of the app, shared by a quantity's row and a band's Edge, so both read with
  the one formatter and step by the displayed unit (ADR §4.6). A control the
  box carries, a row's Presets, stands inside it at its right end (ADR-0002
  decision 67, rule 3). It takes only a number (decision 84, rules 1 and 10):
  a text input, so no spinner, wheel or browser validation, that admits digits,
  one decimal point and a leading minus where its bound allows a negative;
  ↑ and ↓ step it, and so do its own two step buttons in place of the
  browser's spinner (decision 84's note of 2026-10-27). A held arrow or step
  button repeats its step no faster than a step recomputes, two and then three
  steps at once on a long hold (decision 84's note of 2026-12-17). It keeps the
  spinbutton's role the number input had, which tells assistive technology
  the arrows step it, so the buttons are hidden from it, as the browser's are.
  What is typed is a draft (decision 84, rules 1 and 2, and its note of
  2026-10-28): on a pause in the typing one within its bounds commits, and
  one out of range is marked invalid and waits, never marked while it is
  typed; Enter and leaving the box commit either, the owner cutting or
  refusing it, after which the box shows what was committed.
-->
<script lang="ts">
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
  import ChevronUpIcon from "@lucide/svelte/icons/chevron-up";
  import { flushSync, type Snippet } from "svelte";
  import type { Bound } from "$lib/core/applicability";
  import { formatNumber } from "$lib/core/numberFormat";
  import type { DisplayUnit } from "$lib/core/units";
  import * as InputGroup from "$lib/ui/primitives/input-group";

  interface Props {
    id?: string;
    /** Canonical SI value. */
    value: number;
    unit: DisplayUnit;
    /** The bound in SI a step stops at and the minus and the keypad are judged by; none for a band's Edge. */
    bound?: Bound;
    /** Marked as an out-of-range entry is. */
    invalid?: boolean;
    /** Whether a draft of this SI value may commit on a pause; every draft may, without it. */
    isWithinBounds?: (si: number) => boolean;
    /** The box's accessible name, where no `<label>` names it. */
    ariaLabel?: string;
    /** A control inside the box, at its right end. */
    end?: Snippet;
    oncommit: (si: number) => void;
  }

  let { id, value, unit, bound, invalid = false, isWithinBounds, ariaLabel, end, oncommit }: Props = $props();

  /** How long typing pauses before a draft within its bounds commits or one out of range is marked, [ms]. */
  const COMMIT_PAUSE_MS = 400;

  const text = $derived(formatNumber(unit.fromSi(value)));

  /**
   * The draft in the box: the text typed, and the value it is typed over, the
   * one the typing began over or the one its pause committed. Set by every
   * keystroke; Enter, leaving the box and a step end the draft. Replaced
   * whole, never mutated, so `$state.raw`.
   */
  let draft = $state.raw<{ readonly text: string; readonly value: number } | undefined>();
  /** The draft while it is typed: none once the value is changed from elsewhere, which ends it. */
  const typing = $derived(draft?.value === value ? draft : undefined);
  /**
   * The text in the box, which the input binds: while a draft is typed, the
   * draft's, so neither it nor a commit on its pause is written over; else
   * the committed value's. Nothing else writes the box's text: the binding
   * writes a text only where it differs from the last one it was given or saw
   * typed, so a text written straight to the input would stay in the box
   * when the next one to show is that last one.
   */
  const shownText = $derived(typing?.text ?? text);

  let box = $state<HTMLInputElement | null>(null);

  /** The draft's commit or mark waiting on the pause, while one does. */
  let pause: ReturnType<typeof setTimeout> | undefined;
  /** Whether the draft in the box is out of range, by its owner's `isWithinBounds`. */
  let draftOutOfRange = $state(false);

  // A pause cut short by the box's removal commits nothing.
  $effect(() => () => clearTimeout(pause));

  /**
   * A negative is allowed where the lower end, in the display unit, is below 0
   * or there is none; elsewhere a phone shows the decimal keypad, which has no
   * minus.
   */
  const allowsNegative = $derived(bound?.min === undefined || unit.fromSi(bound.min) < 0);
  /** A number as it may stand while typed: digits, one decimal point, and the minus only in front. */
  const typedNumber = $derived(allowsNegative ? /^-?\d*\.?\d*$/ : /^\d*\.?\d*$/);

  // Refuse an insertion whose text would not be a number being typed, before
  // it lands; a deletion from such a text leaves one.
  function admit(event: InputEvent) {
    if (!event.inputType.startsWith("insert")) {
      return;
    }
    const input = event.currentTarget as HTMLInputElement;
    const from = input.selectionStart ?? input.value.length;
    const to = input.selectionEnd ?? from;
    const inserted = event.data ?? event.dataTransfer?.getData("text/plain") ?? "";
    if (!typedNumber.test(input.value.slice(0, from) + inserted + input.value.slice(to))) {
      event.preventDefault();
    }
  }

  /**
   * The draft in SI, or `undefined` where there is nothing to commit: no
   * draft typed, so the box's text is the committed value's, which stands for
   * it and not for its rounding; a text that is not yet a number; or one that
   * parses to the value already stored, as "25." does over 25.
   */
  const draftInSi = $derived.by(() => {
    if (!typing) {
      return undefined;
    }
    const parsed = Number.parseFloat(typing.text);
    const si = Number.isFinite(parsed) ? unit.toSi(parsed) : undefined;
    return si === value ? undefined : si;
  });

  /** The draft's judgement dropped: nothing waits on the pause, and the box is not marked for it. */
  function dropJudgement() {
    clearTimeout(pause);
    draftOutOfRange = false;
  }

  // `typed`, the box's text after a keystroke, is the draft. Once the typing
  // pauses, a draft within its bounds commits and one out of range is marked
  // and waits; while it is typed, no draft is marked. A draft ended meanwhile,
  // its value changed from elsewhere, commits nothing.
  function judgeDraft(typed: string) {
    dropJudgement();
    draft = { text: typed, value: typing?.value ?? value };
    const si = draftInSi;
    if (si === undefined) {
      return;
    }
    pause = setTimeout(() => {
      if (!typing) {
        return;
      }
      if (isWithinBounds && !isWithinBounds(si)) {
        draftOutOfRange = true;
      } else {
        draft = { text: typing.text, value: si };
        oncommit(si);
      }
    }, COMMIT_PAUSE_MS);
  }

  // Enter and leaving the box commit whatever the draft is and end it, and the
  // box then shows what the owner committed, the draft cut or refused.
  function commitDraft() {
    // An arrow still held goes on in the box the focus moves to.
    keyHeldSince = undefined;
    dropJudgement();
    const si = draftInSi;
    draft = undefined;
    if (si !== undefined) {
      oncommit(si);
    }
  }

  /**
   * The value the last step was taken from. A hold steps no further where the
   * step left it there, at the bound or refused by the owner, which would
   * raise its notice again at every repeat.
   */
  let steppedFrom: number | undefined;

  // A step moves the committed value by the unit's step, held to the bound in
  // SI so a step to the end lands on the end itself, and commits only when it
  // moves the way it points: none at the end, and none back from a value
  // already past it. A step ends a draft typed before it. A long hold steps
  // `times` the unit's step at once.
  function stepBy(direction: 1 | -1, times = 1) {
    steppedFrom = value;
    dropJudgement();
    draft = undefined;
    const stepped = unit.toSi(unit.fromSi(value) + direction * times * unit.step);
    const si = Math.min(Math.max(stepped, bound?.min ?? -Infinity), bound?.max ?? Infinity);
    if (Math.sign(si - value) === direction) {
      oncommit(si);
    }
  }

  /** How long a held arrow's repeat may wait behind a recompute before it is dropped, [ms]. */
  const STALE_REPEAT_MS = 100;
  /** How long a hold lasts before each step grows by one more unit step, up to `MAX_STEP_TIMES`, [ms]. */
  const SPEED_UP_EVERY_MS = 1000;
  const MAX_STEP_TIMES = 3;

  /**
   * How many unit steps one step of a hold begun at `since` takes: one in its
   * first second, two in the next, three from then on. A step recomputes every
   * result, so a hold cannot step more often; it steps further instead.
   */
  function stepTimes(since: number): number {
    return Math.min(MAX_STEP_TIMES, 1 + Math.floor((performance.now() - since) / SPEED_UP_EVERY_MS));
  }

  /** When the arrow key now held took its first step in this box, by `performance.now()`; none while none is held. */
  let keyHeldSince: number | undefined;

  // Enter commits the draft; ↑ and ↓ step, a modified arrow keeping the caret's own meaning.
  function commitOrStepByKey(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.isComposing) {
      commitDraft();
      return;
    }
    const direction = ({ ArrowUp: 1, ArrowDown: -1 } as const)[event.key];
    if (direction === undefined || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      keyHeldSince = undefined;
      return;
    }
    event.preventDefault();
    // A held arrow repeats faster than a step recomputes, so its repeats queue
    // behind the recompute; one that waited is dropped, so the value stops when
    // the key is let go instead of running on through the queue. A repeat of a
    // press that took no step here, its modifier let go since or the focus
    // elsewhere, begins a hold as a press does.
    if (!event.repeat || keyHeldSince === undefined) {
      keyHeldSince = performance.now();
    } else if (value === steppedFrom || performance.now() - event.timeStamp > STALE_REPEAT_MS) {
      return;
    }
    stepBy(direction, stepTimes(keyHeldSince));
  }

  // A step button focuses the box, as the browser's spinner does, and takes no
  // focus itself: its mousedown is prevented, and its press focuses the box.
  function keepFocus(event: MouseEvent) {
    event.preventDefault();
  }

  /** How long a step button is held before it repeats, and the pause between repeats, [ms]. */
  const REPEAT_DELAY_MS = 400;
  const REPEAT_INTERVAL_MS = 50;

  /** The pause, then the paint before it, that a held step button's next step waits on. */
  let repeat: ReturnType<typeof setTimeout> | undefined;
  let paint: number | undefined;

  // A step button held down repeats its step until it is let go, the pointer
  // leaves it, or a step moves nothing (`steppedFrom`), the step growing on a
  // long hold as a held arrow's does. The next step waits until the last one is
  // painted, so a slow recompute slows the repeat instead of queueing steps that
  // would carry on after the button is let go. A press ends the hold before it,
  // as another finger's on the other button does.
  function holdStep(event: PointerEvent, direction: 1 | -1) {
    if (event.button !== 0) {
      return;
    }
    releaseStep();
    box?.focus();
    // Leaving another box commits its draft, which may move this one's value or bound: the step reads them after it.
    flushSync();
    const heldSince = performance.now();
    const again = () => {
      if (value === steppedFrom) {
        return;
      }
      stepBy(direction, stepTimes(heldSince));
      paint = requestAnimationFrame(() => {
        repeat = setTimeout(again, REPEAT_INTERVAL_MS);
      });
    };
    stepBy(direction);
    repeat = setTimeout(again, REPEAT_DELAY_MS);
  }

  // Both waits are cancelled: a paint left waiting would start the hold again.
  function releaseStep() {
    clearTimeout(repeat);
    if (paint !== undefined) {
      cancelAnimationFrame(paint);
    }
  }

  // A hold cut short by the box's removal steps no further.
  $effect(() => releaseStep);

  // No context menu opens over a step button, as a Ctrl+click on macOS or a
  // long press on a touch screen would: it takes the release, so the hold would
  // run on to the bound.
  function refuseMenu(event: MouseEvent) {
    event.preventDefault();
  }

  /** Both step buttons' attributes, all but the press, which names a direction. */
  const stepButtonAttributes = {
    size: "icon-xs",
    tabindex: -1,
    onmousedown: keepFocus,
    onpointerup: releaseStep,
    onpointerleave: releaseStep,
    onpointercancel: releaseStep,
    oncontextmenu: refuseMenu,
  } as const;

  /**
   * The box's attributes, the same whether it stands alone or inside a group,
   * but the two a draft changes: its text, which the input binds, and its
   * marking.
   */
  const boxAttributes = $derived({
    id,
    type: "text" as const,
    role: "spinbutton" as const,
    inputmode: allowsNegative ? undefined : ("decimal" as const),
    autocomplete: "off" as const,
    "aria-label": ariaLabel,
    onbeforeinput: admit,
    onkeydown: commitOrStepByKey,
    onblur: commitDraft,
  });
</script>

<!-- A release outside the window is not told to the page, so a hold ends as the window loses the focus. -->
<svelte:window onblur={releaseStep} />

<!-- The group draws the border, and the destructive colour while the box inside it is invalid. -->
<InputGroup.Root>
  <InputGroup.Input
    bind:ref={box}
    bind:value={() => shownText, judgeDraft}
    {...boxAttributes}
    aria-invalid={invalid || draftOutOfRange || undefined}
  />
  <InputGroup.Addon align="inline-end" class="box-end">
    <div class="step-buttons" aria-hidden="true">
      <InputGroup.Button {...stepButtonAttributes} onpointerdown={(event: PointerEvent) => holdStep(event, 1)}>
        <ChevronUpIcon />
      </InputGroup.Button>
      <InputGroup.Button {...stepButtonAttributes} onpointerdown={(event: PointerEvent) => holdStep(event, -1)}>
        <ChevronDownIcon />
      </InputGroup.Button>
    </div>
    {@render end?.()}
  </InputGroup.Addon>
</InputGroup.Root>
