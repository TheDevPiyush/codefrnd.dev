---
slug: switch
title: switch
section: Making decisions
minutes: 15
exercise: c1-calculator
---

When you compare one value with a list of exact choices, like a menu option or a day number, a
long `else if` chain gets hard to read. `switch` is made for this.

## switch on a number

```c
#include <stdio.h>

int main(void) {
    int option;
    scanf("%d", &option);
    switch (option) {
        case 1:
            printf("Check balance\n");
            break;
        case 2:
            printf("Withdraw cash\n");
            break;
        case 3:
            printf("Change PIN\n");
            break;
        default:
            printf("Invalid option\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2` and press Enter.
>
> You should see:
>
> ```text
> 2
> Withdraw cash
> ```

`switch (option)` looks at `option` and jumps to the `case` with the same value. `default` runs
when no case matches, like the last `else`. Try `7`.

## Don't forget break

`break` ends the `switch`. Leave it out, and C carries on into the next case's lines too. This is
called **falling through**.

```c
#include <stdio.h>

int main(void) {
    int option = 1;
    switch (option) {
        case 1:
            printf("Check balance\n");
        case 2:
            printf("Withdraw cash\n");
            break;
        default:
            printf("Invalid option\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Check balance
> Withdraw cash
> ```

Option 1 printed two lines, because case 1 has no `break`. Most of the time that's a bug, so give
every case a `break`.

## Several cases, one answer

Falling through is useful in one situation: when several values share the same answer. Put the
cases one after another with nothing between them.

```c
#include <stdio.h>

int main(void) {
    char grade;
    scanf(" %c", &grade);
    switch (grade) {
        case 'A':
        case 'B':
            printf("Well done\n");
            break;
        case 'C':
            printf("You passed\n");
            break;
        default:
            printf("See your teacher\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `B` and press Enter.
>
> You should see:
>
> ```text
> B
> Well done
> ```

A `char` goes in single quotes in a `case`. `switch` works with `int` and `char`, but not with
`double` or text.

## Your turn

Now solve the exercise: a small calculator that reads `a op b`, like `12 * 4`, and prints the
answer.
