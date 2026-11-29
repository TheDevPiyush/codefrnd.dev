def with_gst(price, rate):
    return price + price * rate / 100


price = int(input())
rate = int(input())
print(f"{with_gst(price, rate):.2f}")
