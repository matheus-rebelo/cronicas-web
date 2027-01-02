// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CatalogSelectField, type CatalogOption } from "./catalog-select-field";

const options: CatalogOption[] = Array.from({ length: 24 }, (_, index) => ({
  value: `skill-${index + 1}`,
  label: `Perícia ${String(index + 1).padStart(2, "0")}`,
  group: index < 6 ? "Físico" : "Mente",
}));

afterEach(cleanup);

describe("searchable catalog selector", () => {
  it("opens with every eligible option on first focus and restores the list after clearing a search", async () => {
    const user = userEvent.setup();
    render(<CatalogSelectField id="skills" label="Perícias" value="" options={options} onChange={vi.fn()} />);
    const input = screen.getByRole("combobox", { name: "Perícias" });

    await user.click(input);
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(24);
    expect(input.getAttribute("aria-expanded")).toBe("true");

    await user.type(input, "Perícia 17");
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(1);
    expect(within(screen.getByRole("listbox")).getByRole("option").textContent).toContain("Perícia 17");

    await user.clear(input);
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(24);
  });

  it("closes and reopens with a clean filter; separate selectors never share search state", async () => {
    const user = userEvent.setup();
    render(
      <>
        <CatalogSelectField id="skills-a" label="Perícias A" value="" options={options} onChange={vi.fn()} />
        <CatalogSelectField id="skills-b" label="Perícias B" value="" options={options} onChange={vi.fn()} />
        <button type="button">Fora do seletor</button>
      </>,
    );
    const first = screen.getByRole("combobox", { name: "Perícias A" });
    const second = screen.getByRole("combobox", { name: "Perícias B" });
    await user.click(first);
    await user.type(first, "Perícia 17");
    expect(within(screen.getByRole("listbox", { name: /Perícias A/ })).getAllByRole("option")).toHaveLength(1);

    await user.click(second);
    expect(within(screen.getByRole("listbox", { name: /Perícias B/ })).getAllByRole("option")).toHaveLength(24);
    await user.click(screen.getByRole("button", { name: "Fora do seletor" }));
    await waitFor(() => expect(first.getAttribute("aria-expanded")).toBe("false"));

    await user.click(first);
    expect(within(screen.getByRole("listbox", { name: /Perícias A/ })).getAllByRole("option")).toHaveLength(24);
  });

  it("supports first-touch option selection and keyboard navigation without relying on hover", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<CatalogSelectField id="skills" label="Perícias" value="" options={options} onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Perícias" });
    await user.click(input);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("skill-2");
    expect(input.getAttribute("aria-expanded")).toBe("false");

    await user.click(input);
    const option = screen.getByRole("option", { name: /Perícia 03/ });
    fireEvent.pointerDown(option, { pointerType: "touch" });
    fireEvent.click(option);
    expect(onChange).toHaveBeenLastCalledWith("skill-3");
  });

  it("keeps the current selection stable when the eligible contextual option set changes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { rerender } = render(<CatalogSelectField id="learning-skills" label="Perícias de aprendizado" value="skill-20" options={options} onChange={onChange} />);
    const reducedOptions = options.filter((option) => option.value !== "skill-20");
    rerender(<CatalogSelectField id="learning-skills" label="Perícias de aprendizado" value="skill-20" options={reducedOptions} onChange={onChange} />);
    const input = screen.getByRole("combobox", { name: "Perícias de aprendizado" });
    expect(input.getAttribute("value")).toBe("Perícia 20");
    await user.click(input);
    expect(within(screen.getByRole("listbox")).getAllByRole("option")).toHaveLength(23);
  });
});
