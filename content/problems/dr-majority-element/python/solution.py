n = int(input())
counts = {}
for x in input().split():
    counts[x] = counts.get(x, 0) + 1
print(next((x for x, c in counts.items() if c > n // 2), "none"))
