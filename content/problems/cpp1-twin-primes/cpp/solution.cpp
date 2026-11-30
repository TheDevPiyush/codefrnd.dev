#include <iostream>
using namespace std;

bool is_prime(int n) {
    if (n < 2) {
        return false;
    }
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    int n;
    cin >> n;
    bool found = false;
    for (int p = 2; p + 2 <= n; p++) {
        if (is_prime(p) && is_prime(p + 2)) {
            cout << p << " " << p + 2 << endl;
            found = true;
        }
    }
    if (!found) {
        cout << "None" << endl;
    }
    return 0;
}
