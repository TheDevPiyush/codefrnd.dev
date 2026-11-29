import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            StringBuilder row = new StringBuilder();
            for (int j = 0; j < i; j++) {
                if (j > 0) row.append(' ');
                row.append((char) ('A' + j));
            }
            System.out.println(row);
        }
    }
}
