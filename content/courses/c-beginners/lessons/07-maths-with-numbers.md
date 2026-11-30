---
slug: maths-with-numbers
title: Maths with numbers
section: Values and types
minutes: 15
exercise: c1-share-sweets
---

In lesson 2, `7 / 2` gave `3`. This lesson explains why, how to get `3.5` when you want it, and the
maths tools C gives you.

## Whole number division

When both sides of `/` are `int`s, C does **whole number division**: it works out the answer and
throws away everything after the point. It doesn't round, it just drops it.

`%` gives the **remainder**: what's left over after dividing.

```c
#include <stdio.h>

int main(void) {
    int sweets = 17, children = 5;
    printf("Each child gets %d\n", sweets / children);
    printf("Left over: %d\n", sweets % children);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Each child gets 3
> Left over: 2
> ```

17 sweets for 5 children: each gets 3 (that's 15), and 2 are left. Whole number division and `%`
often work as a pair like this.

`%` is also how you check if a number is even (`n % 2` is 0) or take its last digit (`n % 10`).

## Getting the decimal answer

If **either** side of `/` is a `double`, C does normal division. To divide two `int`s properly,
turn one of them into a `double` first by writing `(double)` before it. That's called a **cast**.

```c
#include <stdio.h>

int main(void) {
    int total = 245, subjects = 3;
    printf("%d\n", total / subjects);
    printf("%.2f\n", (double) total / subjects);
    printf("%.2f\n", total / 3.0);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 81
> 81.67
> 81.67
> ```

`3.0` is a `double` because it has a point, so `total / 3.0` is normal division too.

A common mistake: `(double) (total / subjects)` divides first (whole number division, `81`) and
turns the answer into `81.00` afterwards. Too late. Cast the number, not the answer.

## math.h

For square roots, powers and more, add `#include <math.h>` at the top.

```c
#include <stdio.h>
#include <math.h>

int main(void) {
    printf("%.2f\n", sqrt(144));
    printf("%.0f\n", pow(2, 10));
    printf("%.1f\n", fabs(-7.5));
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 12.00
> 1024
> 7.5
> ```

`sqrt` is the square root, `pow(2, 10)` is 2 to the power 10, and `fabs` removes the minus sign.
They all give back a `double`, so print them with `%f`.

## Numbers have limits

An `int` can only hold numbers up to about 2 billion (2,147,483,647). Go past that and the value
wraps around to a big negative number, with no error. This is called **overflow**. For bigger whole
numbers there's `long long`, printed with `%lld`. You won't need it in this course, but now you know
why a total sometimes comes out negative.

## Your turn

Now solve the exercise: share sweets equally among children and work out how many are left.
