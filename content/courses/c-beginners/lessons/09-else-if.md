---
slug: else-if
title: else if
section: Making decisions
minutes: 15
exercise: c1-grade
---

`if` and `else` give two paths. Many real questions have more: a grade can be A, B, C or F; a
ticket can be child, adult or senior. For those, chain checks with `else if`.

## More than two paths

C checks from the top and runs only the **first** block whose condition is true. The rest are
skipped.

```c
#include <stdio.h>

int main(void) {
    int age;
    scanf("%d", &age);
    if (age < 5) {
        printf("Ticket: free\n");
    } else if (age < 18) {
        printf("Ticket: 50 rupees\n");
    } else if (age < 60) {
        printf("Ticket: 100 rupees\n");
    } else {
        printf("Ticket: 60 rupees\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `15` and press Enter.
>
> You should see:
>
> ```text
> 15
> Ticket: 50 rupees
> ```

Run it again with `3`, `30` and `65`. Notice the second check is just `age < 18`, not "age is 5 or
more and less than 18": if the age were under 5, the first block would already have run.

## The order matters

When the conditions overlap, the first true one wins. Put the strictest check first.

```c
#include <stdio.h>

int main(void) {
    int marks = 95;
    if (marks >= 40) {
        printf("Pass\n");
    } else if (marks >= 90) {
        printf("Distinction\n");
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Pass
> ```

95 should be a distinction, but `95 >= 40` is true first, so the second check is never reached.
Swap the two checks and run it again.

## Conditions are numbers

C has no special true or false values. A comparison gives back a number: `1` for true, `0` for
false. And `if` treats **0 as false** and **any other number as true**.

```c
#include <stdio.h>

int main(void) {
    printf("%d\n", 7 > 3);
    printf("%d\n", 7 < 3);
    int unread = 4;
    if (unread) {
        printf("You have %d new messages\n", unread);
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
> 0
> You have 4 new messages
> ```

`if (unread)` means "if `unread` isn't 0". You'll see this short form in other people's C code.
It's also why the `=` trap from the last lesson compiles: `if (x = 0)` puts 0 in `x`, and 0 counts
as false.

## Your turn

Now solve the exercise: turn marks out of 100 into a grade from A to F.
