// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

const frontMatter = read("../../DESIGN.md").split("---")[1];

// Lit un bloc « clé: valeur » du front matter, à n'importe quelle profondeur.
function block(name: string, indent = ""): [string, string][] {
  const body = frontMatter.match(
    new RegExp(`^${indent}${name}:\\n((?:${indent}  .*\\n)+)`, "m"),
  )?.[1];
  if (!body) throw new Error(`Bloc « ${name} » absent de DESIGN.md`);
  return [...body.matchAll(/^ *([\w-]+): "?([^"\n]+?)"?$/gm)].map((m) => [
    m[1],
    m[2],
  ]);
}

const theme = () => {
  const css = read("./globals.css");
  return new Map(
    [...css.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)].map((m) => [m[1], m[2]]),
  );
};

it("chaque couleur de DESIGN.md existe dans le thème, avec la même valeur", () => {
  const colors = block("colors");

  const declared = theme();

  expect(colors.length).toBeGreaterThan(0);
  for (const [name, value] of colors) {
    // Une couleur hexadécimale ne change pas avec la casse (Prettier l'écrit en minuscules).
    expect(declared.get(`--color-${name}`), name).toBe(value.toLowerCase());
  }
});

it("chaque rayon et chaque espacement de DESIGN.md existe dans le thème", () => {
  const radii = block("rounded");
  const spacings = block("spacing");

  const declared = theme();
  const unit = parseFloat(declared.get("--spacing") ?? "");

  for (const [name, value] of radii) {
    expect(declared.get(`--radius-${name}`), name).toBe(value);
  }
  // Un espacement est soit nommé, soit un multiple entier de l'unité Tailwind.
  for (const [name, value] of spacings) {
    const named = declared.get(`--spacing-${name}`);
    if (named) expect(named, name).toBe(value);
    else expect(Number.isInteger(parseFloat(value) / unit), name).toBe(true);
  }
});

it("chaque style de texte de DESIGN.md existe dans le thème", () => {
  const styles = [
    "screen-title",
    "card-title",
    "section-title",
    "body",
    "detail",
  ];
  const suffixes: Record<string, string> = {
    fontSize: "",
    fontWeight: "--font-weight",
    lineHeight: "--line-height",
    letterSpacing: "--letter-spacing",
  };

  const declared = theme();

  for (const style of styles) {
    for (const [property, value] of block(style, "  ")) {
      if (property === "fontFamily") continue;
      const token = `--text-${style}${suffixes[property]}`;
      expect(declared.get(token), token).toBe(value);
    }
  }
});

it("la barre a la couleur de sa recette, et une version opaque", () => {
  const [, r, g, b, alpha] =
    read("../../DESIGN.md").match(
      /^\| Barre \|.*`rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)`.*flou 16 px/m,
    ) ?? [];

  const declared = theme();

  expect(declared.get("--color-dock")).toBe(`rgb(${r} ${g} ${b} / ${alpha})`);
  expect(declared.get("--color-dock-solid")).toBe(`rgb(${r} ${g} ${b})`);
  expect(declared.get("--blur-dock")).toBe("16px");
});

it("aucun composant ne porte de couleur en dur ni de valeur arbitraire", () => {
  const src = new URL("../", import.meta.url);
  const files = readdirSync(src, { recursive: true, encoding: "utf8" }).filter(
    (file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"),
  );

  for (const file of files) {
    const code = readFileSync(new URL(file, src), "utf8");
    expect(code, file).not.toMatch(/#[\da-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/i);
    expect(code, file).not.toMatch(/[\w-]-\[[^\]]+\]/);
  }
});
