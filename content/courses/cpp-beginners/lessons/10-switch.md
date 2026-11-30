---
slug: switch
title: switch
section: Making decisions
minutes: 15
exercise: cpp1-month-days
---

When you compare one value with a list of exact choices, like a menu option or a month number, a
long `else if` chain gets hard to read. `switch` is made for this.

## switch on a number

```cpp
#include <iostream>
using namespace std;

int main() {
    int option;
    cin >> option;
    switch (option) {
        case 1:
            cout << "Check balance" << endl;
            break;
        case 2:
            cout << "Withdraw cash" << endl;
            break;
        case 3:
            cout << "Change PIN" << endl;
            break;
        default:
            cout << "Invalid option" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2` and press Enter.
>
> You should see:
>
> ```text
> 2
> Withdraw cash
> ```

`switch (option)` looks at `option` and jumps to the `case` with the same value. `default` runs when
no case matches, like the last `else`. Try `7`.

## Don't forget break

`break` ends the `switch`. Leave it out, and C++ carries on into the next case's lines too. This is
called **falling through**.

```cpp
#include <iostream>
using namespace std;

int main() {
    int option = 1;
    switch (option) {
        case 1:
            cout << "Check balance" << endl;
        case 2:
            cout << "Withdraw cash" << endl;
            break;
        default:
            cout << "Invalid option" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Check balance
> Withdraw cash
> ```

Option 1 printed two lines, because case 1 has no `break`. Most of the time that's a bug, so give
every case a `break`.

## Several cases, one answer

Falling through is useful in one situation: when several values share the same answer. Put the cases
one after another with nothing between them.

```cpp
#include <iostream>
using namespace std;

int main() {
    char grade;
    cin >> grade;
    switch (grade) {
        case 'A':
        case 'B':
            cout << "Well done" << endl;
            break;
        case 'C':
            cout << "You passed" << endl;
            break;
        default:
            cout << "See your teacher" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `B` and press Enter.
>
> You should see:
>
> ```text
> B
> Well done
> ```

A `char` goes in single quotes in a `case`. `switch` works with whole numbers and `char`s, but not
with `double`s or `string`s: for those, use `if` and `else if`.

## Your turn

Now solve the exercise: print how many days a month has, counting leap years for February.
