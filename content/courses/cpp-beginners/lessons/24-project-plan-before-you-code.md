---
slug: project-plan-before-you-code
title: "Project: plan before you code"
section: Putting it together
minutes: 20
exercise: cpp1-results-sheet
---

You know enough C++ now to build complete programs. The hard part of a bigger program isn't the
syntax, it's knowing where to start. This lesson shows a way that works: plan on paper, then build
in small steps and run after each one.

The program: a batting summary. For each batter, read their name, runs and balls faced, print their
strike rate, and mark a fifty. At the end, name the top scorer.

## Step 0: plan

Before writing code, write down three things.

**Input.** The first line has the number of batters. Then one line per batter: name, runs, balls.

```text
3
Rohit 52 30
Virat 77 49
Gill 38 40
```

**Output.** One line per batter, then the top scorer:

```text
Rohit: 52 off 30, strike rate 173.33 FIFTY
Virat: 77 off 49, strike rate 157.14 FIFTY
Gill: 38 off 40, strike rate 95.00
Top scorer: Virat
```

**Steps.** In plain words: read the count; for each batter, read a line, work out the strike rate
(runs per 100 balls), print it, add FIFTY for 50 or more, and keep track of the best score so far;
at the end, print the top scorer.

With this on paper, each step becomes a few lines of code.

## Step 1: read and echo

First, just read the input and print it back. It sounds too simple, but it proves the reading is
right before anything depends on it.

```cpp
#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string name;
        int runs, balls;
        cin >> name >> runs >> balls;
        cout << name << ": " << runs << " off " << balls << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3` and press Enter, then
> `Rohit 52 30`, `Virat 77 49` and `Gill 38 40`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> Rohit 52 30
> Virat 77 49
> Gill 38 40
> Rohit: 52 off 30
> Virat: 77 off 49
> Gill: 38 off 40
> ```

## Step 2: a function for the strike rate

The strike rate is a small calculation with a trap (whole number division), so it gets its own
function. Then `main` only has to call it.

```cpp
#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

double strike_rate(int runs, int balls) {
    return runs * 100.0 / balls;
}

int main() {
    int n;
    cin >> n;
    cout << fixed << setprecision(2);
    for (int i = 0; i < n; i++) {
        string name;
        int runs, balls;
        cin >> name >> runs >> balls;
        cout << name << ": " << runs << " off " << balls << ", strike rate "
             << strike_rate(runs, balls) << endl;
    }
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3` and press Enter, then
> `Rohit 52 30`, `Virat 77 49` and `Gill 38 40`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> Rohit 52 30
> Virat 77 49
> Gill 38 40
> Rohit: 52 off 30, strike rate 173.33
> Virat: 77 off 49, strike rate 157.14
> Gill: 38 off 40, strike rate 95.00
> ```

A long `cout` can carry on to the next line; it ends at the `;`.

## Step 3: decide, and remember the best

Now the FIFTY mark and the top scorer. The best so far starts before the loop, as always.

```cpp
#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

double strike_rate(int runs, int balls) {
    return runs * 100.0 / balls;
}

int main() {
    int n;
    cin >> n;
    cout << fixed << setprecision(2);
    string top_name = "";
    int top_runs = -1;
    for (int i = 0; i < n; i++) {
        string name;
        int runs, balls;
        cin >> name >> runs >> balls;
        cout << name << ": " << runs << " off " << balls << ", strike rate "
             << strike_rate(runs, balls);
        if (runs >= 50) {
            cout << " FIFTY";
        }
        cout << endl;
        if (runs > top_runs) {
            top_runs = runs;
            top_name = name;
        }
    }
    cout << "Top scorer: " << top_name << endl;
    return 0;
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3` and press Enter, then
> `Rohit 52 30`, `Virat 77 49` and `Gill 38 40`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> Rohit 52 30
> Virat 77 49
> Gill 38 40
> Rohit: 52 off 30, strike rate 173.33 FIFTY
> Virat: 77 off 49, strike rate 157.14 FIFTY
> Gill: 38 off 40, strike rate 95.00
> Top scorer: Virat
> ```

## What just happened

Three steps, each one small and run before moving on. When something went wrong, you'd know it was
in the few lines you just added. That's the whole trick, and it works for programs of any size:
plan the input, output and steps, then build one step at a time.

## Your turn

Now solve the exercise: a results sheet with each student's total and result, and the class
topper. Plan it on paper first: input, output, steps.
