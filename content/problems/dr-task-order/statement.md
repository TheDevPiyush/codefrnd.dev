There are `n` tasks, numbered 1 to `n`, and rules of the form "task `a` must be done before task
`b`". Print an order that follows every rule. When several tasks could go next, always pick the
**smallest-numbered** one. If the rules go round in a circle, no order works: print `impossible`.

## Input

The first line has `n` and `m`. Then `m` lines, each with `a` and `b`, meaning `a` comes before `b`.

## Output

The tasks in order, on one line, separated by spaces, or `impossible`.

## Constraints

- `1 ≤ n ≤ 2000`, `0 ≤ m ≤ 5000`
