---
slug: characters
title: Characters
section: Vectors and strings
minutes: 15
exercise: cpp1-title-case
---

Many text problems come down to looking at each character: is it a letter, a digit, a space? Should
it be a capital? C++ has small helpers for each question, in `<cctype>`.

## Looping over a string

The range-based `for` works on strings too: it gives you each `char` in turn.

```cpp
#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string text = "Room 204, Block B";
    int letters = 0, digits = 0, spaces = 0;
    for (char c : text) {
        if (isalpha(c)) {
            letters++;
        } else if (isdigit(c)) {
            digits++;
        } else if (c == ' ') {
            spaces++;
        }
    }
    cout << "Letters: " << letters << endl;
    cout << "Digits: " << digits << endl;
    cout << "Spaces: " << spaces << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Letters: 10
> Digits: 3
> Spaces: 3
> ```

`isalpha(c)` asks "is it a letter?", and `isdigit(c)` "is it a digit?". There are also `isupper`,
`islower` and `isspace`.

## Changing case

`toupper(c)` gives back the capital version of a letter, and `tolower(c)` the small one. Anything
that isn't a letter comes back unchanged. They give back a number, so store the result in a `char`
before printing it.

```cpp
#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string shout = "chai is ready!";
    for (int i = 0; i < shout.size(); i++) {
        shout[i] = toupper(shout[i]);
    }
    cout << shout << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> CHAI IS READY!
> ```

This loop uses the index, because it changes each character in place.

## Building a new string

Often it's easier to build a new string than to change the old one: start with an empty string and
`+=` the characters you want to keep.

```cpp
#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string phone;
    getline(cin, phone);
    string digits_only = "";
    for (char c : phone) {
        if (isdigit(c)) {
            digits_only += c;
        }
    }
    cout << digits_only << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `+91 98765-43210` and press Enter.
>
> You should see:
>
> ```text
> +91 98765-43210
> 919876543210
> ```

## Comparing characters

Characters compare like numbers, in alphabetical order for letters: `'a' < 'b'`, and `'A' < 'Z'`.
To compare a letter ignoring case, change both to the same case first.

```cpp
#include <iostream>
#include <cctype>
using namespace std;

int main() {
    char a = 'q', b = 'Q';
    cout << (a == b) << endl;
    cout << (tolower(a) == tolower(b)) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 0
> 1
> ```

## Your turn

Now solve the exercise: give every word in a line a capital first letter.
