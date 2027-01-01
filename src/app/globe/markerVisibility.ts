type SceneLike = {
  traverse(callback: (object: unknown) => void): void;
};

type HtmlMarkerObject = {
  element?: HTMLElement;
  visible?: boolean;
};

export function applyHtmlMarkerVisibility(
  scene: SceneLike,
  visibleIds: ReadonlySet<string>,
) {
  scene.traverse((object) => {
    const marker = object as HtmlMarkerObject;
    const element = marker.element;
    if (!element || !element.dataset.pulseMarkerId) {
      return;
    }
    const isVisible = visibleIds.has(element.dataset.pulseMarkerId);
    marker.visible = isVisible;
    element.style.visibility = isVisible ? "visible" : "hidden";
  });
}

export function applySelectedMarkerClass(
  scene: SceneLike,
  selectedEventId: string | null,
) {
  scene.traverse((object) => {
    const marker = object as HtmlMarkerObject;
    const element = marker.element;
    if (!element || !element.dataset.pulseMarkerId) {
      return;
    }
    element.classList.toggle(
      "is-selected",
      element.dataset.pulseMarkerId === selectedEventId,
    );
  });
}
