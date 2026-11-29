input()
counts = {}
for x in map(int, input().split()):
    counts[x] = counts.get(x, 0) + 1
for value in sorted(counts):
    print(value, counts[value])
