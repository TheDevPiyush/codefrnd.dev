import java.util.Scanner;

public class Main {
    static double bill(int units) {
        double total = 50;
        if (units <= 100) {
            total += units * 3.5;
        } else if (units <= 200) {
            total += 100 * 3.5 + (units - 100) * 5.0;
        } else {
            total += 100 * 3.5 + 100 * 5.0 + (units - 200) * 7.0;
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int units = sc.nextInt();
        System.out.printf("%.2f%n", bill(units));
    }
}
