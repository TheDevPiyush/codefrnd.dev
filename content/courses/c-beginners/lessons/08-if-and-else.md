---
slug: if-and-else
title: if and else
section: Making decisions
minutes: 15
exercise: c1-fever-check
---

So far your programs ran every line, every time. Real programs make choices: pass or fail, in stock
or sold out. `if` lets your program do something only when a condition is true.

## Comparing values

A **comparison** asks a yes or no question about two values:

| Write    | Means                    |
| -------- | ------------------------ |
| `a == b` | is a equal to b?         |
| `a != b` | is a not equal to b?     |
| `a < b`  | is a less than b?        |
| `a > b`  | is a more than b?        |
| `a <= b` | is a less than or equal? |
| `a >= b` | is a more than or equal? |

## if

```c
#include <stdio.h>

int main(void) {
    int marks = 72;
    if (marks >= 40) {
        printf("You passed\n");
    }
    printf("Result printed\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> You passed
> Result printed
> ```

Change `marks` to `30` and run it again. `You passed` disappears, and `Result printed` stays.

The condition goes in round brackets `( )`. The lines that depend on it go in curly braces `{ }`.
They run only when the condition is true. Everything after the closing `}` runs either way.

## else

`else` gives the program something to do when the condition is false. Exactly one of the two blocks
runs.

```c
#include <stdio.h>

int main(void) {
    int battery;
    scanf("%d", &battery);
    if (battery < 20) {
        printf("Battery low, plug in the charger\n");
    } else {
        printf("Battery is fine\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `12` and press Enter.
>
> You should see:
>
> ```text
> 12
> Battery low, plug in the charger
> ```

Run it again with `65`.

## The = and == trap

This is the most famous beginner mistake in C. `=` **puts** a value in a box. `==` **asks** if two
values are equal. Write `=` by mistake, and the program still compiles:

```c
#include <stdio.h>

int main(void) {
    int seats_left = 5;
    if (seats_left == 0) {
        printf("Sold out\n");
    } else {
        printf("Tickets available\n");
    }
    printf("Seats left: %d\n", seats_left);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then change `==` to `=` and run it again.
>
> You should see (with `==`):
>
> ```text
> Tickets available
> Seats left: 5
> ```

With `=`, the `if` doesn't ask anything. It **puts** 0 into `seats_left`, and the last line now
says `Seats left: 0`: five tickets quietly disappeared. gcc notices and warns: `suggest parentheses
around assignment used as truth value`. When you see that warning, look for a single `=` inside an
`if`.

## Your turn

Now solve the exercise: read a body temperature and say whether it's a fever.
