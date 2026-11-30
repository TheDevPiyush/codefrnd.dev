#include <stdio.h>

int main(void) {
    int sweets, children;
    scanf("%d %d", &sweets, &children);
    printf("Each child gets %d\n", sweets / children);
    printf("Left over: %d\n", sweets % children);
    printf("Exact share: %.2f\n", (double) sweets / children);
    return 0;
}
