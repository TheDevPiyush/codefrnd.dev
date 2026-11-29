input()
a = input().split()
nonzero = [x for x in a if x != "0"]
print(" ".join(nonzero + ["0"] * (len(a) - len(nonzero))))
