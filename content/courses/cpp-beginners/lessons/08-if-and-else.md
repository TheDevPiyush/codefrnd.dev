---
slug: if-and-else
title: if and else
section: Making decisions
minutes: 15
exercise: cpp1-data-pack
---

A `bool` tells you something is true. `if` lets your program **do** something different because of
it.

## if

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks = 72;
    if (marks >= 40) {
        cout << "You passed" << endl;
    }
    cout << "Result printed" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> You passed
> Result printed
> ```

Change `marks` to `30` and run it again. `You passed` disappears, and `Result printed` stays.

The question goes in round brackets `( )`. The lines that depend on it go in curly braces `{ }`.
They run only when the question is `true`. Everything after the closing `}` runs either way.

## else

`else` gives the program something to do when the answer is `false`. Exactly one of the two blocks
runs.

```cpp
#include <iostream>
using namespace std;

int main() {
    int battery;
    cin >> battery;
    if (battery < 20) {
        cout << "Battery low, plug in the charger" << endl;
    } else {
        cout << "Battery is fine" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `12` and press Enter.
>
> You should see:
>
> ```text
> 12
> Battery low, plug in the charger
> ```

## else if: more than two paths

For more than two cases, chain them with `else if`. C++ checks from the top and runs only the
**first** block whose question is true.

```cpp
#include <iostream>
using namespace std;

int main() {
    int age;
    cin >> age;
    if (age < 5) {
        cout << "Ticket: free" << endl;
    } else if (age < 18) {
        cout << "Ticket: 50 rupees" << endl;
    } else if (age < 60) {
        cout << "Ticket: 100 rupees" << endl;
    } else {
        cout << "Ticket: 60 rupees" << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `15` and press Enter.
>
> You should see:
>
> ```text
> 15
> Ticket: 50 rupees
> ```

Run it again with `3`, `30` and `65`. When the questions overlap, the first true one wins, so put
the strictest check first: checking `marks >= 40` before `marks >= 90` means nobody ever gets the
distinction.

## The = and == trap

Write `=` instead of `==` inside an `if`, and the program still compiles, but it does something
else entirely.

```cpp
#include <iostream>
using namespace std;

int main() {
    int seats_left = 5;
    if (seats_left == 0) {
        cout << "Sold out" << endl;
    } else {
        cout << "Tickets available" << endl;
    }
    cout << "Seats left: " << seats_left << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Then change `==` to `=` and run it again.
>
> You should see (with `==`):
>
> ```text
> Tickets available
> Seats left: 5
> ```

With `=`, the `if` doesn't ask anything. It **puts** 0 into `seats_left`, and the last line now says
`Seats left: 0`: five tickets quietly disappeared. g++ warns you: `suggest parentheses around
assignment used as truth value`. When you see that warning, look for a single `=` inside an `if`.

## Your turn

Now solve the exercise: pick the cheapest mobile data pack that covers the data someone needs.
