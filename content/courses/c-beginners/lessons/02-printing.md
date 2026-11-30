---
slug: printing
title: Printing
section: Getting started
minutes: 15
exercise: c1-receipt
---

`printf` does much more than print fixed text. It can print numbers, do maths, and line things up.
This lesson covers what you'll use every day.

## The new line is up to you

`printf` prints **exactly** what you give it. It doesn't add a new line by itself. Leave out the
`\n` and the next `printf` carries on in the same line.

```c
#include <stdio.h>

int main(void) {
    printf("Chai ");
    printf("and ");
    printf("samosa\n");
    printf("Total paid\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Chai and samosa
> Total paid
> ```

The first three `printf`s make one line, because only the third one ends with `\n`.

## Special characters

A backslash `\` starts a special character inside the quotes:

- `\n` goes to a new line.
- `\t` jumps forward to the next column (a **tab**), handy for lining things up.
- `\"` prints a double quote, since a plain `"` would end the text.

```c
#include <stdio.h>

int main(void) {
    printf("Item\tPrice\n");
    printf("Chai\t15\n");
    printf("Samosa\t20\n");
    printf("She said \"thank you\"\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Item	Price
> Chai	15
> Samosa	20
> She said "thank you"
> ```

## Printing numbers with %d

To print a whole number, put `%d` in the text where the number should go, and the number after a
comma. `%d` is a **placeholder**: `printf` swaps it for the value.

```c
#include <stdio.h>

int main(void) {
    printf("Runs scored: %d\n", 48);
    printf("Total: %d\n", 15 + 20);
    printf("%d chai and %d samosa\n", 2, 3);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Runs scored: 48
> Total: 35
> 2 chai and 3 samosa
> ```

`15 + 20` is worked out first, and `printf` prints the answer, `35`. With two `%d`s, the values go
in order: the first `%d` gets `2`, the second gets `3`.

## Maths in C

C does the usual maths: `+`, `-`, `*` for multiply and `/` for divide. Brackets work as in school.

```c
#include <stdio.h>

int main(void) {
    printf("%d\n", 4 * 25);
    printf("%d\n", (10 + 5) * 2);
    printf("%d\n", 7 / 2);
    printf("Discount: 10%%\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 100
> 30
> 3
> Discount: 10%
> ```

Two surprises here. `7 / 2` gives `3`, not `3.5`: whole numbers divided give a whole number, and
the part after the point is dropped. Lesson 7 explains why and how to get `3.5`. And to print a
real `%` sign you write `%%`, because a single `%` starts a placeholder.

## Your turn

Now solve the exercise: print a shop receipt exactly as shown, using `\n`, `\t` and `%d`.
