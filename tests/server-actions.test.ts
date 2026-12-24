// @vitest-environment node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Le proxy laisse passer un POST d'action sur « / » sans session vérifiable : toute action que les
// écrans de l'app emportent vérifie donc elle-même la session.
const src = fileURLToPath(new URL("../src", import.meta.url));
const app = join(src, "app/(app)");
// La seule exception : se déconnecter ne lit aucune donnée.
const exceptions = ["auth/actions.ts#signOut"];

// Les actions d'un fichier qui n'appellent pas requireAccount().
function unguarded(code: string): string[] {
  const file = ts.createSourceFile("x.tsx", code, ts.ScriptTarget.Latest, true);
  const directive = (statements: ts.NodeArray<ts.Statement>) =>
    statements.some(
      (statement) =>
        ts.isExpressionStatement(statement) &&
        ts.isStringLiteral(statement.expression) &&
        statement.expression.text === "use server",
    );
  const guards = (node: ts.Node): boolean =>
    (ts.isCallExpression(node) &&
      node.expression.getText() === "requireAccount") ||
    ts.forEachChild(node, guards) === true;
  const actions = new Map<string, ts.Node>();
  const wholeFile = directive(file.statements);

  const visit = (node: ts.Node) => {
    // Une action déclarée dans un composant, par sa propre directive.
    if (
      ts.isFunctionLike(node) &&
      "body" in node &&
      node.body &&
      ts.isBlock(node.body as ts.Node) &&
      directive((node.body as ts.Block).statements)
    ) {
      actions.set(node.name?.getText() ?? "(anonyme)", node);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  if (wholeFile) {
    for (const statement of file.statements) {
      const exported =
        ts.canHaveModifiers(statement) &&
        ts
          .getModifiers(statement)
          ?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      if (ts.isTypeAliasDeclaration(statement)) continue;
      if (ts.isInterfaceDeclaration(statement)) continue;
      if (exported && ts.isFunctionDeclaration(statement)) {
        actions.set(statement.name?.text ?? "default", statement);
      } else if (exported && ts.isVariableStatement(statement)) {
        for (const declaration of statement.declarationList.declarations) {
          actions.set(declaration.name.getText(), declaration);
        }
      } else if (
        ts.isExportDeclaration(statement) ||
        ts.isExportAssignment(statement)
      ) {
        // Forme qu'on ne sait pas suivre : refusée.
        actions.set(statement.getText(), statement);
      }
    }
  }

  return [...actions].filter(([, node]) => !guards(node)).map(([name]) => name);
}

// Le fichier visé par un import local ; rien pour une dépendance.
function resolve(specifier: string, from: string) {
  if (!specifier.startsWith("@/") && !specifier.startsWith(".")) return;
  const base = specifier.startsWith("@/")
    ? join(src, specifier.slice(2))
    : join(dirname(from), specifier);
  return ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]
    .map((end) => base + end)
    .find((path) => existsSync(path) && statSync(path).isFile());
}

// Les écrans de l'app et tout ce qu'ils importent, de proche en proche.
function reached() {
  const files = new Set(
    readdirSync(app, { recursive: true, encoding: "utf8" })
      .filter((name) => /\.tsx?$/.test(name) && !name.includes(".test."))
      .map((name) => join(app, name)),
  );
  for (const file of files) {
    const { importedFiles } = ts.preProcessFile(readFileSync(file, "utf8"));
    for (const { fileName } of importedFiles) {
      const target = resolve(fileName, file);
      if (target && /\.tsx?$/.test(target)) files.add(target);
    }
  }
  return [...files];
}

describe("actions serveur des écrans de l'app", () => {
  it.each([
    [
      "exportée",
      '"use server"; export async function supprimer() { await efface(); }',
      ["supprimer"],
    ],
    [
      "fléchée",
      '"use server"; export const supprimer = async () => efface();',
      ["supprimer"],
    ],
    [
      "écrite dans un composant",
      'export default function Page() { async function supprimer() { "use server"; } }',
      ["supprimer"],
    ],
    [
      "réexportée",
      '"use server"; export { supprimer } from "./ailleurs";',
      ['export { supprimer } from "./ailleurs";'],
    ],
  ])("repère une action %s sans contrôle", (_, code, names) => {
    expect(unguarded(code)).toEqual(names);
  });

  it("accepte une action qui appelle requireAccount()", () => {
    const code =
      '"use server"; export async function supprimer() { await requireAccount(); }';

    expect(unguarded(code)).toEqual([]);
  });

  it("appellent toutes requireAccount(), hors la déconnexion", () => {
    const found = reached().flatMap((file) =>
      unguarded(readFileSync(file, "utf8")).map(
        (name) => `${relative(src, file)}#${name}`,
      ),
    );

    // L'égalité prouve aussi que le parcours atteint bien les actions importées.
    expect(found).toEqual(exceptions);
  });
});
