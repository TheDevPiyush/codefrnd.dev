import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] row = {1};
        for (int i = 0; i < n; i++) {
            StringBuilder line = new StringBuilder();
            for (int j = 0; j < row.length; j++) {
                if (j > 0) line.append(' ');
                line.append(row[j]);
            }
            System.out.println(line);
            long[] next = new long[row.length + 1];
            next[0] = 1;
            next[row.length] = 1;
            for (int j = 1; j < row.length; j++) next[j] = row[j - 1] + row[j];
            row = next;
        }
    }
}
