#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= 10; i++) {
        cout << setw(2) << n << " x " << setw(2) << i << " = " << setw(3) << n * i << endl;
    }
    return 0;
}
