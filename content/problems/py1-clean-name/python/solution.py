name = input()
words = []
for word in name.split():
    words.append(word.capitalize())
print(" ".join(words))
