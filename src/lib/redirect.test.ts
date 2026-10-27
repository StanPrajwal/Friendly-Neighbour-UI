import { describe, expect, it } from "vitest";
import { nextPath, withNext } from "./redirect";

describe("nextPath", () => {
  it("returns to the page that asked for sign-in", () => {
    expect(nextPath("?next=%2Ftournaments%2Fabc")).toBe("/tournaments/abc");
    expect(nextPath(withNext("/login", "/tournaments/abc?x=1").split("?").slice(1).join("?"))).toBe("/tournaments/abc?x=1");
  });

  it("never leaves the site", () => {
    expect(nextPath("?next=https://evil.example")).toBe("/profile");
    expect(nextPath("?next=//evil.example")).toBe("/profile");
    expect(nextPath("?next=/\\evil.example")).toBe("/profile"); // browsers treat /\ like //
    expect(nextPath("")).toBe("/profile");
  });
});
