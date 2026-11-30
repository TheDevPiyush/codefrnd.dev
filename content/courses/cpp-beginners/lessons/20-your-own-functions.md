---
slug: your-own-functions
title: Your own functions
section: Functions
minutes: 15
exercise: cpp1-banner
---

You've been using functions all along: `sqrt`, `sort`, `getline`, `toupper`. Each one is a named
piece of code you call when you need it. Now you'll write your own, so a job you need in several
places is written once.

## Writing a function

```cpp
#include <iostream>
using namespace std;

void greet() {
    cout << "Welcome to CodeFrnd" << endl;
    cout << "-------------------" << endl;
}

int main() {
    greet();
    cout << "Lesson 20 starts now" << endl;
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
> -------------------
> Lesson 20 starts now
> Welcome to CodeFrnd
> -------------------
> ```

`void greet() { ... }` **defines** a function called `greet`. `void` means it gives nothing back.
The lines inside its braces don't run until someone **calls** it with `greet();`. Here `main` calls
it twice, so it runs twice.

## Parameters

A function becomes far more useful when you can hand it values. Those values are called
**parameters**, written in the brackets with their types.

```cpp
#include <iostream>
#include <string>
using namespace std;

void print_line(char c, int length) {
    cout << string(length, c) << endl;
}

void heading(string title) {
    print_line('=', title.size());
    cout << title << endl;
    print_line('=', title.size());
}

int main() {
    heading("Exam Results");
    heading("Sports Day");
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
> ==========
> Sports Day
> ==========
> ```

When `main` calls `heading("Exam Results")`, `title` becomes `"Exam Results"` for that call. And a
function can call another function: `heading` uses `print_line`.

## Define before you use

C++ reads your file from top to bottom. If `main` calls a function the compiler hasn't seen yet, you
get `'heading' was not declared in this scope`. There are two fixes: put the function above `main`,
as we did, or put a one-line **declaration** above `main` and the full function below it.

```cpp
#include <iostream>
using namespace std;

void box(int width);

int main() {
    box(6);
    box(3);
    return 0;
}

void box(int width) {
    for (int i = 0; i < width; i++) {
        cout << "#";
    }
    cout << endl;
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

The declaration `void box(int width);` is the function's first line with a `;` instead of a body. It
tells the compiler "this function exists, and this is how to call it".

## What main really is

Now `int main()` makes sense: `main` is a function too. It takes nothing and gives back an `int`.
The `return 0;` at the end is that `int`: it tells the system your program finished without
problems. The system calls `main` for you when the program starts.

## Your turn

Now solve the exercise: write a function that prints a word inside a border, and call it twice.
