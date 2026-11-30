---
slug: loops-inside-loops
title: Loops inside loops
section: Loops
minutes: 15
exercise: cpp1-diamond
---

A loop can have another loop inside it. The inner loop runs completely, from start to end, for
**every** round of the outer loop. That's how you print anything with rows and columns.

## Rows and columns

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int row = 1; row <= 3; row++) {
        for (int col = 1; col <= 4; col++) {
            cout << "* ";
        }
        cout << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> * * * *
> * * * *
> * * * *
> ```

Read it like this: for each of 3 rows, print 4 stars, then end the line. The `cout << endl` sits in
the outer loop, after the inner loop, so it runs once per row.

## Using the row number

The inner loop doesn't have to run the same number of times on every row. Make it depend on the
row, and you get shapes.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n = 4;
    for (int row = 1; row <= n; row++) {
        for (int col = 1; col <= row; col++) {
            cout << col;
        }
        cout << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 1
> 12
> 123
> 1234
> ```

## Repeating a character

Printing one character many times is so common that `string` has a shortcut: `string(5, '*')` is
`"*****"`. It makes pyramids much shorter. On row `row` of `n`, a centred pyramid needs `n - row`
spaces and `2 * row - 1` stars.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    int n = 4;
    for (int row = 1; row <= n; row++) {
        cout << string(n - row, ' ') << string(2 * row - 1, '*') << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
>    *
>   ***
>  *****
> *******
> ```

When a pattern looks hard, write down each row's numbers first: how many spaces, how many stars.
Then find how they depend on `row`. Here, row 3 has 1 space and 5 stars: `4 - 3` and `2 * 3 - 1`.

## Your turn

Now solve the exercise: print a diamond of stars.
