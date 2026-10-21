import { describe, expect, it } from "vitest";
import { createPopupContent } from "./popup";

describe("createPopupContent", () => {
  it("renders venue names as text, not HTML", () => {
    const payload = `<img src=x onerror="window.__pwned=true">`;
    const el = createPopupContent({ title: payload, subtitle: `<script>alert(1)</script>` });

    expect(el.querySelector("img")).toBeNull();
    expect(el.querySelector("script")).toBeNull();
    expect(el.textContent).toContain(payload);
    expect(el.textContent).toContain("<script>alert(1)</script>");
  });

  it("omits the subtitle line when there is none", () => {
    const el = createPopupContent({ title: "Kanteerava Ground" });
    expect(el.querySelectorAll("p")).toHaveLength(1);
    expect(el.textContent).toBe("Kanteerava Ground");
  });
});
