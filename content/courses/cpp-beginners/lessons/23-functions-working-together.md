---
slug: functions-working-together
title: Functions working together
section: Functions
minutes: 15
exercise: cpp1-twin-primes
---

Real programs split the work into small functions, each with one job. Each part is small enough to
get right, and `main` reads like a list of steps.

## One job per function

Here's a program that reads marks and prints a short report. Each step is its own function.

```cpp
#include <iostream>
#include <vector>
using namespace std;

vector<int> read_marks(int n) {
    vector<int> marks;
    for (int i = 0; i < n; i++) {
        int m;
        cin >> m;
        marks.push_back(m);
    }
    return marks;
}

int count_passed(const vector<int> &marks) {
    int passed = 0;
    for (int m : marks) {
        if (m >= 40) {
            passed++;
        }
    }
    return passed;
}

int main() {
    int n;
    cin >> n;
    vector<int> marks = read_marks(n);
    cout << count_passed(marks) << " of " << n << " passed" << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `5` and press Enter, then type
> `55 32 78 40 19` and press Enter.
>
> You should see:
>
> ```text
> 5
> 55 32 78 40 19
> 3 of 5 passed
> ```

A function can return a whole vector: `read_marks` builds one and hands it back.

## Building on smaller functions

When one function answers a small question well, bigger ones can use it. Here `is_prime` answers
one question, and `count_primes` uses it again and again.

```cpp
#include <iostream>
using namespace std;

bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

int count_primes(int limit) {
    int count = 0;
    for (int n = 2; n <= limit; n++) {
        if (is_prime(n)) {
            count++;
        }
    }
    return count;
}

int main() {
    cout << "Primes up to 10: " << count_primes(10) << endl;
    cout << "Primes up to 100: " << count_primes(100) << endl;
    cout << "Is 97 prime? " << is_prime(97) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**.
>
> You should see:
>
> ```text
> Primes up to 10: 4
> Primes up to 100: 25
> Is 97 prime? 1
> ```

`return false` inside the loop ends `is_prime` as soon as a divisor turns up: no `break` and no
extra `bool` variable needed.

## Variables belong to their function

A variable made inside a function exists only there. `count` in `count_primes` and a `count` in
`main` would be two different boxes that happen to share a name. Functions talk to each other only
through parameters and return values, which is exactly what keeps each one easy to understand.

## Your turn

Now solve the exercise: print every pair of twin primes up to n, using a function that checks one
number.
