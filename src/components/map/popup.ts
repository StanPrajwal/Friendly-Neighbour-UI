import { MapMarker } from "./types";

/**
 * Builds marker popup content from DOM nodes so user-supplied venue names and
 * addresses are rendered as text and never parsed as HTML.
 */
export function createPopupContent(marker: Pick<MapMarker, "title" | "subtitle">): HTMLElement {
  const container = document.createElement("div");
  container.className = "text-xs p-1";

  const title = document.createElement("p");
  title.className = "font-bold text-gray-900";
  title.textContent = marker.title;
  container.appendChild(title);

  if (marker.subtitle) {
    const subtitle = document.createElement("p");
    subtitle.className = "text-gray-600 mt-0.5";
    subtitle.textContent = marker.subtitle;
    container.appendChild(subtitle);
  }

  return container;
}
