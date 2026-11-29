import java.util.*;

public class Main {
    static int[][] grid = new int[9][9];

    static boolean fits(int r, int c, int d) {
        for (int i = 0; i < 9; i++) {
            if (grid[r][i] == d || grid[i][c] == d) return false;
            if (grid[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d) return false;
        }
        return true;
    }

    static boolean solve(int cell) {
        if (cell == 81) return true;
        int r = cell / 9, c = cell % 9;
        if (grid[r][c] != 0) return solve(cell + 1);
        for (int d = 1; d <= 9; d++) {
            if (fits(r, c, d)) {
                grid[r][c] = d;
                if (solve(cell + 1)) return true;
            }
        }
        grid[r][c] = 0;
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        for (int r = 0; r < 9; r++) {
            String line = sc.next();
            for (int c = 0; c < 9; c++) grid[r][c] = line.charAt(c) == '.' ? 0 : line.charAt(c) - '0';
        }
        solve(0);
        StringBuilder out = new StringBuilder();
        for (int[] row : grid) {
            for (int v : row) out.append(v);
            out.append('\n');
        }
        System.out.print(out);
    }
}
