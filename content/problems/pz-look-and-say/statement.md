The look-and-say sequence starts with `1`. Each next term **describes** the one before it, reading
the digits aloud in groups:

- `1` is "one 1", so the next term is `11`,
- `11` is "two 1s", so `21`,
- `21` is "one 2, one 1", so `1211`,
- then `111221`, `312211`, …

Print the `n`-th term.

## Input

A single integer `n`.

## Output

The `n`-th term of the sequence (the first term is `1`).

## Constraints

- `1 ≤ n ≤ 30`
