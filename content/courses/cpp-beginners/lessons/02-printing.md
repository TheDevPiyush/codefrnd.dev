---
slug: printing
title: Printing
section: Getting started
minutes: 15
exercise: cpp1-match-card
---

`cout` can print much more than fixed text. It can print numbers, do maths, and put several things
on one line. This lesson covers what you'll use every day.

## Chaining with <<

Each `<<` adds one more thing to the same line. Nothing is added between them, so put spaces inside
the quotes where you want them.

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Chai " << "and " << "samosa" << endl;
    cout << "Runs: " << 48 << endl;
    cout << "Total: " << 15 + 20 << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Chai and samosa
> Runs: 48
> Total: 35
> ```

Numbers don't need quotes. `15 + 20` is worked out first, and `cout` prints the answer, `35`.

## endl and "\n"

There are two ways to end a line: `endl`, or `"\n"` inside the text. Without either, the next `cout`
carries on in the same line.

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << "Item\tPrice\n";
    cout << "Chai\t15\n";
    cout << "Samosa\t20\n";
    cout << "She said \"thank you\"" << endl;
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

A backslash `\` starts a special character inside quotes: `\n` is a new line, `\t` jumps to the next
column (a **tab**), and `\"` prints a double quote. `"\n"` and `endl` both end the line; you'll see
both in other people's code.

## Maths in C++

C++ does the usual maths: `+`, `-`, `*` for multiply and `/` for divide. Brackets work as in school.

```cpp
#include <iostream>
using namespace std;

int main() {
    cout << 4 * 25 << endl;
    cout << (10 + 5) * 2 << endl;
    cout << 7 / 2 << endl;
    cout << 7.0 / 2 << endl;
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
> 3.5
> ```

Here's a surprise: `7 / 2` gives `3`, not `3.5`. When both numbers are whole numbers, C++ gives a
whole number answer and drops the part after the point. Write one of them with a point, like `7.0`,
and you get `3.5`. Lesson 6 explains this properly.

## Your turn

Now solve the exercise: print a cricket scorecard exactly as shown, letting C++ add up the total.
