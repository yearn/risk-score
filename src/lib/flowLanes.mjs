// @ts-check
/**
 * Lays out a route's steps as a lane diagram: one column per participant,
 * one row per step, top to bottom in execution order.
 *
 *   call      dashed arrow between two lanes, labelled with the action
 *   transfer  solid arrow, labelled with the asset
 *   mint, burn, swap   a pill on the lane where it happens
 *   wait      a band across every lane
 *
 * Pure geometry: the caller passes plain-text labels and gets coordinates
 * back, so the page only draws. Widths are estimated from character counts,
 * which is why labels wrap early rather than late.
 */

const PAD = 20;
const HEADER_TOP = 8;
const HEADER_H = 46;
const LABEL_LINE = 16;
/** A blocker mark: its centre sits MARK_GAP from what it marks, radius MARK_R. */
const MARK_GAP = 12;
const MARK_R = 7;
const MARK_ROOM = MARK_GAP + MARK_R + 1;
/** Average glyph width of the page font at the sizes the diagram uses. */
const CHAR_11 = 6;
const CHAR_12 = 6.5;
const CHAR_13 = 7.3;

/**
 * Lane width by lane count: wide when few, narrower as they add up. Up to six
 * lanes fit the site's 960px column without scrolling.
 */
export function laneWidth(count) {
  if (count <= 4) return 200;
  if (count === 5) return 170;
  if (count === 6) return 140;
  return 130;
}

/**
 * Wrap `text` into at most `maxLines` lines of `maxChars`, on spaces. A word
 * longer than a line is cut, and text that does not fit ends in an ellipsis.
 */
export function wrapLabel(text, maxChars, maxLines = 2) {
  const limit = Math.max(4, Math.floor(maxChars));
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = "";
  let cut = false;
  for (const raw of words) {
    const word = raw.length > limit ? `${raw.slice(0, limit - 1)}…` : raw;
    const next = line ? `${line} ${word}` : word;
    if (next.length <= limit) {
      line = next;
      continue;
    }
    if (lines.length === maxLines - 1) {
      cut = true;
      break;
    }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  if (cut) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = `${last.length >= limit ? last.slice(0, limit - 1).trimEnd() : last}…`;
  }
  return lines;
}

/** Participants a step names, in the order it names them. */
export function stepParticipants(step) {
  switch (step?.type) {
    case "call":
    case "transfer":
      return [step.from, step.to];
    case "mint":
      return [step.to];
    case "burn":
      return [step.holder];
    case "swap":
      return [step.at];
    default:
      return [];
  }
}

/** Worst blocker status on a step: active, then unknown, then potential. */
function blockerStatus(step) {
  const list = Array.isArray(step.blocked_when) ? step.blocked_when : [];
  if (!list.length) return undefined;
  const statuses = list.map((b) => b?.status ?? "potential");
  return statuses.includes("active") ? "active" : statuses.includes("unknown") ? "unknown" : "potential";
}

/**
 * @param {Array<any>} steps A route's steps, in order.
 * @param {{
 *   label: (id: string) => string,
 *   role?: (id: string) => string | undefined,
 *   asset: (expr: any) => string,
 *   wait: (paramId: string) => string,
 *   action?: (text: string) => string,
 * }} text Plain-text resolvers: participant name and (optionally) its role,
 *   asset expression, wait duration, and (optionally) a call's action
 *   sentence.
 */
export function laneDiagram(steps, text) {
  const ids = [];
  for (const s of steps) for (const id of stepParticipants(s)) if (id !== undefined && !ids.includes(id)) ids.push(id);
  const lw = laneWidth(ids.length);
  const width = PAD * 2 + Math.max(ids.length, 1) * lw;
  const x = (id) => PAD + lw * (ids.indexOf(id) + 0.5);
  // A lane with a role shows its name and the role on one line each; without
  // one, the name may wrap to two lines.
  const lanes = ids.map((id) => {
    const role = text.role?.(id);
    return {
      id,
      /** The full name, for a tooltip when the header had to shorten it. */
      title: role ? `${text.label(id)} (${role})` : text.label(id),
      x: x(id),
      width: lw - 20,
      label: wrapLabel(text.label(id), (lw - 36) / CHAR_13, role ? 1 : 2),
      role: role ? wrapLabel(role, (lw - 32) / CHAR_11, 1)[0] : undefined,
    };
  });

  const rows = [];
  let y = HEADER_TOP + HEADER_H + 14;
  const pill = (laneId, label, tone, step) => {
    const blocked = blockerStatus(step);
    // A blocked pill carries a mark on its right, which needs room inside the
    // drawing too: on the last lane the pill moves left, or narrows, for it.
    const room = blocked ? MARK_ROOM : 0;
    const w = Math.min(width - 8 - room, Math.max(72, label.length * CHAR_12 + 28));
    const cx = Math.min(width - 4 - room - w / 2, Math.max(4 + w / 2, x(laneId)));
    rows.push({
      kind: "pill",
      tone,
      y: y + 12,
      x: cx,
      width: w,
      text: label,
      blocked,
      markX: blocked ? cx + w / 2 + MARK_GAP : undefined,
    });
    y += 40;
  };

  for (const s of steps) {
    const optional = s.optional === true ? " (optional)" : "";
    if (s.type === "wait") {
      rows.push({ kind: "wait", y: y + 15, x: PAD / 2, width: width - PAD, text: `Wait ${text.wait(s.duration)}` });
      y += 46;
    } else if (s.type === "mint") {
      pill(s.to, `${text.asset(s.asset)} minted${optional}`, "asset", s);
    } else if (s.type === "burn") {
      pill(s.holder, `${text.asset(s.asset)} burned${optional}`, "asset", s);
    } else if (s.type === "swap") {
      pill(s.at, `${text.asset(s.from_asset)} → ${text.asset(s.to_asset)}${optional}`, "swap", s);
    } else if (s.type === "call" || s.type === "transfer") {
      const isCall = s.type === "call";
      const label =
        (isCall ? (s.action ? (text.action ?? ((t) => t))(s.action) : `${s.function}()`) : text.asset(s.asset)) + optional;
      if (s.from === s.to) {
        pill(s.from, label, isCall ? "call" : "asset", s);
        continue;
      }
      const [x1, x2] = [x(s.from), x(s.to)];
      // A label may be wider than a short arrow (it has a halo over the
      // lifelines), but never wider than the drawing.
      const room = Math.min(width - 16, Math.max(Math.abs(x2 - x1), lw * 1.6)) - 20;
      const lines = wrapLabel(label, room / CHAR_12);
      const half = (Math.max(...lines.map((l) => l.length), 0) * CHAR_12) / 2;
      const lineY = y + lines.length * LABEL_LINE + 8;
      rows.push({
        kind: isCall ? "call" : "transfer",
        y: lineY,
        x1,
        x2,
        label: lines,
        labelX: Math.min(width - 8 - half, Math.max(8 + half, (x1 + x2) / 2)),
        labelY: y + 12,
        blocked: blockerStatus(s),
        // Just before the arrowhead, which is always between two lanes.
        markX: blockerStatus(s) ? x2 - Math.sign(x2 - x1) * 26 : undefined,
      });
      y = lineY + 18;
    }
  }

  const lifelineBottom = y + 4;
  return {
    width,
    height: lifelineBottom + 12,
    lanes,
    header: { top: HEADER_TOP, height: HEADER_H },
    lifeline: { top: HEADER_TOP + HEADER_H, bottom: lifelineBottom },
    rows,
  };
}
