---
slug: reading-input
title: Reading input
section: Values and types
minutes: 15
exercise: cpp1-hello-college
---

Your programs so far printed the same thing every time. Now they'll read what someone types and use
it. In C++, you read input with `cin`, the opposite of `cout`.

## Reading a number

```cpp
#include <iostream>
using namespace std;

int main() {
    int age;
    cin >> age;
    cout << "Next year you'll be " << age + 1 << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. The program waits for you. Click the output
> area, type `19` and press Enter.
>
> You should see:
>
> ```text
> 19
> Next year you'll be 20
> ```

`int age;` makes the box first, with no value yet. `cin >> age;` reads what's typed and puts it in
`age`. The arrows point the way the data goes: from `cin` **into** `age`.

## Several values

One `cin` can read several values in a row. They can be typed on one line with spaces between them,
or on separate lines: `cin` skips spaces and new lines between values.

```cpp
#include <iostream>
using namespace std;

int main() {
    int maths, science;
    double fee;
    cin >> maths >> science >> fee;
    cout << "Total: " << maths + science << endl;
    cout << "Fee: " << fee << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `78 85 1250.5` and press Enter.
>
> You should see:
>
> ```text
> 78 85 1250.5
> Total: 163
> Fee: 1250.5
> ```

`cin` reads each value as the type of its variable: whole numbers for `int`, decimals for `double`.

## Words and whole lines

`cin >>` into a `string` reads **one word**: it stops at a space. For a whole line, spaces and
all, use `getline(cin, text)`.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string full_name;
    getline(cin, full_name);
    cout << "Welcome, " << full_name << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `Asha Kumari Rao` and press Enter.
>
> You should see:
>
> ```text
> Asha Kumari Rao
> Welcome, Asha Kumari Rao
> ```

Try it with `cin >> full_name` instead of `getline`, and only `Asha` is read.

## The cin then getline trap

Reading a number with `cin >>` leaves the **Enter** you pressed after it waiting. A `getline` right
after reads that leftover Enter as an empty line. The fix: `cin.ignore();` throws away the leftover
Enter before the `getline`.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    int roll;
    string name;
    cin >> roll;
    cin.ignore();
    getline(cin, name);
    cout << roll << ": " << name << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `21` and press Enter, then type
> `Rahul Verma` and press Enter.
>
> You should see:
>
> ```text
> 21
> Rahul Verma
> 21: Rahul Verma
> ```

Remove the `cin.ignore();` line and run it again: the name comes out empty.

## No prompts in exercises

In your own programs, you might print a message like `Enter your age:` before reading. In the
exercises, don't: the tests check your output exactly, and an extra line makes it wrong. Just read
the input and print the answer.

## Your turn

Now solve the exercise: read a name and a college name (both can have spaces), and print a sentence
with both.
