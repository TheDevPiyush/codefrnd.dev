def box(word):
    print("*" * (len(word) + 4))
    print(f"* {word} *")
    print("*" * (len(word) + 4))


first = input()
second = input()
box(first)
box(second)
