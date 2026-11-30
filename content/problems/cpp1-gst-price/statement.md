A shop adds GST to each item's price, by category:

| Category      | Meaning     | GST |
| ------------- | ----------- | --- |
| `F`           | food        | 5%  |
| `E`           | electronics | 18% |
| `L`           | luxury      | 28% |
| anything else | other       | 12% |

Write a function that returns an item's price with GST, and use it for every item.

**Input:** the first line is `n`, the number of items. Then `n` lines, each with a whole-number
price and a category letter.

**Output:** each item's price with GST, then the total, all with two decimals:

```text
Item 1: 105.00
Item 2: 2360.00
Item 3: 56.00
Total: 2521.00
```
