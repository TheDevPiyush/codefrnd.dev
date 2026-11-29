s = input().strip()
counts = {}
for c in s:
    counts[c] = counts.get(c, 0) + 1
print(next((i for i, c in enumerate(s) if counts[c] == 1), -1))
