// Reports true only while the element intersects the viewport and the browser tab is visible.
export function observeVisibility(element: Element, onChange: (visible: boolean) => void): () => void {
  let intersecting = typeof IntersectionObserver === 'undefined';
  const report = () => onChange(intersecting && !document.hidden);

  const observer =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver((entries) => {
          intersecting = entries[entries.length - 1].isIntersecting;
          report();
        });

  observer?.observe(element);
  document.addEventListener('visibilitychange', report);
  report();

  return () => {
    observer?.disconnect();
    document.removeEventListener('visibilitychange', report);
  };
}
