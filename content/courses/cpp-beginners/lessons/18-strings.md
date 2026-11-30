---
slug: strings
title: Strings
section: Vectors and strings
minutes: 15
exercise: cpp1-email-check
---

A `string` holds text, and it has its own tools: how long it is, a piece of it, where something is
inside it. A string is also a sequence of characters, so a lot of what you know about vectors works
on it too.

## Length and characters

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string city = "Bengaluru";
    cout << city.size() << " letters" << endl;
    cout << "First: " << city[0] << endl;
    cout << "Last: " << city[city.size() - 1] << endl;
    city[0] = 'b';
    cout << city << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 9 letters
> First: B
> Last: u
> bengaluru
> ```

Like a vector, a string's characters are numbered from 0, and `[i]` gives one `char`. You can change
one character, too.

## Joining

`+` joins strings, and `+=` adds to the end of one.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string first = "Rahul", last = "Verma";
    string full = first + " " + last;
    full += " (CSE)";
    cout << full << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Rahul Verma (CSE)
> ```

## A piece of a string

`s.substr(start, length)` gives back `length` characters starting at index `start`. Leave out the
length to get everything from `start` to the end.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string roll = "2025CSE042";
    cout << "Year: " << roll.substr(0, 4) << endl;
    cout << "Branch: " << roll.substr(4, 3) << endl;
    cout << "Number: " << roll.substr(7) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Year: 2025
> Branch: CSE
> Number: 042
> ```

## Finding something inside

`s.find(x)` gives the index where `x` first appears. If it's not there, it gives back a special
value called `string::npos` ("no position"). Always check for it before using the index.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string message;
    getline(cin, message);
    size_t at = message.find("urgent");
    if (at == string::npos) {
        cout << "Normal message" << endl;
    } else {
        cout << "Urgent, found at " << at << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `please call, urgent work` and press
> Enter.
>
> You should see:
>
> ```text
> please call, urgent work
> Urgent, found at 13
> ```

`size_t` is the kind of whole number `find` and `size()` give back. It can't be negative, which is
why "not found" needs its own value instead of -1.

## Your turn

Now solve the exercise: split an email address into the user name and the domain, or say it's
invalid.
