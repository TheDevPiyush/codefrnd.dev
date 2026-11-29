Three pegs, `A`, `B` and `C`. Peg `A` holds `n` disks, the largest at the bottom. Move all of them to
peg `C`:

- move one disk at a time,
- never put a bigger disk on a smaller one.

Print the moves of the shortest solution.

## Input

A single integer `n`.

## Output

One line per move, in the form `Move disk K from X to Y`. Disks are numbered 1 (smallest) to `n`.
For `n = 2`:

```text
Move disk 1 from A to B
Move disk 2 from A to C
Move disk 1 from B to C
```

## Constraints

- `1 ≤ n ≤ 10`
