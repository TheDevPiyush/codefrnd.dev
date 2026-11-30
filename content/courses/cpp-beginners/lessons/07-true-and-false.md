---
slug: true-and-false
title: true and false
section: Making decisions
minutes: 12
exercise: cpp1-same-team
---

Before a program can make a decision, it needs a way to ask yes or no questions. In C++, the answer
to a yes or no question is a `bool`: `true` or `false`.

## Comparing values

A **comparison** asks a question about two values and gives back a `bool`:

| Write    | Means                    |
| -------- | ------------------------ |
| `a == b` | is a equal to b?         |
| `a != b` | is a not equal to b?     |
| `a < b`  | is a less than b?        |
| `a > b`  | is a more than b?        |
| `a <= b` | is a less than or equal? |
| `a >= b` | is a more than or equal? |

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks = 72;
    bool passed = marks >= 40;
    cout << passed << endl;
    cout << (marks == 100) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 0
> ```

`cout` prints `true` as `1` and `false` as `0`. Notice the brackets around `marks == 100`: without
them, C++ mixes up the `==` with the `<<` and gives a confusing error.

## Printing true and false

To see the words instead of 1 and 0, send `boolalpha` to `cout` once.

```cpp
#include <iostream>
using namespace std;

int main() {
    int battery = 15;
    cout << boolalpha;
    cout << "Low battery: " << (battery < 20) << endl;
    cout << "Full: " << (battery == 100) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Low battery: true
> Full: false
> ```

## Comparing strings

Unlike some languages, C++ compares `string`s with `==` the way you'd hope: same letters, same
order. Capitals count, so `"Pune"` and `"pune"` are different.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string a, b;
    cin >> a >> b;
    cout << boolalpha;
    cout << (a == b) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Pune Pune` and press Enter.
>
> You should see:
>
> ```text
> Pune Pune
> true
> ```

Run it again with `Pune pune`.

## = is not ==

`=` **puts** a value in a box. `==` **asks** if two values are equal. Mixing them up is one of the
most common beginner bugs, and next lesson shows what goes wrong when it happens inside an `if`.

## Your turn

Now solve the exercise: read two players' team names and print whether they're on the same team.
