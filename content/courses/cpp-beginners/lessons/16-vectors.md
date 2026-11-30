---
slug: vectors
title: Vectors
section: Vectors and strings
minutes: 15
exercise: cpp1-reverse-list
---

A variable holds one value. To keep the marks of a whole class, you'd need 60 variables. A
**vector** is one name for a whole row of values of the same type, numbered from 0, and it can grow
as you add more.

## Making a vector

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> marks = {78, 91, 64, 85, 70};
    cout << "First: " << marks[0] << endl;
    cout << "Third: " << marks[2] << endl;
    cout << "How many: " << marks.size() << endl;
    marks[2] = 68;
    cout << "Third, after rechecking: " << marks[2] << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> First: 78
> Third: 64
> How many: 5
> Third, after rechecking: 68
> ```

`vector<int>` means "a vector of `int`s" (it needs `#include <vector>`). The number in square
brackets is the **index**: which value you mean. Indexes start at **0**, so a vector of 5 has
indexes 0 to 4. `.size()` tells you how many values it has.

## Adding values

`push_back(x)` adds `x` to the end, and the vector grows by one. This is how you fill a vector from
input: start empty, and add each value as you read it.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> prices;
    for (int i = 0; i < n; i++) {
        int p;
        cin >> p;
        prices.push_back(p);
    }
    cout << "Read " << prices.size() << " prices" << endl;
    cout << "Last one: " << prices[prices.size() - 1] << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `4` and press Enter, then type
> `20 35 15 50` and press Enter.
>
> You should see:
>
> ```text
> 4
> 20 35 15 50
> Read 4 prices
> Last one: 50
> ```

The last index is always `size() - 1`.

## Looping over a vector

A `for` loop with the index from 0 to `size() - 1` visits every value. To go backwards, start at the
last index and count down.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> runs = {4, 0, 6, 1, 2, 4};
    int total = 0;
    for (int i = 0; i < runs.size(); i++) {
        total += runs[i];
    }
    cout << "Over total: " << total << endl;
    for (int i = runs.size() - 1; i >= 0; i--) {
        cout << runs[i] << " ";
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
> Over total: 17
> 4 2 1 6 0 4
> ```

## Staying inside the vector

Using an index outside the vector, like `runs[6]` or `runs[-1]`, is a serious bug. With `[]`, C++
doesn't check: you get a strange value, a crash, or a program that seems fine and fails later. If
you use `.at(i)` instead, C++ checks the index and stops with a clear `out_of_range` error.

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> runs = {4, 0, 6};
    cout << runs.at(2) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then change `at(2)` to `at(3)` and run it
> again to see the error.
>
> You should see (with `at(2)`):
>
> ```text
> 6
> ```

So check your loops: a vector of size `n` is used with `i = 0` while `i < n`. Not `i <= n`.

## Your turn

Now solve the exercise: read a list of numbers and print it backwards.
