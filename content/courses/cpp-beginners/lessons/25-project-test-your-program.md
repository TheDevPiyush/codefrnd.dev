---
slug: project-test-your-program
title: "Project: test your own program"
section: Putting it together
minutes: 20
exercise: cpp1-parking-fee
---

A program that works for the example in the question isn't finished. It's finished when it works
for every input it's allowed to get, including the awkward ones. This lesson builds a small program,
then tries hard to break it.

## The program: an auto fare

An auto-rickshaw charges a minimum fare of 30 rupees, which covers the first 1500 metres. After
that, every 200 metres costs 3 rupees more, and part of 200 metres counts as a full 200. Here's a
first version:

```cpp
#include <iostream>
using namespace std;

int main() {
    int metres;
    cin >> metres;
    int extra = metres - 1500;
    int blocks = extra / 200;
    int fare = 30 + blocks * 3;
    cout << "Fare: " << fare << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2700` and press Enter.
>
> You should see:
>
> ```text
> 2700
> Fare: 48
> ```

1200 metres over the minimum is 6 blocks of 200: 30 + 18 is 48. Correct. Done? Not yet.

## Try to break it

List the inputs that are **different** from the example, not just bigger or smaller:

| Input  | Why it's interesting         | Should be |
| ------ | ---------------------------- | --------- |
| `800`  | shorter than the minimum     | 30        |
| `1500` | exactly the minimum distance | 30        |
| `1550` | part of a block              | 33        |
| `0`    | no ride at all               | an error  |
| `-200` | impossible input             | an error  |

Run the program with each. `800` gives `Fare: 21` (less than the minimum), and `1550` gives
`Fare: 30`. Two bugs, and the example never showed either. Inputs at the edges of a rule, like 0,
exactly on a limit, or just past it, are called **edge cases**, and they're where most bugs hide.

## Fix it with checks

Each bug gets a fix: no distance under 1500 is charged extra, a part block counts as a whole block
(add 199 before dividing, a common trick), and impossible input gets an error.

```cpp
#include <iostream>
using namespace std;

int fare_for(int metres) {
    int extra = max(metres - 1500, 0);
    int blocks = (extra + 199) / 200;
    return 30 + blocks * 3;
}

int main() {
    int metres;
    cin >> metres;
    if (metres <= 0) {
        cout << "Invalid distance" << endl;
        return 0;
    }
    cout << "Fare: " << fare_for(metres) << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `1550` and press Enter. Then run it
> again with each input from the table.
>
> You should see (for `1550`):
>
> ```text
> 1550
> Fare: 33
> ```

Moving the calculation into a function also makes it easy to test on its own.

## The habit: edge cases first

Whenever you finish a program, before you call it done, ask:

1. What's the smallest input? Zero? One item?
2. What happens exactly on each limit in the rules, and just either side of it?
3. What input is impossible, like a negative count? What should happen then?
4. Does it work when everything is the same, like all marks equal?

The hidden tests in every exercise you've done are exactly these questions. Now you can ask them
yourself, before anyone else does.

## Where to go from here

You've learned the core of C++: values and types, input and output, decisions, loops, vectors,
strings, functions and references. The next steps are classes and objects (your own types), `map`
and `set` for looking things up fast, pointers, and recursion. The puzzles and drills on CodeFrnd
are a good way to practise what you know until it feels easy.

## Your turn

Now solve the exercise: a parking fee calculator. Before you submit, test it with your own edge
cases.
