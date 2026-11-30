---
slug: break-and-continue
title: break and continue
section: Loops
minutes: 15
exercise: cpp1-first-prime
---

Sometimes a loop should stop early, or skip a round. `break` and `continue` do exactly that.

## break: leave the loop now

`break` jumps straight out of the loop, even if the condition is still true. You met it in
`switch`; it works the same way in loops.

```cpp
#include <iostream>
using namespace std;

int main() {
    for (int n = 2; n <= 100; n++) {
        if (n % 7 == 0 && n % 5 == 0) {
            cout << "First number divisible by 5 and 7: " << n << endl;
            break;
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
> First number divisible by 5 and 7: 35
> ```

Without `break`, the loop would also print 70. Once you've found what you're looking for, there's
no need to keep going.

## continue: skip to the next round

`continue` skips the rest of this round and goes straight to the next one.

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 0;
    for (int i = 1; i <= 10; i++) {
        if (i % 3 == 0) {
            continue;
        }
        total += i;
    }
    cout << "Total without multiples of 3: " << total << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Total without multiples of 3: 37
> ```

3, 6 and 9 are skipped: `1 + 2 + 4 + 5 + 7 + 8 + 10` is 37.

## Loops that run until something happens

Some loops don't know in advance when to stop. One way is a loop whose condition is always true,
`while (true)`, with a `break` inside.

```cpp
#include <iostream>
using namespace std;

int main() {
    int total = 0;
    while (true) {
        int amount;
        cin >> amount;
        if (amount == 0) {
            break;
        }
        total += amount;
    }
    cout << "Spent: " << total << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `40` and press Enter, `25` and press
> Enter, `60` and press Enter, then `0` and press Enter.
>
> You should see:
>
> ```text
> 40
> 25
> 60
> 0
> Spent: 125
> ```

## Checking for a prime with break

A number is **prime** if nothing from 2 up to just below it divides it. As soon as one divisor turns
up, you know the answer, so `break`.

```cpp
#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    bool prime = n >= 2;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            prime = false;
            break;
        }
    }
    cout << n << (prime ? " is prime" : " is not prime") << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `91` and press Enter.
>
> You should see:
>
> ```text
> 91
> 91 is not prime
> ```

Two tricks here. The loop only goes while `d * d <= n`: if n had a divisor bigger than its square
root, it would also have one smaller, so checking up to the square root is enough. And
`prime ? " is prime" : " is not prime"` is a short `if`: it picks the first text when `prime` is
true and the second when it's false.

## Your turn

Now solve the exercise: find the first prime number at or after n.
