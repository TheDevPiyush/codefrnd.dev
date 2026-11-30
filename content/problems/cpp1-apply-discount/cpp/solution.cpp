#include <iostream>
#include <vector>
using namespace std;

void apply_discount(vector<int> &prices, int percent) {
    for (int &p : prices) {
        p -= p * percent / 100;
    }
}

int total(const vector<int> &prices) {
    int sum = 0;
    for (int p : prices) {
        sum += p;
    }
    return sum;
}

int main() {
    int n;
    cin >> n;
    vector<int> prices;
    for (int i = 0; i < n; i++) {
        int p;
        cin >> p;
        prices.push_back(p);
    }
    int percent;
    cin >> percent;
    int before = total(prices);
    apply_discount(prices, percent);
    for (int p : prices) {
        cout << p << " ";
    }
    cout << endl;
    cout << "Saved: " << before - total(prices) << endl;
    return 0;
}
