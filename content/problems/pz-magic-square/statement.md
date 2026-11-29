In a **magic square**, every row, column and both diagonals add up to the same number. For an odd
`n`, the Siamese method builds one from the numbers 1 to `n²`:

1. Put `1` in the middle of the top row.
2. For each next number, move one up and one to the right, wrapping around the edges (above the top
   row is the bottom row; right of the last column is the first column).
3. If that cell is already filled, put the number directly **below** the previous number instead.

Build the square this way.

## Input

A single odd integer `n`.

## Output

`n` lines, each with `n` numbers separated by spaces. For `n = 3`:

```text
8 1 6
3 5 7
4 9 2
```

## Constraints

- `n` is odd, `1 ≤ n ≤ 15`
