---
slug: working-with-vectors
title: Working with vectors
section: Vectors and strings
minutes: 15
exercise: cpp1-second-highest
---

Once values are in a vector, most questions about them take a short loop: what's the total, what's
the biggest, how many match. And `<algorithm>` gives you sorting and searching for free.

## The range-based for loop

When you just want each value and don't need its index, there's a shorter loop: "for each `x` in
`marks`".

```cpp
#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> marks = {78, 91, 64, 85, 70};
    int total = 0, above_80 = 0;
    for (int m : marks) {
        total += m;
        if (m > 80) {
            above_80++;
        }
    }
    cout << "Total: " << total << endl;
    cout << "Above 80: " << above_80 << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total: 388
> Above 80: 2
> ```

`for (int m : marks)` gives `m` each value in turn: 78, then 91, and so on. Use it whenever the
index doesn't matter; use the counting `for` when it does, like "which over" or "going backwards".

## Sorting and reversing

`sort` puts a vector in order from smallest to largest. `reverse` flips it. Both come from
`#include <algorithm>`, and both take the start and end of the vector: `v.begin()` and `v.end()`.

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> scores = {45, 82, 67, 91, 58};
    sort(scores.begin(), scores.end());
    for (int s : scores) {
        cout << s << " ";
    }
    cout << endl;
    reverse(scores.begin(), scores.end());
    for (int s : scores) {
        cout << s << " ";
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
> 45 58 67 82 91
> 91 82 67 58 45
> ```

Sort, then reverse, and you have biggest to smallest. Sorting changes the vector itself; the old
order is gone.

## Finding the largest

`max_element` finds the largest value; `*` in front reads it. It's a shortcut for the "largest so
far" loop from lesson 13.

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> temps = {31, 28, 35, 33, 29};
    cout << "Hottest: " << *max_element(temps.begin(), temps.end()) << endl;
    cout << "Coolest: " << *min_element(temps.begin(), temps.end()) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Hottest: 35
> Coolest: 28
> ```

## Is a value there?

`count(v.begin(), v.end(), x)` tells you how many times `x` appears. More than 0 means it's there.

```cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> rolls = {12, 7, 33, 21, 7};
    int wanted;
    cin >> wanted;
    int times = count(rolls.begin(), rolls.end(), wanted);
    if (times > 0) {
        cout << wanted << " appears " << times << " time(s)" << endl;
    } else {
        cout << wanted << " isn't in the list" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `7` and press Enter.
>
> You should see:
>
> ```text
> 7
> 7 appears 2 time(s)
> ```

## Your turn

Now solve the exercise: find the second highest score, where repeated scores only count once.
