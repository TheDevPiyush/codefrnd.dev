import java.util.Scanner;

public class Main {
    static boolean isArmstrong(int x) {
        String digits = String.valueOf(x);
        int sum = 0;
        for (char c : digits.toCharArray()) {
            int d = c - '0';
            int p = 1;
            for (int i = 0; i < digits.length(); i++) p *= d;
            sum += p;
        }
        return sum == x;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder out = new StringBuilder();
        for (int x = 1; x <= n; x++) {
            if (isArmstrong(x)) {
                if (out.length() > 0) out.append(' ');
                out.append(x);
            }
        }
        System.out.println(out);
    }
}
