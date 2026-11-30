#include <stdio.h>

int main(void) {
    int marks, income, attendance;
    scanf("%d %d %d", &marks, &income, &attendance);
    if ((marks >= 85 && income <= 250000 && attendance >= 75) ||
        (marks >= 95 && attendance >= 75)) {
        printf("Eligible\n");
    } else {
        printf("Not eligible\n");
    }
    return 0;
}
