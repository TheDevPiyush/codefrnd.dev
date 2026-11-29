import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder out = new StringBuilder();
        for (int d = 1; (long) d * d <= n; d++) {
            if (out.length() > 0) out.append(' ');
            out.append(d * d);
        }
        System.out.println(out);
    }
}
