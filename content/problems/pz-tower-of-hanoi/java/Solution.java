import java.util.*;

public class Main {
    static StringBuilder out = new StringBuilder();

    static void hanoi(int n, char src, char dst, char spare) {
        if (n == 0) return;
        hanoi(n - 1, src, spare, dst);
        out.append("Move disk ").append(n).append(" from ").append(src).append(" to ").append(dst).append('\n');
        hanoi(n - 1, spare, dst, src);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        hanoi(sc.nextInt(), 'A', 'C', 'B');
        System.out.print(out);
    }
}
