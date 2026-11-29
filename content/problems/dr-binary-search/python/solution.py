input()
a = list(map(int, input().split()))
input()
out = []
for x in map(int, input().split()):
    lo, hi, found = 0, len(a) - 1, -1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x:
            found = mid
            break
        if a[mid] < x:
            lo = mid + 1
        else:
            hi = mid - 1
    out.append(str(found))
print("\n".join(out))
