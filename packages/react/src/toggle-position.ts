export interface TogglePosition {
  x: number;
  y: number;
}

export const TOGGLE_POSITION_STORAGE_KEY = 'miren-flags-devtools:toggle-position';
const VIEWPORT_PADDING = 8;

export function clampTogglePosition(
  pos: TogglePosition,
  buttonWidth: number,
  buttonHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): TogglePosition {
  const maxX = Math.max(
    VIEWPORT_PADDING,
    viewportWidth - buttonWidth - VIEWPORT_PADDING,
  );
  const maxY = Math.max(
    VIEWPORT_PADDING,
    viewportHeight - buttonHeight - VIEWPORT_PADDING,
  );

  return {
    x: Math.min(Math.max(pos.x, VIEWPORT_PADDING), maxX),
    y: Math.min(Math.max(pos.y, VIEWPORT_PADDING), maxY),
  };
}

export function loadStoredTogglePosition(): TogglePosition | null {
  try {
    const raw = localStorage.getItem(TOGGLE_POSITION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as TogglePosition).x === 'number' &&
      typeof (parsed as TogglePosition).y === 'number' &&
      Number.isFinite((parsed as TogglePosition).x) &&
      Number.isFinite((parsed as TogglePosition).y)
    ) {
      return {
        x: (parsed as TogglePosition).x,
        y: (parsed as TogglePosition).y,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveStoredTogglePosition(pos: TogglePosition): void {
  try {
    localStorage.setItem(TOGGLE_POSITION_STORAGE_KEY, JSON.stringify(pos));
  } catch {
    // ignore storage errors
  }
}
