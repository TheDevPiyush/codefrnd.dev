#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string email;
    cin >> email;
    if (count(email.begin(), email.end(), '@') != 1) {
        cout << "Invalid email" << endl;
        return 0;
    }
    size_t at = email.find('@');
    string user = email.substr(0, at);
    string domain = email.substr(at + 1);
    size_t dot = domain.find('.');
    if (user.empty() || dot == string::npos || dot == 0 || domain[domain.size() - 1] == '.') {
        cout << "Invalid email" << endl;
        return 0;
    }
    cout << "User: " << user << endl;
    cout << "Domain: " << domain << endl;
    return 0;
}
