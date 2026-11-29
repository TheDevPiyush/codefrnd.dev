input()
best = None
here = 0
for x in map(int, input().split()):
    here = x if best is None else max(x, here + x)
    best = here if best is None else max(best, here)
print(best)
