// Copy text to the clipboard, falling back to selecting it; the button says "Copied" for a moment. Returns that moment,
// so another control that copied the same text can show it on the button too.
export function initCopy(button: HTMLButtonElement, text: string, target?: HTMLElement): () => void {
  const label = button.textContent;
  let back = 0;
  const copied = () => {
    button.textContent = 'Copied';
    clearTimeout(back);
    back = window.setTimeout(() => { button.textContent = label; }, 1600);
  };
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      copied();
    } catch {
      if (!target) return;
      const r = document.createRange(), s = getSelection();
      r.selectNodeContents(target);
      s?.removeAllRanges();
      s?.addRange(r);
    }
  });
  return copied;
}
