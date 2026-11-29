`n` friends sit in a circle, numbered 1 to `n`. Starting from friend 1, they count `1, 2, …, k`, and
whoever says `k` leaves the circle. Counting starts again from the next friend. This goes on until
one friend is left. Who is it?

For `n = 5, k = 2`, friends leave in the order 2, 4, 1, 5, and friend 3 is left.

## Input

Two integers `n` and `k`.

## Output

The number of the last friend standing.

## Constraints

- `1 ≤ n, k ≤ 10^6`
- Simulating the circle is far too slow for the largest inputs.
