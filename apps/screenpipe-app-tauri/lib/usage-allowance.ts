// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

// 本地上下文用量展示用的等级；与产品额度/计费无关。

/** An allowance is "approaching" once four fifths of it is gone. Below that a
 *  user still has room to keep working, so the row stays visually quiet. */
export const USAGE_APPROACHING_PERCENT = 80;

export type UsageAllowanceState = "ok" | "approaching" | "reached";

export function usageAllowanceState(percent: number): UsageAllowanceState {
  if (percent >= 100) return "reached";
  if (percent >= USAGE_APPROACHING_PERCENT) return "approaching";
  return "ok";
}