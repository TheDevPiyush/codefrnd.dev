#include <stdio.h>

int main(void) {
    double temp;
    scanf("%lf", &temp);
    if (temp >= 100.4) {
        printf("Fever\n");
    } else {
        printf("Normal\n");
    }
    return 0;
}
