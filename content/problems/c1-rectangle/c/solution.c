#include <stdio.h>

int main(void) {
    int length, width;
    scanf("%d %d", &length, &width);
    printf("Area: %d\n", length * width);
    printf("Perimeter: %d\n", 2 * (length + width));
    return 0;
}
