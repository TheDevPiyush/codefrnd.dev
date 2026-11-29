Find the largest sum of a **contiguous** part of the array (at least one element).

For `-2 1 -3 4 -1 2 1 -5 4`, the best part is `4 -1 2 1`, with sum 6.

## Input

The first line is `n`. The second line has `n` integers, separated by spaces.

## Output

The largest sum.

## Constraints

- `1 ≤ n ≤ 10^5`
- `-10^4 ≤ a[i] ≤ 10^4`
- Trying every start and end is too slow for the largest arrays.
