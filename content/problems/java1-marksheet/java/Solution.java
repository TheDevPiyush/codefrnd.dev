import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int bestTotal = -1;
        String topper = "";
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int a = sc.nextInt();
            int b = sc.nextInt();
            int c = sc.nextInt();
            int total = a + b + c;
            String result = a >= 35 && b >= 35 && c >= 35 ? "PASS" : "FAIL";
            System.out.printf("%s %d %.2f%% %s%n", name, total, total / 3.0, result);
            if (total > bestTotal) {
                bestTotal = total;
                topper = name;
            }
        }
        System.out.println("Topper: " + topper);
    }
}
