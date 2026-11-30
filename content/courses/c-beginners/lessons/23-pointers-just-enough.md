---
slug: pointers-just-enough
title: "Pointers: just enough"
section: Functions
minutes: 20
exercise: c1-sort-three
---

Pointers have a scary name, but the idea is small: a pointer is a variable that holds **where**
another variable lives. You only need a little of it now, to let a function change your variables,
and to finally understand the `&` in `scanf`.

## A function gets copies

When you pass a variable to a function, the function gets a **copy** of its value. Changing the copy
doesn't change your variable.

```c
#include <stdio.h>

void add_bonus(int marks) {
    marks = marks + 5;
    printf("Inside: %d\n", marks);
}

int main(void) {
    int marks = 70;
    add_bonus(marks);
    printf("Outside: %d\n", marks);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Inside: 75
> Outside: 70
> ```

The bonus only went to the copy. `main`'s `marks` is still 70.

## Addresses and pointers

Every variable lives somewhere in the computer's memory, at an **address**, like a house number.
`&marks` means "the address of `marks`". A **pointer** is a variable that stores an address. Its
type has a `*`: `int *p` is "a pointer to an `int`".

```c
#include <stdio.h>

int main(void) {
    int marks = 70;
    int *p = &marks;
    printf("marks is %d\n", marks);
    printf("p points to %d\n", *p);
    *p = 85;
    printf("marks is now %d\n", marks);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> marks is 70
> p points to 70
> marks is now 85
> ```

`*p` means "the box that `p` points to". Reading `*p` reads `marks`, and `*p = 85` writes into
`marks`. The `*` does two jobs: in `int *p` it says "this is a pointer", and in `*p` it says "go to
where it points".

## Changing a variable from a function

Give the function the **address** instead of the value, and it can reach your variable.

```c
#include <stdio.h>

void add_bonus(int *marks) {
    *marks = *marks + 5;
}

int main(void) {
    int marks = 70;
    add_bonus(&marks);
    printf("After bonus: %d\n", marks);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> After bonus: 75
> ```

Now you can see why `scanf` needs `&`: it has to change your variable, so it needs to know where it
lives. And why an array like `name` didn't need it: an array's name already stands for the address
of its first box.

## swap

The classic use: a function that swaps two variables. It needs both addresses.

```c
#include <stdio.h>

void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}

int main(void) {
    int x = 3, y = 8;
    swap(&x, &y);
    printf("x = %d, y = %d\n", x, y);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> x = 8, y = 3
> ```

It's the same three-step swap from lesson 18, done through the pointers.

A pointer that doesn't point anywhere real is the most common cause of `Segmentation fault`. For
now, only make a pointer with `&` from a real variable, as above. The intermediate course goes
further.

## Your turn

Now solve the exercise: put three numbers in order, using a `swap` function.
