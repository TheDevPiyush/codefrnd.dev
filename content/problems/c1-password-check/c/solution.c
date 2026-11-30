#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char password[50];
    scanf("%49s", password);
    int capitals = 0, smalls = 0, digits = 0;
    for (int i = 0; password[i] != '\0'; i++) {
        if (isupper(password[i])) {
            capitals++;
        } else if (islower(password[i])) {
            smalls++;
        } else if (isdigit(password[i])) {
            digits++;
        }
    }
    int long_enough = strlen(password) >= 8;
    if (long_enough && capitals > 0 && smalls > 0 && digits > 0) {
        printf("Strong password\n");
        return 0;
    }
    printf("Weak password\n");
    if (!long_enough) {
        printf("- needs at least 8 characters\n");
    }
    if (capitals == 0) {
        printf("- needs a capital letter\n");
    }
    if (smalls == 0) {
        printf("- needs a small letter\n");
    }
    if (digits == 0) {
        printf("- needs a digit\n");
    }
    return 0;
}
