def hanoi(n, src, dst, spare, out):
    if n == 0:
        return
    hanoi(n - 1, src, spare, dst, out)
    out.append(f"Move disk {n} from {src} to {dst}")
    hanoi(n - 1, spare, dst, src, out)


moves = []
hanoi(int(input()), "A", "C", "B", moves)
print("\n".join(moves))
