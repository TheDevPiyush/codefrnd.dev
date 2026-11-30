---
slug: references
title: References
section: Functions
minutes: 15
exercise: cpp1-apply-discount
---

When you pass a variable to a function, the function normally gets a **copy**. Sometimes you want
the function to change your actual variable, or to avoid copying something big. That's what
**references** are for.

## A function gets copies

```cpp
#include <iostream>
using namespace std;

void add_bonus(int marks) {
    marks = marks + 5;
    cout << "Inside: " << marks << endl;
}

int main() {
    int marks = 70;
    add_bonus(marks);
    cout << "Outside: " << marks << endl;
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

## & makes it a reference

Put `&` after the type of a parameter, and the function gets a **reference**: another name for the
caller's own variable, not a copy. Changing it changes the original.

```cpp
#include <iostream>
using namespace std;

void add_bonus(int &marks) {
    marks = marks + 5;
}

int main() {
    int marks = 70;
    add_bonus(marks);
    cout << "After bonus: " << marks << endl;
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

The call looks exactly the same: `add_bonus(marks)`. Only the `&` in the function's first line
changed.

## swap

The classic use: a function that swaps two variables. Without references, it would only swap its
copies.

```cpp
#include <iostream>
using namespace std;

void swap_values(int &a, int &b) {
    int temp = a;
    a = b;
    b = temp;
}

int main() {
    int x = 3, y = 8;
    swap_values(x, y);
    cout << "x = " << x << ", y = " << y << endl;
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

To swap two values you need a third box for a moment, like swapping drinks in two glasses: pour one
into an empty glass first. (C++ already has a `swap` function that does this; writing it yourself
shows how references work.)

## Changing a vector

A reference works for vectors too. Without `&`, the function would change a copy of the whole
vector and throw it away.

```cpp
#include <iostream>
#include <vector>
using namespace std;

void add_grace(vector<int> &marks, int extra) {
    for (int &m : marks) {
        m = min(m + extra, 100);
    }
}

int main() {
    vector<int> marks = {38, 72, 99, 55};
    add_grace(marks, 3);
    for (int m : marks) {
        cout << m << " ";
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
> 41 75 100 58
> ```

Notice `int &m` in the loop too: it makes `m` each value itself, not a copy, so `m = ...` changes
the vector.

## const & for looking only

Copying a big vector or a long string takes time. When a function only **reads** it, pass it as
`const vector<int> &` or `const string &`: no copy is made, and `const` promises the function won't
change it. The compiler stops you if it tries.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int total(const vector<int> &values) {
    int sum = 0;
    for (int v : values) {
        sum += v;
    }
    return sum;
}

int main() {
    vector<int> week = {120, 80, 0, 150, 90, 60, 200};
    cout << "Spent this week: " << total(week) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Spent this week: 700
> ```

A simple rule: small values like `int` and `double` are passed normally. Vectors and strings are
passed as `const &` when the function only reads them, and as `&` when it changes them.

## Your turn

Now solve the exercise: a function that lowers every price in a vector by a discount.
