#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    int digits = 0, sum = 0;
    if (n == 0) {
        digits = 1;
    }
    while (n > 0) {
        sum += n % 10;
        digits++;
        n = n / 10;
    }
    cout << "Digits: " << digits << endl;
    cout << "Sum: " << sum << endl;
    return 0;
}
