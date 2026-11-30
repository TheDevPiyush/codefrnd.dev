#include <iostream>
#include <string>
using namespace std;

int main() {
    string name1, team1, name2, team2;
    cin >> name1 >> team1 >> name2 >> team2;
    cout << boolalpha;
    cout << "Same team: " << (team1 == team2) << endl;
    return 0;
}
