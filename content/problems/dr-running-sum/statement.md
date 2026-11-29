Replace each element with the sum of itself and everything before it. For `1 2 3 4`, the running
total is `1 3 6 10`.

## Input

The first line is `n`. The second line has `n` integers, separated by spaces.

## Output

The running totals on one line, separated by spaces.

## Constraints

- `1 ≤ n ≤ 10^4`
- `-10^9 ≤ a[i] ≤ 10^9` (totals can exceed an `int` in Java: use `long`)
