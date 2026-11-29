import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long total = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) {
            total += sc.nextLong();
            if (i > 0) out.append(' ');
            out.append(total);
        }
        System.out.println(out);
    }
}
