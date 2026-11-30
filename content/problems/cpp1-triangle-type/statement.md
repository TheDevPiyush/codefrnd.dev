Read three side lengths and say what kind of triangle they make.

**Input:** three whole numbers on one line.

**Output:**

- `Not a triangle` if they can't make one: every side must be more than 0, and any two sides must
  add up to **more than** the third.
- Otherwise the kind: `Equilateral` (all sides equal), `Isosceles` (exactly two equal) or `Scalene`
  (all different). If the triangle also has a right angle (the squares of two sides add up to the
  square of the third), add `, right-angled`.

```text
Scalene, right-angled
```
