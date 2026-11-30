---
slug: break-continue-do-while
title: break, continue and do-while
section: Loops
minutes: 15
exercise: c1-pin-tries
---

Sometimes a loop should stop early, or skip a round, or run at least once before it checks
anything. C has a tool for each.

## break: leave the loop now

`break` jumps straight out of the loop, even if the condition is still true. You met it in
`switch`; it works the same way in loops.

```c
#include <stdio.h>

int main(void) {
    for (int n = 2; n <= 100; n++) {
        if (n % 7 == 0 && n % 5 == 0) {
            printf("First number divisible by 5 and 7: %d\n", n);
            break;
        }
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> First number divisible by 5 and 7: 35
> ```

Without `break`, the loop would also print 70. Once you've found what you're looking for, there's
no need to keep going.

## continue: skip to the next round

`continue` skips the rest of this round and goes straight to the next one.

```c
#include <stdio.h>

int main(void) {
    int total = 0;
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0) {
            continue;
        }
        total += i;
    }
    printf("Total without multiples of 3: %d\n", total);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total without multiples of 3: 37
> ```

3, 6 and 9 are skipped: `1 + 2 + 4 + 5 + 7 + 8 + 10` is 37.

## Loops that run until something happens

Some loops don't know in advance when to stop: keep reading numbers until a 0 arrives. One way is
a loop whose condition is always true, `while (1)`, with a `break` inside.

```c
#include <stdio.h>

int main(void) {
    int total = 0;
    while (1) {
        int amount;
        scanf("%d", &amount);
        if (amount == 0) {
            break;
        }
        total += amount;
    }
    printf("Spent: %d\n", total);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `40` and press Enter, `25` and press
> Enter, `60` and press Enter, then `0` and press Enter.
>
> You should see:
>
> ```text
> 40
> 25
> 60
> 0
> Spent: 125
> ```

## do-while: at least once

A `do-while` loop checks its condition at the **end**, so the block always runs at least once.
That's a natural fit for "ask, then check if we need to ask again".

```c
#include <stdio.h>

int main(void) {
    int age;
    do {
        scanf("%d", &age);
    } while (age < 1 || age > 120);
    printf("Age saved: %d\n", age);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `-5` and press Enter, `300` and press
> Enter, then `21` and press Enter.
>
> You should see:
>
> ```text
> -5
> 300
> 21
> Age saved: 21
> ```

The first two answers are thrown away because the condition sends the loop round again. Notice the
`;` after `while (...)` at the end: a `do-while` needs it.

## Your turn

Now solve the exercise: a card allows three PIN tries. Check each one and stop as soon as it's
right, or block the card.
