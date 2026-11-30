export function triggerConfetti() {
  if (typeof window === "undefined") return;
  const event = new CustomEvent("trigger-love-confetti");
  window.dispatchEvent(event);
}
