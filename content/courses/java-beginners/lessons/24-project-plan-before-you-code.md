---
slug: project-plan-before-you-code
title: "Project: plan before you code"
section: Putting it together
minutes: 20
exercise: java1-marksheet
---

You know enough Java to write real programs now. The hard part isn't the syntax any more. It's
knowing where to start. In this lesson you'll build an attendance tracker from start to end the way
programmers really do it: plan on paper, then build in small steps, running after each one.

## Step 0: plan

Answer three questions before typing anything.

**What comes in?** The number of students, then one line per student: a name, classes attended,
and total classes.

```text
3
Asha 45 50
Rahul 30 50
Priya 38 50
```

**What goes out?** Each student's attendance percentage, and `ALLOWED` or `SHORT` (75% is needed
for exams). At the end, how many are short.

**What are the steps?** Read each line. Work out the percentage. Decide allowed or short. Count the
short ones. Print the count at the end.

Every step is something you already know. Planning turned one scary problem into small, familiar
ones.

## Step 1: read and echo

Start with the smallest program that runs: read the input and print it back.

```java
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int attended = sc.nextInt();
            int total = sc.nextInt();
            System.out.println(name + " " + attended + " " + total);
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2` and press Enter, then `Asha 45 50`
> and `Rahul 30 50`, pressing Enter after each.
>
> You should see:
>
> ```text
> 2
> Asha 45 50
> Asha 45 50
> Rahul 30 50
> Rahul 30 50
> ```

It looks silly, but now you know the reading works. If something were wrong, you'd find it in 15
lines instead of 50.

## Step 2: a method for the percentage

One small question with one answer gets its own method.

```java
import java.util.Scanner;

public class Main {
    static double percent(int attended, int total) {
        return attended * 100.0 / total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int attended = sc.nextInt();
            int total = sc.nextInt();
            System.out.printf("%s %.1f%%%n", name, percent(attended, total));
        }
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `2`, then `Asha 45 50` and `Rahul 30 50`,
> pressing Enter after each.
>
> You should see:
>
> ```text
> 2
> Asha 45 50
> Asha 90.0%
> Rahul 30 50
> Rahul 60.0%
> ```

In `printf`, `%s` stands for a String, `%.1f` for a decimal with 1 place, and `%%` prints a real
`%` sign.

## Step 3: decide, and count

Now add the decision and the counter, from the loops section.

```java
import java.util.Scanner;

public class Main {
    static double percent(int attended, int total) {
        return attended * 100.0 / total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int shortCount = 0;
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int attended = sc.nextInt();
            int total = sc.nextInt();
            double p = percent(attended, total);
            String status = p >= 75 ? "ALLOWED" : "SHORT";
            if (p < 75) {
                shortCount++;
            }
            System.out.printf("%s %.1f%% %s%n", name, p, status);
        }
        System.out.println("Short of attendance: " + shortCount);
    }
}
```

> **Try it:** Put this in the editor and press **Run**. Type `3`, then `Asha 45 50`, `Rahul 30 50`
> and `Priya 38 50`, pressing Enter after each.
>
> You should see:
>
> ```text
> 3
> Asha 45 50
> Asha 90.0% ALLOWED
> Rahul 30 50
> Rahul 60.0% SHORT
> Priya 38 50
> Priya 76.0% ALLOWED
> Short of attendance: 1
> ```

## What just happened

You never wrote the whole program in one go. Each step added a few lines to something that already
worked, and you ran it every time. When something breaks, you know it's in the lines you just added.
That habit will save you more time than any Java trick.

## Your turn

Now solve the exercise: a marksheet with three subjects per student and a class topper. Plan it the
same way before you type.
