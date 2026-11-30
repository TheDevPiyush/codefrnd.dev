---
slug: working-with-arrays
title: Working with arrays
section: Arrays and text
minutes: 15
exercise: c1-find-roll
---

Once values are in an array, a few small loops answer most questions about them: what's the
biggest, is this value there, how many match. And with one more idea, swapping, you can sort them.

## The largest value and where it is

Keep the largest so far, like in lesson 14, and also remember **where** you found it.

```c
#include <stdio.h>

int main(void) {
    int scores[6] = {45, 82, 67, 91, 58, 91};
    int best = 0;
    for (int i = 1; i < 6; i++) {
        if (scores[i] > scores[best]) {
            best = i;
        }
    }
    printf("Top score: %d, by player %d\n", scores[best], best + 1);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Top score: 91, by player 4
> ```

`best` holds an index, not a score. Two players have 91, and the first one wins, because `>` only
moves on for a bigger score, not an equal one.

## Searching

To check if a value is in an array, look at each box until you find it. Use a variable to remember
whether you found it, and `break` once you have.

```c
#include <stdio.h>

int main(void) {
    int stock[5] = {101, 205, 330, 412, 518};
    int wanted = 330;
    int found_at = -1;
    for (int i = 0; i < 5; i++) {
        if (stock[i] == wanted) {
            found_at = i;
            break;
        }
    }
    if (found_at == -1) {
        printf("Item %d is out of stock\n", wanted);
    } else {
        printf("Item %d is in box %d\n", wanted, found_at);
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Item 330 is in box 2
> ```

`-1` means "not found yet", because it can never be a real index. Change `wanted` to `300` and run
it again.

## Swapping two values

To swap two boxes, you need a third one to hold a value for a moment. Otherwise the first value is
lost.

```c
#include <stdio.h>

int main(void) {
    int a = 5, b = 9;
    int temp = a;
    a = b;
    b = temp;
    printf("a = %d, b = %d\n", a, b);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> a = 9, b = 5
> ```

It's like swapping the drinks in two glasses: pour one into an empty glass first.

## Sorting

Here's a simple way to sort, called **bubble sort**. Compare each pair of neighbours, and swap them
if they're in the wrong order. One pass moves the biggest value to the end. Do `n - 1` passes and
everything is in order.

```c
#include <stdio.h>

int main(void) {
    int a[6] = {29, 10, 14, 37, 13, 5};
    int n = 6;
    for (int pass = 0; pass < n - 1; pass++) {
        for (int i = 0; i < n - 1 - pass; i++) {
            if (a[i] > a[i + 1]) {
                int temp = a[i];
                a[i] = a[i + 1];
                a[i + 1] = temp;
            }
        }
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", a[i]);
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
> 5 10 13 14 29 37
> ```

The inner loop stops at `n - 1 - pass` because the last `pass` values are already in place, and
because `a[i + 1]` must stay inside the array. Change `>` to `<` to sort from biggest to smallest.

## Your turn

Now solve the exercise: find a roll number in a list and say where it is.
