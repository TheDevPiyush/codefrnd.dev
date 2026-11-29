import java.util.Scanner;

public class Main {
    static int sumOfDivisors(int n) {
        int sum = 0;
        for (int d = 1; d < n; d++) {
            if (n % d == 0) {
                sum += d;
            }
        }
        return sum;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int found = 0;
        for (int i = 2; i <= n; i++) {
            if (sumOfDivisors(i) == i) {
                System.out.print(i + " ");
                found++;
            }
        }
        System.out.println(found == 0 ? "none" : "");
    }
}
