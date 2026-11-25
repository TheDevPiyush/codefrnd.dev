import type { ProblemInput } from "@codefrnd/shared";

// Sample practice content for a fresh environment. Expected output is left out wherever the
// reference solutions can produce it: validation fills it in before anything is published.

type Sample = ProblemInput & { slug: string };
type Lang = ProblemInput["languages"][number];

const lang = (
  language: Lang["language"],
  entryPath: string,
  starter: string,
  solution: string,
): Lang => ({
  language,
  entryPath,
  starterFiles: [{ path: entryPath, content: starter }],
  solutionFiles: [{ path: entryPath, content: solution }],
});

const readNumberStarter = {
  python: "n = int(input())\n\n# Your code here\n",
  javascript:
    'const n = Number(require("fs").readFileSync(0, "utf8").trim());\n\n// Your code here\n',
  c: '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    // Your code here\n    return 0;\n}\n',
  java: "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        int n = new Scanner(System.in).nextInt();\n        // Your code here\n    }\n}\n",
};

const hollowDiamond: Sample = {
  slug: "hollow-diamond",
  kind: "puzzle",
  title: "Hollow Diamond",
  difficulty: "easy",
  tags: ["Patterns", "Loops"],
  statement: `Print a **hollow diamond** of stars whose top half has \`n\` rows.

The diamond is \`2n - 1\` rows tall. Each row has stars only on its edges and spaces inside. Don't print spaces after the last star on a line.

## Input

A single integer \`n\`.

## Output

The diamond, one row per line.

## Constraints

- \`1 ≤ n ≤ 50\`

> **Tip:** before thinking about the inside, work out how many spaces come before the first star on row \`i\`.`,
  hints: [
    "Row `i` of the top half (counting from 0) starts with `n - 1 - i` spaces.",
    "Every row except the first and last has two stars, `2i - 1` spaces apart.",
    "The bottom half is the top half without its last row, upside down.",
  ],
  languages: [
    lang(
      "python",
      "main.py",
      readNumberStarter.python,
      `n = int(input())
rows = []
for i in range(n):
    pad = " " * (n - 1 - i)
    rows.append(pad + "*" if i == 0 else pad + "*" + " " * (2 * i - 1) + "*")
print("\\n".join(rows + rows[-2::-1]))
`,
    ),
    lang(
      "javascript",
      "index.js",
      readNumberStarter.javascript,
      `const n = Number(require("fs").readFileSync(0, "utf8").trim());
const row = (i) => " ".repeat(n - 1 - i) + "*" + (i === 0 ? "" : " ".repeat(2 * i - 1) + "*");
const top = Array.from({ length: n }, (_, i) => row(i));
console.log([...top, ...top.slice(0, -1).reverse()].join("\\n"));
`,
    ),
    lang(
      "c",
      "main.c",
      readNumberStarter.c,
      `#include <stdio.h>

static void row(int n, int i) {
    for (int s = 0; s < n - 1 - i; s++) putchar(' ');
    putchar('*');
    if (i > 0) {
        for (int s = 0; s < 2 * i - 1; s++) putchar(' ');
        putchar('*');
    }
    putchar('\\n');
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) row(n, i);
    for (int i = n - 2; i >= 0; i--) row(n, i);
    return 0;
}
`,
    ),
    lang(
      "java",
      "Main.java",
      readNumberStarter.java,
      `import java.util.Scanner;

public class Main {
    static String row(int n, int i) {
        String pad = " ".repeat(n - 1 - i);
        return i == 0 ? pad + "*" : pad + "*" + " ".repeat(2 * i - 1) + "*";
    }

    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) out.append(row(n, i)).append('\\n');
        for (int i = n - 2; i >= 0; i--) out.append(row(n, i)).append('\\n');
        System.out.print(out);
    }
}
`,
    ),
  ],
  tests: [
    {
      input: "3",
      sample: true,
      explanation: "The top half has 3 rows, so the diamond is 5 rows tall.",
    },
    { input: "1", sample: true, explanation: "A diamond of one row is a single star." },
    { input: "2" },
    { input: "4" },
    { input: "7" },
    { input: "20" },
    { input: "50" },
  ],
};

const spiralMatrix: Sample = {
  slug: "spiral-matrix",
  kind: "puzzle",
  title: "Spiral Matrix",
  difficulty: "medium",
  tags: ["Patterns", "Simulation"],
  statement: `Fill an \`n × n\` grid with the numbers \`1\` to \`n²\`, walking in a **clockwise spiral** from the top-left corner, then print it.

Walk right along the top row, down the right side, left along the bottom, up the left side, and keep turning inwards until the grid is full.

## Input

A single integer \`n\`.

## Output

\`n\` lines, each with \`n\` numbers separated by single spaces.

## Constraints

- \`1 ≤ n ≤ 20\``,
  hints: [
    "Keep a direction and turn right whenever the next cell is outside the grid or already filled.",
    "Directions in order: right, down, left, up. Turning is moving to the next one, wrapping around.",
  ],
  languages: [
    lang(
      "python",
      "main.py",
      readNumberStarter.python,
      `n = int(input())
grid = [[0] * n for _ in range(n)]
moves = [(0, 1), (1, 0), (0, -1), (-1, 0)]
r = c = d = 0
for k in range(1, n * n + 1):
    grid[r][c] = k
    nr, nc = r + moves[d][0], c + moves[d][1]
    if not (0 <= nr < n and 0 <= nc < n) or grid[nr][nc]:
        d = (d + 1) % 4
    r, c = r + moves[d][0], c + moves[d][1]
for row in grid:
    print(" ".join(map(str, row)))
`,
    ),
    lang(
      "javascript",
      "index.js",
      readNumberStarter.javascript,
      `const n = Number(require("fs").readFileSync(0, "utf8").trim());
const grid = Array.from({ length: n }, () => Array(n).fill(0));
const moves = [[0, 1], [1, 0], [0, -1], [-1, 0]];
let r = 0, c = 0, d = 0;
for (let k = 1; k <= n * n; k++) {
  grid[r][c] = k;
  const nr = r + moves[d][0], nc = c + moves[d][1];
  if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] !== 0) d = (d + 1) % 4;
  r += moves[d][0];
  c += moves[d][1];
}
console.log(grid.map((row) => row.join(" ")).join("\\n"));
`,
    ),
    lang(
      "c",
      "main.c",
      readNumberStarter.c,
      `#include <stdio.h>

int main(void) {
    int n, grid[20][20] = {0};
    int moves[4][2] = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
    scanf("%d", &n);
    int r = 0, c = 0, d = 0;
    for (int k = 1; k <= n * n; k++) {
        grid[r][c] = k;
        int nr = r + moves[d][0], nc = c + moves[d][1];
        if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc]) d = (d + 1) % 4;
        r += moves[d][0];
        c += moves[d][1];
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) printf(j ? " %d" : "%d", grid[i][j]);
        putchar('\\n');
    }
    return 0;
}
`,
    ),
    lang(
      "java",
      "Main.java",
      readNumberStarter.java,
      `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        int n = new Scanner(System.in).nextInt();
        int[][] grid = new int[n][n];
        int[][] moves = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        int r = 0, c = 0, d = 0;
        for (int k = 1; k <= n * n; k++) {
            grid[r][c] = k;
            int nr = r + moves[d][0], nc = c + moves[d][1];
            if (nr < 0 || nr >= n || nc < 0 || nc >= n || grid[nr][nc] != 0) d = (d + 1) % 4;
            r += moves[d][0];
            c += moves[d][1];
        }
        StringBuilder out = new StringBuilder();
        for (int[] row : grid) {
            for (int j = 0; j < n; j++) out.append(j == 0 ? "" : " ").append(row[j]);
            out.append('\\n');
        }
        System.out.print(out);
    }
}
`,
    ),
  ],
  tests: [
    {
      input: "3",
      sample: true,
      explanation: "1 2 3 go right, 4 5 go down, 6 7 go left, 8 goes up, and 9 fills the middle.",
    },
    { input: "4", sample: true },
    { input: "1" },
    { input: "2" },
    { input: "5" },
    { input: "10" },
    { input: "20" },
  ],
};

// A long hidden test, the same every time the seed runs.
const manyNumbers = Array.from({ length: 5000 }, (_, i) => ((i * 7919) % 20011) - 10000);

const secondLargest: Sample = {
  slug: "second-largest",
  kind: "drill",
  title: "Second Largest",
  difficulty: "easy",
  tags: ["Arrays"],
  statement: `Given a list of integers, print the **second largest distinct value**.

If every number is the same, there is no second largest: print \`NONE\`.

## Input

The first line has \`n\`, how many numbers there are. The second line has the \`n\` numbers, separated by spaces.

## Output

The second largest distinct value, or \`NONE\`.

## Constraints

- \`1 ≤ n ≤ 10⁵\`
- Every number is between \`-10⁹\` and \`10⁹\`

Try to solve it in one pass, without sorting.`,
  hints: [
    "Duplicates of the largest value don't count: `5 5 3` has `3` as its second largest.",
    "Keep two values as you go: the largest so far, and the largest value below it.",
  ],
  languages: [
    lang(
      "python",
      "main.py",
      "n = int(input())\nnumbers = list(map(int, input().split()))\n\n# Your code here\n",
      `input()
values = set(map(int, input().split()))
print(sorted(values)[-2] if len(values) > 1 else "NONE")
`,
    ),
    lang(
      "javascript",
      "index.js",
      'const [first, second = ""] = require("fs").readFileSync(0, "utf8").split("\\n");\nconst numbers = second.trim().split(/\\s+/).map(Number);\n\n// Your code here\n',
      `const lines = require("fs").readFileSync(0, "utf8").split("\\n");
const values = [...new Set(lines[1].trim().split(/\\s+/).map(Number))].sort((a, b) => b - a);
console.log(values.length > 1 ? String(values[1]) : "NONE");
`,
    ),
    lang(
      "c",
      "main.c",
      '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) {\n        long long x;\n        scanf("%lld", &x);\n        // Your code here\n    }\n    return 0;\n}\n',
      `#include <stdio.h>

int main(void) {
    int n, haveFirst = 0, haveSecond = 0;
    long long first = 0, second = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (!haveFirst || x > first) {
            if (haveFirst) {
                second = first;
                haveSecond = 1;
            }
            first = x;
            haveFirst = 1;
        } else if (x < first && (!haveSecond || x > second)) {
            second = x;
            haveSecond = 1;
        }
    }
    if (haveSecond) printf("%lld\\n", second);
    else printf("NONE\\n");
    return 0;
}
`,
    ),
    lang(
      "java",
      "Main.java",
      "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        int n = in.nextInt();\n        for (int i = 0; i < n; i++) {\n            long x = in.nextLong();\n            // Your code here\n        }\n    }\n}\n",
      `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(in.readLine().trim());
        StringTokenizer tokens = new StringTokenizer(in.readLine());
        Long first = null, second = null;
        for (int i = 0; i < n; i++) {
            long x = Long.parseLong(tokens.nextToken());
            if (first == null || x > first) {
                second = first;
                first = x;
            } else if (x < first && (second == null || x > second)) {
                second = x;
            }
        }
        System.out.println(second == null ? "NONE" : second.toString());
    }
}
`,
    ),
  ],
  tests: [
    {
      input: "5\n3 9 4 9 7",
      sample: true,
      explanation: "9 is the largest (twice), so the answer is 7.",
    },
    { input: "3\n4 4 4", sample: true, explanation: "Every number is the same." },
    { input: "1\n42" },
    { input: "2\n-5 -9" },
    { input: "6\n1000000000 -1000000000 999999999 1000000000 0 5" },
    { input: "4\n-1 -1 -2 -2" },
    { input: `${manyNumbers.length}\n${manyNumbers.join(" ")}` },
  ],
};

const balancedBrackets: Sample = {
  slug: "balanced-brackets",
  kind: "drill",
  title: "Balanced Brackets",
  difficulty: "medium",
  tags: ["Stack", "Strings"],
  statement: `A string of brackets is **balanced** when every opening bracket is closed by the same kind of bracket, in the right order.

\`([]{})\` is balanced. \`([)]\` is not: the \`(\` is closed before the \`[\` inside it.

For each string, print \`YES\` if it is balanced and \`NO\` if it isn't.

## Input

The first line has \`t\`, the number of strings. Each of the next \`t\` lines has one string made of \`()[]{}\`.

## Output

\`t\` lines, each \`YES\` or \`NO\`.

## Constraints

- \`1 ≤ t ≤ 100\`
- Each string has between 1 and 10 000 brackets`,
  hints: [
    "The bracket that must close next is always the most recent one still open.",
    "Push opening brackets onto a stack. A closing bracket must match the top of the stack.",
    "Don't forget the end: anything still on the stack was never closed.",
  ],
  languages: [
    lang(
      "python",
      "main.py",
      "t = int(input())\nfor _ in range(t):\n    s = input().strip()\n    # Your code here\n",
      `PAIRS = {")": "(", "]": "[", "}": "{"}


def balanced(s):
    stack = []
    for ch in s:
        if ch in PAIRS:
            if not stack or stack.pop() != PAIRS[ch]:
                return False
        else:
            stack.append(ch)
    return not stack


for _ in range(int(input())):
    print("YES" if balanced(input().strip()) else "NO")
`,
    ),
    lang(
      "javascript",
      "index.js",
      'const [t, ...lines] = require("fs").readFileSync(0, "utf8").split("\\n");\nfor (const s of lines.slice(0, Number(t))) {\n  // Your code here\n}\n',
      `const PAIRS = { ")": "(", "]": "[", "}": "{" };
const balanced = (s) => {
  const stack = [];
  for (const ch of s) {
    if (ch in PAIRS) {
      if (stack.pop() !== PAIRS[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
};
const [t, ...lines] = require("fs").readFileSync(0, "utf8").split("\\n");
console.log(lines.slice(0, Number(t)).map((s) => (balanced(s.trim()) ? "YES" : "NO")).join("\\n"));
`,
    ),
    lang(
      "c",
      "main.c",
      '#include <stdio.h>\n\nchar s[10005];\n\nint main(void) {\n    int t;\n    scanf("%d", &t);\n    while (t--) {\n        scanf("%10004s", s);\n        // Your code here\n    }\n    return 0;\n}\n',
      `#include <stdio.h>

char s[10005], stack[10005];

static int balanced(const char *p) {
    int top = 0;
    for (; *p; p++) {
        char ch = *p;
        if (ch == '(' || ch == '[' || ch == '{') {
            stack[top++] = ch;
        } else {
            char open = ch == ')' ? '(' : ch == ']' ? '[' : '{';
            if (top == 0 || stack[--top] != open) return 0;
        }
    }
    return top == 0;
}

int main(void) {
    int t;
    scanf("%d", &t);
    while (t--) {
        scanf("%10004s", s);
        puts(balanced(s) ? "YES" : "NO");
    }
    return 0;
}
`,
    ),
    lang(
      "java",
      "Main.java",
      "import java.io.*;\n\npublic class Main {\n    public static void main(String[] args) throws IOException {\n        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));\n        int t = Integer.parseInt(in.readLine().trim());\n        for (int i = 0; i < t; i++) {\n            String s = in.readLine().trim();\n            // Your code here\n        }\n    }\n}\n",
      `import java.io.*;
import java.util.ArrayDeque;

public class Main {
    static boolean balanced(String s) {
        ArrayDeque<Character> stack = new ArrayDeque<>();
        for (char ch : s.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') {
                stack.push(ch);
            } else {
                char open = ch == ')' ? '(' : ch == ']' ? '[' : '{';
                if (stack.isEmpty() || stack.pop() != open) return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int t = Integer.parseInt(in.readLine().trim());
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < t; i++) out.append(balanced(in.readLine().trim()) ? "YES" : "NO").append('\\n');
        System.out.print(out);
    }
}
`,
    ),
  ],
  tests: [
    {
      input: "3\n([]{})\n([)]\n((",
      sample: true,
      explanation: "The second closes `(` while `[` is still open; the third never closes.",
    },
    { input: "2\n}\n{[()()]}", sample: true },
    { input: "1\n)(" },
    { input: "4\n()\n[]\n{}\n([{}])" },
    { input: "3\n(((((((((())))))))))\n((((((((((\n]" },
    {
      input: `2\n${"([{".repeat(1000)}${"}])".repeat(1000)}\n${"(".repeat(5000)}${")".repeat(4999)}]`,
    },
  ],
};

const bigSpenders: Sample = {
  slug: "big-spenders",
  kind: "drill",
  title: "Big Spenders",
  difficulty: "easy",
  tags: ["SQL", "Aggregation"],
  statement: `A shop keeps every order in one table:

\`\`\`sql
CREATE TABLE orders (
  id       INTEGER PRIMARY KEY,
  customer TEXT    NOT NULL,
  amount   INTEGER NOT NULL
);
\`\`\`

Write a query that lists every customer who has spent **more than 100** in total, with their total.

- Return two columns: the customer and their total.
- Sort by total, highest first. When totals tie, sort by customer name.
- Customers who spent 100 or less don't appear.`,
  hints: [
    "`GROUP BY customer` gives one row per customer, and `SUM(amount)` adds up their orders.",
    "`WHERE` filters orders before grouping. To filter on the total, use `HAVING`.",
  ],
  compare: "rows_ordered",
  setupSql:
    "CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT NOT NULL, amount INTEGER NOT NULL);",
  languages: [
    lang(
      "sql",
      "query.sql",
      "-- Write your query here\nSELECT * FROM orders;\n",
      "SELECT customer, SUM(amount) AS total\nFROM orders\nGROUP BY customer\nHAVING SUM(amount) > 100\nORDER BY total DESC, customer;\n",
    ),
  ],
  tests: [
    {
      input:
        "INSERT INTO orders (customer, amount) VALUES ('ada', 60), ('bob', 30), ('ada', 70), ('cy', 120), ('bob', 40);",
      sample: true,
      explanation: "ada spent 130 and cy 120. bob spent only 70, so he isn't listed.",
    },
    {
      input:
        "INSERT INTO orders (customer, amount) VALUES ('zoe', 101), ('max', 101), ('lee', 100);",
      sample: true,
      explanation: "zoe and max tie, so they're sorted by name. lee's 100 isn't more than 100.",
    },
    { input: "INSERT INTO orders (customer, amount) VALUES ('ann', 10), ('ann', 20);" },
    {
      input:
        "INSERT INTO orders (customer, amount) VALUES ('a', 50), ('b', 500), ('a', 51), ('c', 99), ('c', 2), ('d', 300), ('b', 1);",
    },
  ],
};

export const SAMPLE_PROBLEMS: Sample[] = [
  hollowDiamond,
  spiralMatrix,
  secondLargest,
  balancedBrackets,
  bigSpenders,
];
