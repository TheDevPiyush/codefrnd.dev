---
slug: variables-and-types
title: Variables and types
section: Values and types
minutes: 15
exercise: c1-fuel-left
---

A **variable** is a named box that holds a value. You put a value in, and later use it by its name.
In C, every box also has a **type**: what kind of value it can hold.

## Making a variable

```c
#include <stdio.h>

int main(void) {
    int marks = 78;
    printf("Marks: %d\n", marks);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Marks: 78
> ```

`int marks = 78;` reads as "make a box called `marks` that holds a whole number, and put 78 in it".
`int` is the type, short for **integer** (a whole number). Then `printf` prints the value in the box.

## Three types to start with

| Type     | Holds                        | Example                | Print with |
| -------- | ---------------------------- | ---------------------- | ---------- |
| `int`    | whole numbers                | `int age = 19;`        | `%d`       |
| `double` | numbers with a decimal point | `double price = 12.5;` | `%f`       |
| `char`   | one character, in `' '`      | `char grade = 'A';`    | `%c`       |

```c
#include <stdio.h>

int main(void) {
    int age = 19;
    double height = 1.68;
    char section = 'B';
    printf("Age: %d\n", age);
    printf("Height: %f m\n", height);
    printf("Section: %c\n", section);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Age: 19
> Height: 1.680000 m
> Section: B
> ```

`%f` prints six digits after the point. The next lesson shows how to print just two.

Use the right placeholder for each type. `%d` with a `double` doesn't give an error, it prints
nonsense, and gcc warns you about it.

## Changing a value

A variable can change. Give it a new value with `=`, and the old value is gone.

```c
#include <stdio.h>

int main(void) {
    int battery = 80;
    printf("Morning: %d%%\n", battery);
    battery = battery - 25;
    printf("Afternoon: %d%%\n", battery);
    battery -= 30;
    printf("Night: %d%%\n", battery);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Morning: 80%
> Afternoon: 55%
> Night: 25%
> ```

`battery = battery - 25;` means "take the value in `battery`, subtract 25, and put the answer back
in `battery`". `battery -= 30;` is a short way to write the same idea. There's also `+=`, `*=` and
`/=`, and `count++` adds 1.

The `=` here doesn't mean "is equal to" like in maths. It means "put this value in the box".

## Naming variables

Names can have letters, digits and `_`, but can't start with a digit, and can't have spaces. Pick
names that say what's inside: `total_marks` is better than `t`. Capitals matter: `marks` and
`Marks` are two different variables.

You must make (or **declare**) a variable before you use it. Using `total` before the line that
makes it gives the error `'total' undeclared`.

## Your turn

Now solve the exercise: work out how much fuel is left in a scooter after three trips, using a
variable that changes.
