marks = []
for text in input().split():
    marks.append(int(text))
for m in sorted(marks, reverse=True)[:3]:
    print(m, end=" ")
print()
