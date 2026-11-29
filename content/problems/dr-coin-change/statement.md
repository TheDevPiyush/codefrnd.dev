You have coins of some values, and as many of each as you like. What's the fewest coins that add up
to exactly `amount`? If it can't be done, print `-1`.

Taking the biggest coin first doesn't always work: with coins `1 3 4` and amount 6, biggest-first
gives 4 + 1 + 1 (3 coins), but 3 + 3 is only 2.

## Input

The first line has `n` (the number of coin values) and `amount`. The second line has the `n` coin
values.

## Output

The fewest coins, or `-1`.

## Constraints

- `1 ≤ n ≤ 12`, `0 ≤ amount ≤ 10^4`, `1 ≤ coin ≤ 10^4`
