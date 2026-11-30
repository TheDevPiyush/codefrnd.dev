---
slug: for-loops
title: for loops
section: Loops
minutes: 15
exercise: c1-multiples
---

Most loops count: 1 to 10, 0 to n, 100 down to 1. A `for` loop puts the start, the check and the
step on one line, so a counting loop is short and hard to get wrong.

## for

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++) {
        printf("%d x 7 = %d\n", i, i * 7);
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1 x 7 = 7
> 2 x 7 = 14
> 3 x 7 = 21
> 4 x 7 = 28
> 5 x 7 = 35
> ```

The three parts in the brackets, separated by `;`, are the same three parts as last lesson:

1. `int i = 1` is the **start**. It runs once, before anything else.
2. `i <= 5` is the **check**, made before every round.
3. `i++` is the **step**, made after every round.

`i` is a common name for a loop counter. It's made inside the `for`, so it only exists inside the
loop; after the `}` it's gone.

## Counting in other ways

The step doesn't have to be `i++`. Count down with `i--`, or in bigger steps with `i += 5`.

```c
#include <stdio.h>

int main(void) {
    for (int i = 5; i >= 1; i--) {
        printf("%d ", i);
    }
    printf("\n");
    for (int i = 0; i <= 20; i += 5) {
        printf("%d ", i);
    }
    printf("\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 5 4 3 2 1
> 0 5 10 15 20
> ```

Each `printf("%d ", i)` leaves a space after the number, so they line up on one row. The
`printf("\n")` after each loop ends the row.

## Up to a number someone types

The end of the loop can come from input.

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int total = 0;
    for (int i = 1; i <= n; i++) {
        total += i;
    }
    printf("1 + 2 + ... + %d = %d\n", n, total);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `100` and press Enter.
>
> You should see:
>
> ```text
> 100
> 1 + 2 + ... + 100 = 5050
> ```

## while or for?

Use `for` when you know how many rounds there are: "for each number from 1 to n". Use `while` when
you don't, and the loop runs until something happens: "while there are digits left", "until the
right PIN is typed". Both can do the same work; pick the one that reads more clearly.

## Your turn

Now solve the exercise: print the multiples of a number up to a limit, on one line.
