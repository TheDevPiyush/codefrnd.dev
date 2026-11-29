For two numbers, find their **GCD** (the biggest number that divides both) and their **LCM** (the
smallest number that both divide).

Euclid's trick finds the GCD fast: the GCD of `a` and `b` is the same as the GCD of `b` and `a % b`.
Repeat until `b` is 0, and `a` is the answer. Then LCM = a × b ÷ GCD.

## Input

Two integers `a` and `b`, separated by a space.

## Output

Two lines:

```text
GCD: 6
LCM: 72
```

## Constraints

- `1 ≤ a, b ≤ 10^6`
