#include <stdio.h>

int fine(int days) {
    int total = 0;
    for (int day = 1; day <= days; day++) {
        if (day <= 5) {
            total += 2;
        } else if (day <= 10) {
            total += 5;
        } else {
            total += 10;
        }
    }
    return total;
}

int main(void) {
    int days;
    scanf("%d", &days);
    if (days < 0) {
        printf("Invalid\n");
    } else if (days == 0) {
        printf("No fine\n");
    } else {
        printf("Fine: %d\n", fine(days));
        if (days > 30) {
            printf("Membership suspended\n");
        }
    }
    return 0;
}
