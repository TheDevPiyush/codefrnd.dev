input()
lowest = None
best = 0
for p in map(int, input().split()):
    if lowest is None or p < lowest:
        lowest = p
    best = max(best, p - lowest)
print(best)
