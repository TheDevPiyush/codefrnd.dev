import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.next().split(":");
        int h = Integer.parseInt(parts[0]);
        int m = Integer.parseInt(parts[1]);
        double angle = Math.abs(30 * (h % 12) + 0.5 * m - 6 * m);
        System.out.printf("%.1f%n", Math.min(angle, 360 - angle));
    }
}
