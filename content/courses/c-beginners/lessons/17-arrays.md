---
slug: arrays
title: Arrays
section: Arrays and text
minutes: 15
exercise: c1-above-average
---

A variable holds one value. To keep the marks of a whole class, you'd need 60 variables. An
**array** is one name for a whole row of boxes of the same type, numbered from 0.

## Making an array

```c
#include <stdio.h>

int main(void) {
    int marks[5] = {78, 91, 64, 85, 70};
    printf("First: %d\n", marks[0]);
    printf("Third: %d\n", marks[2]);
    printf("Last: %d\n", marks[4]);
    marks[2] = 68;
    printf("Third, after rechecking: %d\n", marks[2]);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> First: 78
> Third: 64
> Last: 70
> Third, after rechecking: 68
> ```

`int marks[5]` makes 5 `int` boxes in a row. The number in square brackets when you **use** the
array is the **index**: which box you mean. Indexes start at **0**, so an array of 5 has indexes 0
to 4. `marks[5]` doesn't exist.

## Looping over an array

An array and a `for` loop go together. The loop counter is the index.

```c
#include <stdio.h>

int main(void) {
    int runs[6] = {4, 0, 6, 1, 2, 4};
    int total = 0;
    for (int i = 0; i < 6; i++) {
        printf("Ball %d: %d\n", i + 1, runs[i]);
        total += runs[i];
    }
    printf("Over total: %d\n", total);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Ball 1: 4
> Ball 2: 0
> Ball 3: 6
> Ball 4: 1
> Ball 5: 2
> Ball 6: 4
> Over total: 17
> ```

The loop goes `i = 0` to `i < 6`, which is exactly the 6 indexes. `i + 1` is only for printing,
because people count balls from 1.

## Reading into an array

In C, an array's size is fixed when you make it. When the input says how many values come, make the
array big enough for the most you expect, and use only the first `n` boxes.

```c
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int prices[100];
    for (int i = 0; i < n; i++) {
        scanf("%d", &prices[i]);
    }
    for (int i = n - 1; i >= 0; i--) {
        printf("%d ", prices[i]);
    }
    printf("\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4` and press Enter, then type
> `20 35 15 50` and press Enter.
>
> You should see:
>
> ```text
> 4
> 20 35 15 50
> 50 15 35 20
> ```

`scanf` needs the place to put each value, so it gets `&prices[i]`, just like `&n`. The second
loop goes backwards, from the last index `n - 1` down to 0.

Keeping the values in an array is what lets you go over them **twice**. Without it, each value is
gone once the next one is read.

## C doesn't check the index

Here's an important difference from Python or Java: if you use an index outside the array, like
`prices[100]` or `prices[-1]`, C doesn't stop you. It reads or writes whatever happens to be in
memory next to the array. Sometimes you get a strange number, sometimes the program crashes with
`Segmentation fault`, and sometimes it seems to work and fails later.

So check your loops: an array of size `n` is used with `i = 0` while `i < n`. Not `i <= n`.

## Your turn

Now solve the exercise: find the class average, then count how many students scored above it.
