#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double bill;
    int tip_percent, friends;
    cin >> bill >> tip_percent >> friends;
    double tip = bill * tip_percent / 100;
    double total = bill + tip;
    cout << fixed << setprecision(2);
    cout << "Tip: " << tip << endl;
    cout << "Total: " << total << endl;
    cout << "Each pays: " << total / friends << endl;
    return 0;
}
