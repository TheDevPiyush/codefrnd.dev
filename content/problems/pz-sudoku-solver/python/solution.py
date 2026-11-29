grid = [list(input().strip()) for _ in range(9)]


def options(r, c):
    used = set(grid[r]) | {grid[i][c] for i in range(9)}
    br, bc = r // 3 * 3, c // 3 * 3
    used |= {grid[br + i][bc + j] for i in range(3) for j in range(3)}
    return [d for d in "123456789" if d not in used]


def solve():
    best = None
    for r in range(9):
        for c in range(9):
            if grid[r][c] == ".":
                opts = options(r, c)
                if best is None or len(opts) < len(best[2]):
                    best = (r, c, opts)
    if best is None:
        return True
    r, c, opts = best
    for d in opts:
        grid[r][c] = d
        if solve():
            return True
    grid[r][c] = "."
    return False


solve()
print("\n".join("".join(row) for row in grid))
