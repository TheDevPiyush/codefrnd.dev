A sale takes a percentage off every price. Write a function
`void apply_discount(vector<int> &prices, int percent)` that lowers every price in the vector.

Each price goes down by `price * percent / 100`, using whole-number division (so fractions of a
rupee are dropped from the discount).

**Input:** the first line is `n`. The second line has `n` whole-number prices. The third line is
the discount percent, from 0 to 100.

**Output:** the new prices on one line, separated by spaces, then the total saved:

```text
180 405 90 900
Saved: 174
```
