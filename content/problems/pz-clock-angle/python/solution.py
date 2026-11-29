h, m = map(int, input().split(":"))
angle = abs(30 * (h % 12) + 0.5 * m - 6 * m)
print(f"{min(angle, 360 - angle):.1f}")
