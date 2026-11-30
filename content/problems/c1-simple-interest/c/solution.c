#include <stdio.h>

double interest(double principal, double rate, int years) {
    return principal * rate * years / 100;
}

int main(void) {
    double principal, rate;
    int years;
    scanf("%lf %lf %d", &principal, &rate, &years);
    double earned = interest(principal, rate, years);
    printf("Interest: %.2f\n", earned);
    printf("Total: %.2f\n", principal + earned);
    return 0;
}
