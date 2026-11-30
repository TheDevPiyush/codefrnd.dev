---
slug: for-loops
title: for loops
section: Loops
minutes: 15
exercise: cpp1-table-of
---

Most loops count: 1 to 10, 0 to n, 100 down to 1. A `for` loop puts the start, the check and the
step on one line, so a counting loop is short and hard to get wrong.

## for

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 5; i++) {
        cout << i << " x 7 = " << i * 7 << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1 x 7 = 7
> 2 x 7 = 14
> 3 x 7 = 21
> 4 x 7 = 28
> 5 x 7 = 35
> ```

The three parts in the brackets, separated by `;`, are the same three parts as last lesson:

1. `int i = 1` is the **start**. It runs once, before anything else.
2. `i <= 5` is the **check**, made before every round.
3. `i++` is the **step**, made after every round.

`i` is a common name for a loop counter. It's made inside the `for`, so it only exists inside the
loop; after the `}` it's gone.

## Counting in other ways

The step doesn't have to be `i++`. Count down with `i--`, or in bigger steps with `i += 5`.

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int i = 5; i >= 1; i--) {
        cout << i << " ";
    }
    cout << endl;
    for (int i = 0; i <= 20; i += 5) {
        cout << i << " ";
    }
    cout << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 5 4 3 2 1
> 0 5 10 15 20
> ```

## Lining up columns

Tables look much better when numbers line up. `setw(n)` from `<iomanip>` prints the **next** value
in a space n characters wide, pushed to the right.

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) {
        cout << setw(3) << i << setw(6) << i * i << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `10` and press Enter.
>
> You should see:
>
> ```text
> 10
>   1     1
>   2     4
>   3     9
>   4    16
>   5    25
>   6    36
>   7    49
>   8    64
>   9    81
>  10   100
> ```

`setw` only affects the one value right after it, so it's written again before each value.

## while or for?

Use `for` when you know how many rounds there are: "for each number from 1 to n". Use `while` when
you don't, and the loop runs until something happens: "while there are digits left", "until the
input ends". Both can do the same work; pick the one that reads more clearly.

## Your turn

Now solve the exercise: print a multiplication table in neat columns.
