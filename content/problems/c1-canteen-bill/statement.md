The college canteen needs a billing program. Here's the menu:

| Code | Item     | Price |
| ---- | -------- | ----- |
| 1    | Tea      | 15    |
| 2    | Coffee   | 20    |
| 3    | Samosa   | 18    |
| 4    | Vada Pav | 25    |
| 5    | Sandwich | 60    |

**Input:** the first line is `n`, the number of order lines. Then `n` lines, each with an item code
and a quantity.

**Output:**

- For each order line with a known code: the item, the quantity and the amount, like
  `Samosa x 2 = 36`.
- For an unknown code: `Unknown item 9` (with that code), and it isn't charged.
- Then three lines: the subtotal (a whole number), GST at 5% and the total, both with two decimals.

```text
Samosa x 2 = 36
Tea x 3 = 45
Subtotal: 81
GST: 4.05
Total: 85.05
```

Plan it on paper first: input, output, steps. Functions will keep `main` short.
