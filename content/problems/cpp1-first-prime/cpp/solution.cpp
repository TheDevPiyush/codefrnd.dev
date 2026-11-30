#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int candidate = n < 2 ? 2 : n;
    while (true) {
        bool prime = true;
        for (int d = 2; d * d <= candidate; d++) {
            if (candidate % d == 0) {
                prime = false;
                break;
            }
        }
        if (prime) {
            break;
        }
        candidate++;
    }
    cout << candidate << endl;
    return 0;
}
