from collections import deque

R, C = map(int, input().split())
g = [list(input().strip()) for _ in range(R)]
islands = 0
for r in range(R):
    for c in range(C):
        if g[r][c] != "#":
            continue
        islands += 1
        g[r][c] = "."
        queue = deque([(r, c)])
        while queue:
            y, x = queue.popleft()
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == "#":
                    g[ny][nx] = "."
                    queue.append((ny, nx))
print(islands)
