#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> scores;
    for (int i = 0; i < n; i++) {
        int s;
        cin >> s;
        scores.push_back(s);
    }
    sort(scores.begin(), scores.end());
    int highest = scores[n - 1];
    for (int i = n - 2; i >= 0; i--) {
        if (scores[i] < highest) {
            cout << scores[i] << endl;
            return 0;
        }
    }
    cout << "No second highest" << endl;
    return 0;
}
