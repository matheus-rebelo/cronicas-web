import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DieSelector } from "./die-selector";

describe("manual die selector", () => {
  it("renders every documented grade as a keyboard-focusable pressed-state button", () => {
    const html = renderToStaticMarkup(createElement(DieSelector, { label: "Físico", value: "d8", onChange: () => undefined }));

    for (const value of ["d4", "d6", "d8", "d10", "d12"]) {
      expect(html).toContain(`aria-label="${value}`);
      expect(html).toContain(`<span class="font-semibold tabular-nums">${value}</span>`);
    }
    expect(html).toContain("aria-pressed=\"true\" aria-label=\"d8");
    expect(html).toContain("aria-pressed=\"false\" aria-label=\"d4");
    expect(html).toContain("<svg");
  });
});
