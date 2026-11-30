A website accepts a password only if it has:

1. at least 8 characters,
2. at least one capital letter,
3. at least one small letter,
4. at least one digit.

**Input:** one password, with no spaces, up to 40 characters.

**Output:** if all four rules pass, print `Strong password`. Otherwise print `Weak password`, then
one line for each rule that fails, in the order above:

```text
Weak password
- needs at least 8 characters
- needs a capital letter
- needs a digit
```

The lines are `- needs at least 8 characters`, `- needs a capital letter`, `- needs a small
letter` and `- needs a digit`.
