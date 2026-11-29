A sorted array is given, followed by `q` numbers to look up. For each one, print its position
(0-based) in the array, or `-1` if it isn't there.

With up to 10^5 lookups in an array of 10^5 values, checking every element each time is too slow.
Use binary search: look at the middle, and throw away the half that can't contain the value.

## Input

- Line 1: `n`. Line 2: `n` different integers in increasing order.
- Line 3: `q`. Line 4: `q` integers to look up.

## Output

One line per lookup: the position, or `-1`.

## Constraints

- `1 ≤ n, q ≤ 10^5`
