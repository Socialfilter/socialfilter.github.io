export function clampTint(tint) {
  return {
    r: Math.min(255, Math.max(-255, tint.r)),
    g: Math.min(255, Math.max(-255, tint.g)),
    b: Math.min(255, Math.max(-255, tint.b)),
  };
}