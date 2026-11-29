Electricity is billed in **slabs**: the more you use, the more each extra unit costs.

| Units           | Price per unit |
| --------------- | -------------- |
| first 100       | 3.50           |
| next 100        | 5.00           |
| everything else | 7.00           |

Every bill also has a fixed charge of 50.

So 150 units cost 50 + 100 x 3.50 + 50 x 5.00 = 650.00.

Write a method `bill(int units)` that **returns** the bill as a `double`. The starter already reads
the units and prints your method's answer with 2 decimal places.

**Input:** one whole number, the units used (0 or more).

**Output:** the bill, with 2 decimal places.

```text
150
```

gives

```text
650.00
```
