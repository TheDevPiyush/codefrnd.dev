An array is sorted, but it can contain negative numbers. Square every number, and print the squares
in sorted order.

Squaring then sorting works. The neat way is two pointers: the biggest square is always at one of the
two ends.

## Input

The first line is `n`. The second line has `n` integers, separated by spaces.

## Output

The sorted squares on one line, separated by spaces.

## Constraints

- `1 ≤ n ≤ 10^4`
- `-10^4 ≤ a[i] ≤ 10^4`, and the array is sorted
