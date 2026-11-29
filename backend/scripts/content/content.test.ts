import { describe, expect, test } from "bun:test";
import { findTryIts, splitFrontmatter, withoutTypedInput } from "./content";

const LESSON = `## Printing

\`\`\`python
print("Total:", 40 + 2)
\`\`\`

> **Try it:** Type this in the editor and press **Run**.
>
> You should see:
>
> \`\`\`text
> Total: 42
> \`\`\`

## Reading a name

\`\`\`python
name = input("Name: ")
print("Hi", name)
\`\`\`

> **Try it:** Run it. Type \`Asha\` and press Enter. You should see:
>
> \`\`\`text
> Name: Asha
> Hi Asha
> \`\`\`
`;

describe("findTryIts", () => {
  test("pairs each Try it with the code block before it, its output and what to type", () => {
    expect(findTryIts(LESSON, "python")).toEqual([
      { line: 7, code: 'print("Total:", 40 + 2)', stdin: [], expected: "Total: 42" },
      {
        line: 22,
        code: 'name = input("Name: ")\nprint("Hi", name)',
        stdin: ["Asha"],
        expected: "Name: Asha\nHi Asha",
      },
    ]);
  });

  test("ignores code in other languages and refuses a Try it without code", () => {
    const body = "```text\nTotal: 42\n```\n\n> **Try it:** Run it.\n>\n> ```text\n> 1\n> ```";
    expect(() => findTryIts(body, "python")).toThrow("must follow a python code block");
  });

  test("a paragraph between the code and the Try it breaks the pair", () => {
    const body =
      "```python\nprint(1)\n```\n\nSome words.\n\n> **Try it:** Run.\n>\n> ```text\n> 1\n> ```";
    expect(() => findTryIts(body, "python")).toThrow();
  });
});

test("reads typed input even when the sentence wraps onto the next line", () => {
  const body =
    "```python\nprint(input())\n```\n\n> **Try it:** Run it, type `Asha`\n> and press Enter.\n>\n> ```text\n> Asha\n> Asha\n> ```";
  expect(findTryIts(body, "python")[0]?.stdin).toEqual(["Asha"]);
});

describe("withoutTypedInput", () => {
  test("takes the echoed input out of a terminal transcript", () => {
    expect(withoutTypedInput("Name: Asha\nHi Asha\n", ["Asha"])).toBe("Name: Hi Asha\n");
    expect(withoutTypedInput("5\n7\n12\n", ["5", "7"])).toBe("12\n");
  });
});

describe("splitFrontmatter", () => {
  test("reads YAML frontmatter and the body", () => {
    const { data, body } = splitFrontmatter("---\nslug: hello\nminutes: 10\n---\n\n## Hi\n");
    expect(data).toEqual({ slug: "hello", minutes: 10 });
    expect(body).toBe("## Hi");
  });
});
