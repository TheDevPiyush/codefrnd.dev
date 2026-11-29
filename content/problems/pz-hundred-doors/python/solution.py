n = int(input())
open_doors = [False] * (n + 1)
for walk in range(1, n + 1):
    for door in range(walk, n + 1, walk):
        open_doors[door] = not open_doors[door]
print(" ".join(str(d) for d in range(1, n + 1) if open_doors[d]))
