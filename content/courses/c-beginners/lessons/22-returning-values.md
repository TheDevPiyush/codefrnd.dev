---
slug: returning-values
title: Returning values
section: Functions
minutes: 15
exercise: c1-simple-interest
---

The functions so far did something, like printing. Many functions instead work something out and
**give back** the answer, like `sqrt(144)` gives back 12. That's called **returning** a value.

## return

```c
#include <stdio.h>

int square(int n) {
    return n * n;
}

int main(void) {
    int a = square(7);
    printf("7 squared is %d\n", a);
    printf("12 squared is %d\n", square(12));
    printf("Sum: %d\n", square(3) + square(4));
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 7 squared is 49
> 12 squared is 144
> Sum: 25
> ```

The type before the name, `int`, is the **return type**: the kind of value the function gives back.
`return n * n;` works out the answer and hands it back to where the function was called. You can
store the result, print it, or use it in more maths.

`return` also ends the function straight away. Any lines after it in the same block don't run.

## Returning a double

The return type can be any type. For money, use `double`.

```c
#include <stdio.h>

double with_gst(double price, double rate) {
    return price + price * rate / 100;
}

int main(void) {
    printf("%.2f\n", with_gst(200, 18));
    printf("%.2f\n", with_gst(49.5, 5));
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 236.00
> 51.98
> ```

## Functions that answer yes or no

A function that checks something can return 1 for yes and 0 for no. Then you can use it straight
inside an `if`.

```c
#include <stdio.h>

int is_leap(int year) {
    if (year % 400 == 0) {
        return 1;
    }
    if (year % 100 == 0) {
        return 0;
    }
    return year % 4 == 0;
}

int main(void) {
    int years[4] = {2024, 1900, 2000, 2026};
    for (int i = 0; i < 4; i++) {
        if (is_leap(years[i])) {
            printf("%d: leap year\n", years[i]);
        } else {
            printf("%d: not a leap year\n", years[i]);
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
> 2024: leap year
> 1900: not a leap year
> 2000: leap year
> 2026: not a leap year
> ```

Each `return` ends the function as soon as the answer is known. The last line returns the result
of the comparison itself, which is already 1 or 0.

## Return, don't print

A function that **returns** its answer is more useful than one that **prints** it. The caller can
print it, add it up, compare it or pass it on. A function that prints can only print. So, as a
habit: work things out in functions, and do the printing in `main`.

## Your turn

Now solve the exercise: write a function that works out simple interest, and use it to print the
interest and the total.
