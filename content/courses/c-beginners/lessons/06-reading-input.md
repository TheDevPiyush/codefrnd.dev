---
slug: reading-input
title: Reading input
section: Values and types
minutes: 15
exercise: c1-rectangle
---

Your programs so far printed the same thing every time. Now they'll read what someone types and use
it. In C, you read input with `scanf`, the opposite of `printf`.

## Reading a number

```c
#include <stdio.h>

int main(void) {
    int age;
    scanf("%d", &age);
    printf("Next year you'll be %d\n", age + 1);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. The program waits for you. Click the output
> area, type `19` and press Enter.
>
> You should see:
>
> ```text
> 19
> Next year you'll be 20
> ```

`int age;` makes the box first, with no value yet. `scanf("%d", &age);` reads a whole number and
puts it in `age`. The placeholders are the same as in `printf`: `%d` for an `int`.

## The & in scanf

Notice the `&` before `age`. In `printf` you hand over the **value**. In `scanf` you hand over
**where the box is**, so `scanf` can put the number into it. `&age` means "the place where `age`
lives". Lesson 23 explains this properly; for now, remember the rule:

- `scanf` needs `&` before each variable: `scanf("%d", &age);`
- `printf` doesn't: `printf("%d", age);`

Forget the `&` and gcc warns you, and the program usually crashes when it runs.

## Several values at once

One `scanf` can read several values. They can be typed on one line with spaces between them, or on
separate lines: `scanf` skips spaces and new lines between numbers.

```c
#include <stdio.h>

int main(void) {
    int maths, science;
    scanf("%d %d", &maths, &science);
    printf("Total: %d\n", maths + science);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `78 85` and press Enter.
>
> You should see:
>
> ```text
> 78 85
> Total: 163
> ```

`int maths, science;` makes two `int` boxes in one line.

## Decimals and characters

To read a `double`, use `%lf` (l for "long" float). It's one of C's oddities: `printf` prints a
`double` with `%f`, but `scanf` reads one with `%lf`.

```c
#include <stdio.h>

int main(void) {
    double price;
    int quantity;
    scanf("%lf %d", &price, &quantity);
    printf("Bill: %.2f\n", price * quantity);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `12.5 4` and press Enter.
>
> You should see:
>
> ```text
> 12.5 4
> Bill: 50.00
> ```

For one character, use `" %c"`, with a space before `%c`. The space tells `scanf` to skip any spaces
or new lines first, so it reads the character you actually typed.

## No prompts in exercises

In your own programs, you might print a message like `Enter your age:` before reading. In the
exercises, don't: the tests check your output exactly, and an extra line makes it wrong. Just read
the input and print the answer.

## Your turn

Now solve the exercise: read a rectangle's length and width, and print its area and perimeter.
