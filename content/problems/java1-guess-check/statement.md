A friend picked a secret number, and you're checking someone's guesses. For each wrong guess, say
whether the secret is `higher` or `lower` than the guess. When a guess is right, say how many tries
it took, counting the right one.

**Input:** the first line is the secret number. Then come the guesses, one per line. One of them is
always right, and nothing comes after it.

**Output:** `higher` or `lower` for each wrong guess, then `Got it in N tries`.

```text
42
50
30
42
```

gives

```text
lower
higher
Got it in 3 tries
```
