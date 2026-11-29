n = int(input())
square = [[0] * n for _ in range(n)]
r, c = 0, n // 2
for k in range(1, n * n + 1):
    square[r][c] = k
    nr, nc = (r - 1) % n, (c + 1) % n
    if square[nr][nc]:
        nr, nc = (r + 1) % n, c
    r, c = nr, nc
for row in square:
    print(" ".join(map(str, row)))
