import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  copyableCode,
  dedent,
  diffExamples,
  extractRegion,
  formatExample,
} from "./format.js";

const lines = (...values) => values.join("\n");

describe("extractRegion", () => {
  test("keeps the lines in a named region", () => {
    const source = [
      "a",
      "// #region one",
      "b",
      "// #endregion",
      "/* #region two */",
      "c",
      "/* #endregion */",
    ];
    assert.deepEqual(extractRegion(source, "two"), ["/* #region two */", "c"]);
  });

  test("joins a region split into segments", () => {
    const source = [
      "<!-- #region markup -->",
      "<a>",
      "<!-- #endregion -->",
      "hidden",
      "<!-- #region markup -->",
      "</a>",
      "<!-- #endregion -->",
    ];
    assert.deepEqual(
      extractRegion(source, "markup").filter((line) => !line.includes("#")),
      ["<a>", "</a>"],
    );
  });

  test("throws for a missing region", () => {
    assert.throws(() => extractRegion(["a"], "missing"), /No region "missing"/);
  });
});

describe("dedent", () => {
  test("removes the shared indentation and ignores blank lines", () => {
    assert.deepEqual(dedent(["    a", "", "      b"]), ["a", "", "  b"]);
  });

  test("handles no lines", () => {
    assert.deepEqual(dedent([]), []);
  });
});

describe("formatExample", () => {
  test("returns a whole file without lint comments or outer blank lines", () => {
    const source = lines("", "// eslint-disable-next-line", "a();", "", "");
    assert.equal(formatExample(source), "a();");
  });

  test("returns a region without markers or shared indentation", () => {
    const source = lines(
      "class A {",
      "  // #region method",
      "  b() {",
      "    /* eslint-disable-next-line */",
      "    return 1;",
      "  }",
      "  // #endregion",
      "}",
    );
    assert.equal(
      formatExample(source, "method"),
      lines("b() {", "  return 1;", "}"),
    );
  });
});

describe("diffExamples", () => {
  test("marks added, removed and unchanged lines", () => {
    assert.equal(
      diffExamples(lines("a", "b"), lines("a", "c")),
      lines(" a", "-b", "+c"),
    );
  });

  test("treats re-indented lines with words as unchanged", () => {
    assert.equal(
      diffExamples(
        lines("<li>", "</li>"),
        lines("<ul>", "  <li>", "  </li>", "</ul>"),
      ),
      lines("+<ul>", "   <li>", "   </li>", "+</ul>"),
    );
  });

  test("only matches punctuation lines with the same indentation", () => {
    assert.equal(
      diffExamples(lines("a {", "  }", "}"), lines("a {", "}")),
      lines(" a {", "-  }", " }"),
    );
  });

  test("keeps the new file's path comment as unchanged", () => {
    assert.equal(
      diffExamples(lines("// old/a.ts", "a"), lines("// new/a.ts", "a")),
      lines(" // new/a.ts", " a"),
    );
  });
});

describe("copyableCode", () => {
  test("copies plain code as it is", () => {
    assert.equal(copyableCode("a\n", "js"), "a");
  });

  test("copies the new code from a diff", () => {
    assert.equal(copyableCode(lines(" a", "-b", "+c", ""), "diff-js"), "a\nc");
  });
});
