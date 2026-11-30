---
slug: returning-values
title: Returning values
section: Functions
minutes: 15
exercise: cpp1-gst-price
---

The functions so far did something, like printing. Many functions instead work something out and
**give back** the answer, like `sqrt(144)` gives back 12. That's called **returning** a value.

## return

```cpp
#include <iostream>
using namespace std;

int square(int n) {
    return n * n;
}

int main() {
    int a = square(7);
    cout << "7 squared is " << a << endl;
    cout << "12 squared is " << square(12) << endl;
    cout << "Sum: " << square(3) + square(4) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 7 squared is 49
> 12 squared is 144
> Sum: 25
> ```

The type before the name, `int`, is the **return type**: the kind of value the function gives back.
`return n * n;` works out the answer and hands it back to where the function was called. You can
store it, print it, or use it in more maths.

`return` also ends the function straight away. Any lines after it in the same block don't run.

## Any type can be returned

The return type can be `double`, `string`, anything.

```cpp
#include <iostream>
#include <string>
using namespace std;

double with_gst(double price, double rate) {
    return price + price * rate / 100;
}

string grade(int marks) {
    if (marks >= 75) {
        return "Distinction";
    }
    if (marks >= 40) {
        return "Pass";
    }
    return "Fail";
}

int main() {
    cout << with_gst(200, 18) << endl;
    cout << grade(82) << ", " << grade(55) << ", " << grade(12) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 236
> Distinction, Pass, Fail
> ```

Each `return` in `grade` ends the function as soon as the answer is known, so there's no need for
`else`.

## Functions that answer yes or no

A function that checks something returns a `bool`. Then you can use it straight inside an `if`, and
the code reads like a sentence.

```cpp
#include <iostream>
#include <vector>
using namespace std;

bool is_leap(int year) {
    return year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);
}

int main() {
    vector<int> years = {2024, 1900, 2000, 2026};
    for (int y : years) {
        if (is_leap(y)) {
            cout << y << ": leap year" << endl;
        } else {
            cout << y << ": not a leap year" << endl;
        }
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 2024: leap year
> 1900: not a leap year
> 2000: leap year
> 2026: not a leap year
> ```

## Return, don't print

A function that **returns** its answer is more useful than one that **prints** it. The caller can
print it, add it up, compare it or pass it on. A function that prints can only print. So, as a
habit: work things out in functions, and do the printing in `main`.

## Your turn

Now solve the exercise: a function that works out a price with GST, depending on the item's
category.
