A map has `n` towns, numbered 1 to `n`, and `m` two-way roads, each with a length. Find the length of
the shortest route from town 1 to every town. Print `-1` for towns that can't be reached.

## Input

The first line has `n` and `m`. Then `m` lines, each with `u`, `v` and `w`: a road of length `w`
between towns `u` and `v`. There can be several roads between the same two towns.

## Output

`n` numbers on one line, separated by spaces: the shortest distance from town 1 to towns 1, 2, …, `n`.

## Constraints

- `1 ≤ n ≤ 2000`, `0 ≤ m ≤ 5000`, `1 ≤ w ≤ 1000`
