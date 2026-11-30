---
slug: loops-inside-loops
title: Loops inside loops
section: Loops
minutes: 15
exercise: c1-number-pyramid
---

A loop can have another loop inside it. The inner loop runs completely, from start to end, for
**every** round of the outer loop. That's how you print anything with rows and columns.

## Rows and columns

```c
#include <stdio.h>

int main(void) {
    for (int row = 1; row <= 3; row++) {
        for (int col = 1; col <= 4; col++) {
            printf("* ");
        }
        printf("\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> * * * *
> * * * *
> * * * *
> ```

Read it like this: for each of 3 rows, print 4 stars, then end the line. The `printf("\n")` sits
in the outer loop, after the inner loop, so it runs once per row.

## Using the row number

The inner loop doesn't have to run the same number of times on every row. Make it depend on the
row, and you get shapes.

```c
#include <stdio.h>

int main(void) {
    int n = 4;
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            printf("%d", col);
        }
        printf("\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 12
> 123
> 1234
> ```

Row 1 prints 1 number, row 2 prints 2, and so on, because the inner loop goes up to `row`.

## Spaces before the stars

To push a shape to the right, print some spaces first, also with a loop. On row `row` of `n`, a
centred pyramid needs `n - row` spaces, then its stars.

```c
#include <stdio.h>

int main(void) {
    int n = 4;
    for (int row = 1; row <= n; row++) {
        for (int s = 1; s <= n - row; s++) {
            printf(" ");
        }
        for (int star = 1; star <= 2 * row - 1; star++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
>    *
>   ***
>  *****
> *******
> ```

When a pattern looks hard, write down each row's numbers first: how many spaces, how many stars.
Then find how they depend on `row`. Here, row 3 has 1 space and 5 stars: `4 - 3` and `2 * 3 - 1`.

## Your turn

Now solve the exercise: print a pyramid of numbers n rows tall.
