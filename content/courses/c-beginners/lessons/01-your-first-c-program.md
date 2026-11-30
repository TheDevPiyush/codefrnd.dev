---
slug: your-first-c-program
title: Your first C program
section: Getting started
minutes: 12
code: |
  #include <stdio.h>

  int main(void) {
      printf("Hello\n");
      return 0;
  }
---

A program is a list of instructions for the computer. You write them, the computer follows them
from top to bottom, exactly as written. Let's write one in C.

## Hello

The editor next to this lesson already has a small program in it:

```c
#include <stdio.h>

int main(void) {
    printf("Hello\n");
    return 0;
}
```

> **Try it:** Press **Run**.
>
> You should see:
>
> ```text
> Hello
> ```

That's your first C program. It printed one word.

## What each line means

C programs look busy at first. Here's what each part does, in plain words:

- `#include <stdio.h>` adds the tools for input and output (`stdio` is short for "standard input
  output"). `printf` comes from here.
- `int main(void)` is where your program **starts**. Every C program has exactly one `main`.
- The curly braces `{` and `}` mark where `main` begins and ends. Your instructions go between them.
- `printf("Hello\n");` prints the text inside the quotes. `\n` means "go to a new line".
- `return 0;` ends the program and tells the computer everything went fine.
- Every instruction ends with a semicolon `;`, like a full stop at the end of a sentence.

You don't need to remember all of this today. For now: your code goes inside `main`, before
`return 0;`.

## Compile, then run

When you press **Run**, two things happen. First, a program called a **compiler** (ours is `gcc`)
reads your whole file and turns it into something the computer can run. Only then does your
program **run**.

If the compiler finds a mistake, nothing runs at all. That sounds strict, but it means many
mistakes are caught before your program even starts. Lesson 3 shows how to read those messages.

## Printing more lines

Each `printf` runs in order, top to bottom.

```c
#include <stdio.h>

int main(void) {
    printf("Hello\n");
    printf("My name is Asha\n");
    printf("I'm learning C\n");
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Hello
> My name is Asha
> I'm learning C
> ```

Now change the name to yours and run it again.

## What you can do now

You can write a C program that prints text, line by line. Next, you'll print numbers and do maths
with `printf`.
