marks = []
for text in input().split():
    marks.append(int(text))
average = sum(marks) / len(marks)
above = 0
for m in marks:
    if m > average:
        above += 1
print(above)
