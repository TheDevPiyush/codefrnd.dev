---
slug: variables-and-types
title: Variables and types
section: Values and types
minutes: 15
exercise: cpp1-phone-storage
---

A **variable** is a named box that holds a value. You put a value in, and later use it by its name.
In C++, every box also has a **type**: what kind of value it can hold.

## Making a variable

```cpp
#include <iostream>
using namespace std;

int main() {
    int marks = 78;
    cout << "Marks: " << marks << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Marks: 78
> ```

`int marks = 78;` reads as "make a box called `marks` that holds a whole number, and put 78 in it".
`int` is the type, short for **integer** (a whole number). Then `cout` prints the value in the box.

## Five types to start with

| Type     | Holds                        | Example                    |
| -------- | ---------------------------- | -------------------------- |
| `int`    | whole numbers                | `int age = 19;`            |
| `double` | numbers with a decimal point | `double price = 12.5;`     |
| `bool`   | `true` or `false`            | `bool passed = true;`      |
| `char`   | one character, in `' '`      | `char grade = 'A';`        |
| `string` | text, in `" "`               | `string city = "Chennai";` |

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "Priya";
    int age = 19;
    double height = 1.62;
    char section = 'B';
    cout << name << " is " << age << ", " << height << " m tall, in section " << section << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Priya is 19, 1.62 m tall, in section B
> ```

`string` needs `#include <string>`. (`iostream` often brings it along, but include it anyway so
your program doesn't depend on luck.)

A box can only hold its own type. `int age = "nineteen";` is a compile error.

## Changing a value

A variable can change. Give it a new value with `=`, and the old value is gone.

```cpp
#include <iostream>
using namespace std;

int main() {
    int battery = 80;
    cout << "Morning: " << battery << "%" << endl;
    battery = battery - 25;
    cout << "Afternoon: " << battery << "%" << endl;
    battery -= 30;
    cout << "Night: " << battery << "%" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Morning: 80%
> Afternoon: 55%
> Night: 25%
> ```

`battery = battery - 25;` means "take the value in `battery`, subtract 25, and put the answer back
in `battery`". `battery -= 30;` is a short way to write the same idea. There's also `+=`, `*=` and
`/=`, and `count++` adds 1.

The `=` here doesn't mean "is equal to" like in maths. It means "put this value in the box".

## Values that never change

Put `const` in front, and the value can never be changed. Use it for fixed things like a tax rate;
if you change it by mistake, the compiler stops you.

```cpp
#include <iostream>
using namespace std;

int main() {
    const int DAYS_IN_WEEK = 7;
    int days = 30;
    cout << days / DAYS_IN_WEEK << " full weeks" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> 4 full weeks
> ```

Names can have letters, digits and `_`, but can't start with a digit or have spaces. Pick names
that say what's inside: `total_marks` is better than `t`. Capitals matter: `marks` and `Marks` are
different variables.

## Your turn

Now solve the exercise: work out the free space left on a phone after installing three apps, using a
variable that changes.
