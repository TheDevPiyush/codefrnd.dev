---
slug: printf-in-detail
title: printf in detail
section: Values and types
minutes: 15
exercise: c1-price-list
---

Real programs print bills, tables and marksheets, and those need to look neat. `printf` can round
numbers and line up columns for you.

## Two places after the point

Put `.2` between `%` and `f`, and `printf` prints exactly two digits after the point, rounding if
needed.

```c
#include <stdio.h>

int main(void) {
    double price = 49.5;
    double total = price * 3;
    printf("%f\n", total);
    printf("%.2f\n", total);
    printf("%.1f\n", 7.26);
    printf("%.0f\n", 7.6);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 148.500000
> 148.50
> 7.3
> 8
> ```

Money is almost always printed with `%.2f`.

## Lining up columns

A number between `%` and the letter is a **width**: the value takes at least that many spaces.
Numbers are pushed to the right. Add a `-` to push them to the left instead.

```c
#include <stdio.h>

int main(void) {
    printf("[%5d]\n", 42);
    printf("[%-5d]\n", 42);
    printf("[%8.2f]\n", 3.5);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> [   42]
> [42   ]
> [    3.50]
> ```

Text works the same way with `%s` (s for **string**, a piece of text). `%-10s` prints the text and
fills up to 10 spaces after it, so the next column always starts at the same place.

```c
#include <stdio.h>

int main(void) {
    printf("%-10s%6s\n", "Subject", "Marks");
    printf("%-10s%6d\n", "Maths", 91);
    printf("%-10s%6d\n", "Physics", 78);
    printf("%-10s%6d\n", "English", 85);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Subject    Marks
> Maths         91
> Physics       78
> English       85
> ```

## A char is a small number

Inside the computer, every character is stored as a number. `'A'` is 65, `'B'` is 66, `'a'` is 97.
Print a `char` with `%c` and you see the letter. Print it with `%d` and you see the number.

```c
#include <stdio.h>

int main(void) {
    char grade = 'A';
    printf("%c is stored as %d\n", grade, grade);
    char next = grade + 1;
    printf("After %c comes %c\n", grade, next);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> A is stored as 65
> After A comes B
> ```

Because a `char` is a number, you can add to it. You'll use this later to change small letters to
capitals.

## Your turn

Now solve the exercise: print a neat price list with the item names on the left and prices with two
decimals on the right.
