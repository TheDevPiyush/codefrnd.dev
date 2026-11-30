#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int row = 1; row <= n; row++) {
        cout << string(n - row, ' ') << string(2 * row - 1, '*') << endl;
    }
    for (int row = n - 1; row >= 1; row--) {
        cout << string(n - row, ' ') << string(2 * row - 1, '*') << endl;
    }
    return 0;
}
