#include <stdio.h>

int price(int code) {
    switch (code) {
        case 1: return 15;
        case 2: return 20;
        case 3: return 18;
        case 4: return 25;
        case 5: return 60;
        default: return -1;
    }
}

void print_name(int code) {
    switch (code) {
        case 1: printf("Tea"); break;
        case 2: printf("Coffee"); break;
        case 3: printf("Samosa"); break;
        case 4: printf("Vada Pav"); break;
        case 5: printf("Sandwich"); break;
    }
}

int main(void) {
    int n;
    scanf("%d", &n);
    int subtotal = 0;
    for (int i = 0; i < n; i++) {
        int code, qty;
        scanf("%d %d", &code, &qty);
        int each = price(code);
        if (each == -1) {
            printf("Unknown item %d\n", code);
            continue;
        }
        print_name(code);
        printf(" x %d = %d\n", qty, each * qty);
        subtotal += each * qty;
    }
    double gst = subtotal * 5 / 100.0;
    printf("Subtotal: %d\n", subtotal);
    printf("GST: %.2f\n", gst);
    printf("Total: %.2f\n", subtotal + gst);
    return 0;
}
