#include <iostream>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    if (a <= 0 || b <= 0 || c <= 0 || a + b <= c || a + c <= b || b + c <= a) {
        cout << "Not a triangle" << endl;
        return 0;
    }
    if (a == b && b == c) {
        cout << "Equilateral";
    } else if (a == b || b == c || a == c) {
        cout << "Isosceles";
    } else {
        cout << "Scalene";
    }
    if (a * a + b * b == c * c || a * a + c * c == b * b || b * b + c * c == a * a) {
        cout << ", right-angled";
    }
    cout << endl;
    return 0;
}
