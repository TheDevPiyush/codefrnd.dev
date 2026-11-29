An ATM has notes of 500, 200, 100, 50, 20 and 10. It always pays with the **fewest** notes possible,
using as many of the biggest note as it can, then the next, and so on.

Read an amount. If it's 0 or less, or not a multiple of 10, print `Invalid amount`. Otherwise print
each note it uses, from biggest to smallest, as `NOTE x COUNT` (only notes with a count above 0),
then the total number of notes.

**Input:** one whole number.

**Output:**

```text
1880
```

gives

```text
500 x 3
200 x 1
100 x 1
50 x 1
20 x 1
10 x 1
Notes: 8
```
