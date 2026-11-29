Answer `q` questions about an array: what's the sum of the elements from position `l` to position
`r` (0-based, both included)?

With up to 10^5 questions, adding up the range every time is too slow. Build **prefix sums** once:
`prefix[i]` is the sum of the first `i` elements. Then each answer is `prefix[r + 1] - prefix[l]`.

## Input

- Line 1: `n`. Line 2: `n` integers.
- Line 3: `q`. Then `q` lines, each with `l` and `r`.

## Output

One line per question: the sum.

## Constraints

- `1 ≤ n, q ≤ 10^5`
- `-10^9 ≤ a[i] ≤ 10^9` (sums can exceed an `int` in Java: use `long`)
