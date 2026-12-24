import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Dock } from "./Dock";

const usePathname = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ usePathname }));

const links = () => within(screen.getByRole("navigation")).getAllByRole("link");

describe("barre", () => {
  it("propose Sources et Skills", () => {
    usePathname.mockReturnValue("/");

    render(<Dock />);

    expect(
      links().map((link) => [link.textContent, link.getAttribute("href")]),
    ).toEqual([
      ["Sources", "/"],
      ["Skills", "/skills"],
    ]);
  });

  it.each([
    ["/", "Sources"],
    ["/skills", "Skills"],
  ])("indique l'entrée courante sur %s", (pathname, name) => {
    usePathname.mockReturnValue(pathname);

    render(<Dock />);

    const current = links().filter(
      (link) => link.getAttribute("aria-current") === "page",
    );
    expect(current.map((link) => link.textContent)).toEqual([name]);
  });

  it("entoure d'un bord la seule entrée courante", () => {
    usePathname.mockReturnValue("/");

    render(<Dock />);

    expect(
      links().map((link) => link.classList.contains("border-control-border")),
    ).toEqual([true, false]);
  });
});
