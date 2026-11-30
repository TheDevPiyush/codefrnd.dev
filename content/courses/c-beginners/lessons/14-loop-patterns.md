---
slug: loop-patterns
title: Loop patterns
section: Loops
minutes: 15
exercise: c1-temperature-stats
---

A handful of loop patterns come up again and again: read n values, add them up, count some of
them, find the smallest or largest. Learn these and you can solve a big share of beginner
problems.

## Reading n values

Often the input starts with how many values follow. Read that number first, then loop that many
times, reading one value each round.

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int total = 0;
    for (int i = 0; i < n; i++) {
        int runs;
        scanf("%d", &runs);
        total += runs;
    }
    printf("Total runs: %d\n", total);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4` and press Enter, then type
> `12 45 7 30` and press Enter.
>
> You should see:
>
> ```text
> 4
> 12 45 7 30
> Total runs: 94
> ```

`total` starts at 0, **before** the loop, and grows by one value each round. This is a **running
total**. Start it inside the loop by mistake and it resets every round.

## Counting

To count the values that match something, start a counter at 0 and add 1 when the condition is
true.

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int passed = 0;
    for (int i = 0; i < n; i++) {
        int marks;
        scanf("%d", &marks);
        if (marks >= 40) {
            passed++;
        }
    }
    printf("%d of %d passed\n", passed, n);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `5` and press Enter, then type
> `55 32 78 40 19` and press Enter.
>
> You should see:
>
> ```text
> 5
> 55 32 78 40 19
> 3 of 5 passed
> ```

## Largest and smallest so far

To find the largest value, keep the **largest so far** in a variable. Each new value that beats it
takes its place. Start with the first value, not with 0: if all the values were negative, 0 would
wrongly win.

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int first;
    scanf("%d", &first);
    int highest = first, lowest = first;
    for (int i = 1; i < n; i++) {
        int price;
        scanf("%d", &price);
        if (price > highest) {
            highest = price;
        }
        if (price < lowest) {
            lowest = price;
        }
    }
    printf("Highest: %d\n", highest);
    printf("Lowest: %d\n", lowest);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `5` and press Enter, then type
> `120 95 140 88 101` and press Enter.
>
> You should see:
>
> ```text
> 5
> 120 95 140 88 101
> Highest: 140
> Lowest: 88
> ```

The loop starts at `i = 1` because the first value was already read before it.

## Your turn

Now solve the exercise: from n temperature readings, print the average, the highest and the
lowest.
