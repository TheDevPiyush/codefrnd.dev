---
slug: and-or-not
title: "&&, || and !"
section: Making decisions
minutes: 15
exercise: cpp1-triangle-type
---

Some decisions depend on more than one thing. You get a discount if you're a student **and** it's a
weekday. The shop is closed if it's Sunday **or** a holiday. C++ joins conditions with `&&`, `||`
and `!`.

## && means "and"

`a && b` is true only when **both** sides are true.

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks, attendance;
    cin >> marks >> attendance;
    if (marks >= 40 && attendance >= 75) {
        cout << "Promoted" << endl;
    } else {
        cout << "Not promoted" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `68 70` and press Enter.
>
> You should see:
>
> ```text
> 68 70
> Not promoted
> ```

Good marks, but attendance is under 75, so the whole condition is false. Try `68 80`.

## Ranges

To check if a number is **between** two values, use `&&` with two comparisons. You can't write
`18 <= age <= 60` like in maths: C++ reads it in a different way and gets it wrong without an error.

```cpp
#include <iostream>
using namespace std;

int main() {
    int age = 25;
    if (age >= 18 && age <= 60) {
        cout << "Can donate blood" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Can donate blood
> ```

## || means "or"

`a || b` is true when **at least one** side is true.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string day = "Sunday";
    bool holiday = false;
    if (day == "Sunday" || holiday) {
        cout << "Shop closed" << endl;
    } else {
        cout << "Shop open" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Shop closed
> ```

## ! means "not"

`!` flips a `bool`: `!holiday` is true when `holiday` is false. It reads naturally as "not a
holiday".

```cpp
#include <iostream>
using namespace std;

int main() {
    bool holiday = false;
    bool raining = true;
    if (!holiday && !raining) {
        cout << "Cricket practice today" << endl;
    } else {
        cout << "No practice" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> No practice
> ```

## C++ stops early

C++ reads `&&` and `||` from left to right and stops as soon as it knows the answer. In `a && b`, if
`a` is false, the whole thing is false, so `b` isn't even checked. This is called
**short-circuiting**, and it's handy: `count > 0 && total / count > 50` never divides by zero,
because the division only happens when `count > 0`.

## Your turn

Now solve the exercise: decide whether three lengths can make a triangle, and if so, what kind.
