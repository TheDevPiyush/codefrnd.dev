---
slug: your-own-functions
title: Your own functions
section: Functions
minutes: 15
exercise: c1-draw-line
---

You've been using functions all along: `printf`, `scanf`, `strlen`, `sqrt`. Each one is a named
piece of code you call when you need it. Now you'll write your own, so a job you need in several
places is written once.

## Writing a function

```c
#include <stdio.h>

void greet(void) {
    printf("Welcome to CodeFrnd\n");
    printf("----------------------\n");
}

int main(void) {
    greet();
    printf("Lesson 21 starts now\n");
    greet();
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Welcome to CodeFrnd
> ----------------------
> Lesson 21 starts now
> Welcome to CodeFrnd
> ----------------------
> ```

`void greet(void) { ... }` **defines** a function called `greet`. The first `void` means it gives
nothing back; the `void` in brackets means it takes nothing in. The lines inside its braces don't
run until someone **calls** it with `greet();`. Here `main` calls it twice, so it runs twice.

## Parameters

A function becomes far more useful when you can hand it values. Those values are called
**parameters**, written in the brackets with their types.

```c
#include <stdio.h>

void print_line(char c, int length) {
    for (int i = 0; i < length; i++) {
        printf("%c", c);
    }
    printf("\n");
}

int main(void) {
    print_line('=', 12);
    printf("Exam Results\n");
    print_line('=', 12);
    print_line('-', 5);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ============
> Exam Results
> ============
> -----
> ```

When `main` calls `print_line('=', 12)`, `c` becomes `'='` and `length` becomes `12` for that
call. The next call gets its own values.

## Define before you use

C reads your file from top to bottom. If `main` calls a function the compiler hasn't seen yet, you
get an error like `implicit declaration of function 'print_line'`. There are two fixes: put the
function above `main`, as we did, or put a one-line **prototype** above `main` and the full
function below it.

```c
#include <stdio.h>

void box(int width);

int main(void) {
    box(6);
    box(3);
    return 0;
}

void box(int width) {
    for (int i = 0; i < width; i++) {
        printf("#");
    }
    printf("\n");
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> ######
> ###
> ```

The prototype `void box(int width);` is the function's first line with a `;` instead of a body. It
tells the compiler "this function exists, and this is how to call it".

## What main really is

Now `int main(void)` makes sense: `main` is a function too. It takes nothing (`void`) and gives
back an `int`. The `return 0;` at the end is that `int`: it tells the system your program finished
without problems. The system calls `main` for you when the program starts.

## Your turn

Now solve the exercise: write a function that prints a line of a character, and use it to frame a
title.
