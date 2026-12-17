import { globSync, readFileSync, writeFileSync } from "node:fs";

import ts from "typescript";

const awaits = (statement: ts.VariableStatement): boolean =>
  statement.declarationList.declarations.some(
    ({ initializer }) => initializer && ts.isAwaitExpression(initializer),
  );

const testStep = (statement: ts.ExpressionStatement, source: ts.SourceFile): string => {
  const { expression } = statement;
  const awaited = ts.isAwaitExpression(expression);
  const call = awaited ? expression.expression : expression;

  if (/^expect[.(]/.test(call.getText(source))) {
    return "assertion";
  }

  return awaited ? "action" : "sync";
};

const isType = (statement: ts.Statement): boolean =>
  ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement);

const separate = (before: ts.Statement, after: ts.Statement): boolean => {
  if (ts.isIfStatement(before) || ts.isIfStatement(after) || ts.isReturnStatement(after)) {
    return true;
  }

  if (
    (isType(before) && ts.isVariableStatement(after)) ||
    (ts.isVariableStatement(before) && isType(after))
  ) {
    return true;
  }

  if (ts.isVariableStatement(before) && ts.isVariableStatement(after)) {
    return awaits(before) !== awaits(after);
  }

  return (
    (ts.isVariableStatement(before) && ts.isExpressionStatement(after)) ||
    (ts.isExpressionStatement(before) && ts.isVariableStatement(after))
  );
};

const containsJsx = (node: ts.Node): boolean =>
  ts.isJsxElement(node) ||
  ts.isJsxSelfClosingElement(node) ||
  ts.isJsxFragment(node) ||
  Boolean(ts.forEachChild(node, containsJsx));

export const missingLines = (file: string, text: string): number[] => {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  const lineAt = (offset: number): number => source.getLineAndCharacterOfPosition(offset).line;

  const isMultiline = (statement: ts.Statement): boolean =>
    lineAt(statement.getStart(source)) !== lineAt(statement.end);

  const isTest = /\.(spec|test)\.tsx?$/.test(file);

  const separateSteps = (before: ts.Statement, after: ts.Statement): boolean => {
    if (!isTest || !ts.isExpressionStatement(before) || !ts.isExpressionStatement(after)) {
      return false;
    }

    const step = testStep(before, source);

    if (step !== testStep(after, source)) {
      return true;
    }

    return step === "action" && [before, after].some(isMultiline);
  };

  const gapsIn = (node: ts.Node): number[] => {
    if (ts.isJsxElement(node) || ts.isJsxFragment(node)) {
      return node.children.flatMap((child, index, children) => {
        if (!ts.isJsxText(child) || !/^[ \t]*\r?\n[ \t]*$/.test(child.text)) {
          return [];
        }

        const before = children[index - 1];
        const after = children[index + 1];

        return before && after && containsJsx(before) && containsJsx(after)
          ? [lineAt(child.end)]
          : [];
      });
    }

    if (!ts.isSourceFile(node) && !ts.isBlock(node)) {
      return [];
    }

    return node.statements.flatMap((statement, index) => {
      const previous = node.statements[index - 1];

      if (!previous || lineAt(previous.end) + 1 !== lineAt(statement.getStart(source))) {
        return [];
      }

      const needsGap = separate(previous, statement) || separateSteps(previous, statement);

      return needsGap ? [lineAt(previous.end) + 1] : [];
    });
  };

  const visit = (node: ts.Node): number[] =>
    gapsIn(node).concat(node.getChildren(source).flatMap(visit));

  return visit(source).sort((a, b) => a - b);
};

const check = (file: string, write: boolean): boolean => {
  const text = readFileSync(file, "utf8");
  const gaps = missingLines(file, text);

  if (!gaps.length) {
    return true;
  }

  if (!write) {
    console.error(`${file} — ligne vide attendue avant ${gaps.map((line) => line + 1).join(", ")}`);

    return false;
  }

  const lines = new Set(gaps);

  const result = text
    .split("\n")
    .map((line, index) => (lines.has(index) ? `\n${line}` : line))
    .join("\n");

  writeFileSync(file, result);

  return true;
};

if (import.meta.main) {
  const args = process.argv.slice(2);
  const paths = args.filter((arg) => arg !== "--write");
  const files = paths.length
    ? paths
    : globSync(["{src,scripts,e2e,packages}/**/*.{ts,tsx}", "*.config.ts"], {
        exclude: ["**/node_modules/**", "**/dist/**", "**/coverage/**"],
      });

  const results = files
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith("routeTree.gen.ts"))
    .map((file) => check(file, args.includes("--write")));

  if (results.includes(false)) {
    console.error("Lancez pnpm check:fix pour aérer ces blocs.");
    process.exitCode = 1;
  }
}
