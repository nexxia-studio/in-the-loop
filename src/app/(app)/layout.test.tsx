import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import AppLayout from "./layout";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

it("place le contenu dans la zone principale, avant la barre", () => {
  render(
    <AppLayout>
      <p>contenu</p>
    </AppLayout>,
  );

  const main = screen.getByRole("main");
  const dock = screen.getByRole("navigation");
  expect(main.textContent).toBe("contenu");
  expect(main.compareDocumentPosition(dock)).toBe(
    Node.DOCUMENT_POSITION_FOLLOWING,
  );
});
