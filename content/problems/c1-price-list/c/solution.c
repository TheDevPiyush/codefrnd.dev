#include <stdio.h>

int main(void) {
    double chai = 15, samosa = 20.5, vada_pav = 18.75;
    printf("%-12s%8s\n", "Item", "Price");
    printf("%-12s%8.2f\n", "Chai", chai);
    printf("%-12s%8.2f\n", "Samosa", samosa);
    printf("%-12s%8.2f\n", "Vada Pav", vada_pav);
    printf("%-12s%8.2f\n", "Total", chai + samosa + vada_pav);
    return 0;
}
