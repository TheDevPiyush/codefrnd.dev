An ATM card has a secret PIN and allows **three** tries.

**Input:** the first line is the correct PIN. Then come the tries, one per line: as many as the
person makes. They stop after a correct try or after three wrong ones.

**Output:** for each try, one line:

- a correct try prints `PIN accepted`, and nothing more happens;
- a wrong try prints `Wrong PIN, 2 tries left` (or `1 tries left`);
- the third wrong try prints `Card blocked` instead.

For the first example:

```text
Wrong PIN, 2 tries left
PIN accepted
```

For the second:

```text
Wrong PIN, 2 tries left
Wrong PIN, 1 tries left
Card blocked
```
