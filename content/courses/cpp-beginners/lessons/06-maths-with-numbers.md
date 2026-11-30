---
slug: maths-with-numbers
title: Maths with numbers
section: Values and types
minutes: 15
exercise: cpp1-split-bill
---

In lesson 2, `7 / 2` gave `3`. This lesson explains why, how to get `3.5` when you want it, how to
print exactly two decimals, and the maths tools C++ gives you.

## Whole number division

When both sides of `/` are `int`s, C++ does **whole number division**: it works out the answer and
throws away everything after the point. It doesn't round, it just drops it.

`%` gives the **remainder**: what's left over after dividing.

```cpp
#include <iostream>
using namespace std;

int main() {
    int minutes = 135;
    cout << minutes / 60 << " hours and " << minutes % 60 << " minutes" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 2 hours and 15 minutes
> ```

135 minutes is 2 whole hours (120 minutes), with 15 left over. `/` and `%` often work as a pair
like this. `%` is also how you check if a number is even (`n % 2 == 0`) or take its last digit
(`n % 10`).

## Getting the decimal answer

If **either** side of `/` is a `double`, C++ does normal division. To divide two `int`s properly,
turn one into a `double` first with `static_cast<double>(...)`. That's called a **cast**.

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 245, subjects = 3;
    cout << total / subjects << endl;
    cout << static_cast<double>(total) / subjects << endl;
    cout << total / 3.0 << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 81
> 81.6667
> 81.6667
> ```

`3.0` is a `double` because it has a point, so `total / 3.0` is normal division too. Notice that
`cout` printed `81.6667` on its own: by default it shows about 6 digits in total.

## Exactly two decimals

For money and marks you usually want exactly two digits after the point. Add `#include <iomanip>`
and write `fixed << setprecision(2)` once; every `double` printed after that has two decimals.

```cpp
#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double price = 49.5;
    cout << fixed << setprecision(2);
    cout << price * 3 << endl;
    cout << 245 / 3.0 << endl;
    cout << 7.0 << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 148.50
> 81.67
> 7.00
> ```

`fixed` means "always use digits after the point", and `setprecision(2)` says how many.

## cmath

For square roots, powers and more, add `#include <cmath>`.

```cpp
#include <iostream>
#include <cmath>
using namespace std;

int main() {
    cout << sqrt(144) << endl;
    cout << pow(2, 10) << endl;
    cout << abs(-7.5) << endl;
    cout << round(4.6) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 12
> 1024
> 7.5
> 5
> ```

An `int` can only hold numbers up to about 2 billion. Go past that and the value wraps around to a
big negative number, with no error. For bigger whole numbers there's `long long`. You won't need it
in this course, but now you know why a total sometimes comes out negative.

## Your turn

Now solve the exercise: split a restaurant bill between friends, with the tip, to two decimals.
