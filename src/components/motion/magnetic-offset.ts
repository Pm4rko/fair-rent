type Point = { x: number; y: number };
type Rect = { left: number; top: number; width: number; height: number };

/** Offset that pulls an element toward the pointer: proportional to the distance from its centre, at most `max` px per axis. */
export function magneticOffset(pointer: Point, rect: Rect, max = 6): Point {
  const scale = max / (Math.max(rect.width, rect.height) / 2);
  const clamp = (v: number) => Math.max(-max, Math.min(max, v));
  return {
    x: clamp((pointer.x - (rect.left + rect.width / 2)) * scale) || 0,
    y: clamp((pointer.y - (rect.top + rect.height / 2)) * scale) || 0,
  };
}
