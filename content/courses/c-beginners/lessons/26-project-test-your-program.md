---
slug: project-test-your-program
title: "Project: test your own program"
section: Putting it together
minutes: 20
exercise: c1-library-fine
---

A program that works for the example in the question isn't finished. It's finished when it works
for every input it's allowed to get, including the awkward ones. This lesson builds a small program,
then tries hard to break it.

## The program: a mobile data bill

A mobile plan includes 2 GB a day (counted as 2000 MB). Extra data costs 10 rupees per 100 MB for the first 500 MB over,
and 20 rupees per 100 MB after that. Usage is in whole MB, and part of 100 MB is charged as a full
100 MB. Here's a first version:

```c
#include <stdio.h>

int main(void) {
    int used;
    scanf("%d", &used);
    int extra = used - 2000;
    int blocks = extra / 100;
    int bill;
    if (blocks <= 5) {
        bill = blocks * 10;
    } else {
        bill = 5 * 10 + (blocks - 5) * 20;
    }
    printf("Extra charge: %d\n", bill);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2800` and press Enter.
>
> You should see:
>
> ```text
> 2800
> Extra charge: 110
> ```

800 MB over: 5 blocks at 10 and 3 at 20 is 110. Correct. Done? Not yet.

## Try to break it

List the inputs that are **different** from the example, not just bigger or smaller:

| Input  | Why it's interesting          | Should be |
| ------ | ----------------------------- | --------- |
| `1500` | under the plan, nothing extra | 0         |
| `2000` | exactly the plan              | 0         |
| `2050` | part of a block               | 10        |
| `2500` | exactly at the price change   | 50        |
| `-30`  | impossible input              | an error  |

Run the program with each. `1500` gives `Extra charge: -50`, and `2050` gives `0`. Two bugs, and
the example never showed either. Inputs at the edges of a rule, like 0, exactly on a limit, or just
past it, are called **edge cases**, and they're where most bugs hide.

## Fix it with checks

Each bug gets a fix: no usage under 2000 is charged, a part block counts as a whole block (add 99
before dividing, a common trick), and impossible input gets an error.

```c
#include <stdio.h>

int main(void) {
    int used;
    scanf("%d", &used);
    if (used < 0) {
        printf("Invalid usage\n");
        return 0;
    }
    int extra = used - 2000;
    if (extra < 0) {
        extra = 0;
    }
    int blocks = (extra + 99) / 100;
    int bill;
    if (blocks <= 5) {
        bill = blocks * 10;
    } else {
        bill = 5 * 10 + (blocks - 5) * 20;
    }
    printf("Extra charge: %d\n", bill);
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2050` and press Enter. Then run it
> again with each input from the table.
>
> You should see (for `2050`):
>
> ```text
> 2050
> Extra charge: 10
> ```

## The habit: edge cases first

Whenever you finish a program, before you call it done, ask:

1. What's the smallest input? Zero? One item?
2. What happens exactly on each limit in the rules, and just either side of it?
3. What input is impossible, like a negative count? What should happen then?
4. Does it work when everything is the same, like all marks equal?

The hidden tests in every exercise you've done are exactly these questions. Now you can ask them
yourself, before anyone else does.

## Where to go from here

You've learned the core of C: values and types, input and output, decisions, loops, arrays, strings,
functions and your first pointers. The next steps are structs (your own types), `malloc` for memory
you ask for while the program runs, pointers in more depth, and files. The puzzles and drills on
CodeFrnd are a good way to practise what you know until it feels easy.

## Your turn

Now solve the exercise: a library fine calculator. Before you submit, test it with your own edge
cases.
