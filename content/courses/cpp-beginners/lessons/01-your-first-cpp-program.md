---
slug: your-first-cpp-program
title: Your first C++ program
section: Getting started
minutes: 12
code: |
  #include <iostream>
  using namespace std;

  int main() {
      cout << "Hello" << endl;
      return 0;
  }
---

A program is a list of instructions for the computer. You write them, the computer follows them
from top to bottom, exactly as written. Let's write one in C++.

## Hello

The editor next to this lesson already has a small program in it:

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello" << endl;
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

That's your first C++ program. It printed one word.

## What each line means

C++ programs look busy at first. Here's what each part does, in plain words:

- `#include <iostream>` adds the tools for input and output (`iostream` is "input output stream").
  `cout` comes from here.
- `using namespace std;` lets you write `cout` instead of the full name `std::cout`. Everything
  from the standard library lives under the name `std`; this line saves you typing it each time.
- `int main()` is where your program **starts**. Every C++ program has exactly one `main`.
- The curly braces `{` and `}` mark where `main` begins and ends. Your instructions go between them.
- `cout << "Hello" << endl;` sends the text to the screen. `endl` ends the line.
- `return 0;` ends the program and tells the computer everything went fine.
- Every instruction ends with a semicolon `;`, like a full stop at the end of a sentence.

You don't need to remember all of this today. For now: your code goes inside `main`, before
`return 0;`.

## Compile, then run

When you press **Run**, two things happen. First, a program called a **compiler** (ours is `g++`)
reads your whole file and turns it into something the computer can run. Only then does your program
**run**.

If the compiler finds a mistake, nothing runs at all. That sounds strict, but it means many
mistakes are caught before your program even starts. Lesson 3 shows how to read those messages.

## Printing more lines

Each line runs in order, top to bottom. Think of `<<` as an arrow pushing things into `cout`.

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Hello" << endl;
    cout << "My name is Arjun" << endl;
    cout << "I'm learning C++" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Hello
> My name is Arjun
> I'm learning C++
> ```

Now change the name to yours and run it again.

## What you can do now

You can write a C++ program that prints text, line by line. Next, you'll print numbers and do maths
with `cout`.
