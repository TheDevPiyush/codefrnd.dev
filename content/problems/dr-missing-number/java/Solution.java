import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        long total = (long) n * (n + 1) / 2;
        for (int x : a) total -= x;
        System.out.println(total);
    }
}
