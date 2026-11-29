For each element, find the first element to its **right** that is bigger. If there isn't one, the
answer for that element is `-1`.

For `4 5 2 25`, the answers are `5 25 25 -1`.

## Input

The first line is `n`. The second line has `n` integers, separated by spaces.

## Output

The `n` answers on one line, separated by spaces.

## Constraints

- `1 ≤ n ≤ 10^5`
- Checking every later element for each one is too slow for the largest arrays.
