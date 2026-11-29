import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] square = new int[n][n];
        int r = 0, c = n / 2;
        for (int k = 1; k <= n * n; k++) {
            square[r][c] = k;
            int nr = (r - 1 + n) % n, nc = (c + 1) % n;
            if (square[nr][nc] != 0) {
                nr = (r + 1) % n;
                nc = c;
            }
            r = nr;
            c = nc;
        }
        for (int[] row : square) {
            StringBuilder line = new StringBuilder();
            for (int j = 0; j < n; j++) {
                if (j > 0) line.append(' ');
                line.append(row[j]);
            }
            System.out.println(line);
        }
    }
}
