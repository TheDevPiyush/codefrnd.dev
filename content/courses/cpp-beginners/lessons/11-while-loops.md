---
slug: while-loops
title: while loops
section: Loops
minutes: 15
exercise: cpp1-count-digits
---

Printing 1 to 5 with five `cout`s is fine. Printing 1 to 1000 isn't. A **loop** runs the same lines
again and again, as long as a condition stays true.

## while

```cpp
#include <iostream>
using namespace std;

int main() {
    int count = 1;
    while (count <= 5) {
        cout << count << endl;
        count++;
    }
    cout << "Done" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 2
> 3
> 4
> 5
> Done
> ```

`while` looks like `if`: a condition in brackets, then a block. The difference is that after the
block runs, C++ goes back up and checks the condition **again**. It keeps going until the condition
is false, then carries on after the `}`.

## Start, check, step

Almost every loop has three parts. Get one wrong and the loop misbehaves.

1. **Start**: `int count = 1;` sets things up before the loop.
2. **Check**: `count <= 5` decides whether to go round again.
3. **Step**: `count++;` changes something, so the check is false one day.

Forget the step and `count` stays 1 forever: an **infinite loop**. If your program seems stuck and
prints the same thing again and again, press **Stop** and look for the missing step.

## Taking a number apart

A `while` loop with `% 10` and `/ 10` takes a number apart one digit at a time. `n % 10` is the last
digit, and `n / 10` removes it. When `n` reaches 0, there are no digits left.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    while (n > 0) {
        cout << "Last digit: " << n % 10 << endl;
        n = n / 10;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4071` and press Enter.
>
> You should see:
>
> ```text
> 4071
> Last digit: 1
> Last digit: 7
> Last digit: 0
> Last digit: 4
> ```

## Reading until the input ends

`cin >> x` is also a question: it's true when it managed to read a value, and false when the input
has run out. Put it in a `while`, and the loop reads every value there is, however many.

```cpp
#include <iostream>
using namespace std;

int main() {
    int amount;
    int total = 0, count = 0;
    while (cin >> amount) {
        total += amount;
        count++;
    }
    cout << count << " payments, total " << total << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `120 45 300 80` and press Enter. Then
> press **Ctrl+D** to tell the program the input has ended.
>
> You should see:
>
> ```text
> 120 45 300 80
> 4 payments, total 545
> ```

In the exercises, the input ends by itself after the last line, so you won't need Ctrl+D there.

## Your turn

Now solve the exercise: count a number's digits and add them up.
