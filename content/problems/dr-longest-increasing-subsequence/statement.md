A **subsequence** keeps some elements of the array in their original order, skipping the rest. Find
the length of the longest subsequence whose values strictly increase.

For `10 9 2 5 3 7 101 18`, one longest is `2 3 7 101`, length 4.

## Input

The first line is `n`. The second line has `n` integers, separated by spaces.

## Output

The length of the longest strictly increasing subsequence.

## Constraints

- `1 ≤ n ≤ 8000`
- The simple O(n²) method is fine here. The O(n log n) method is the real prize.
