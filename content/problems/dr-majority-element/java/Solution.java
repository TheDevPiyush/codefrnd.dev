import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int candidate = a[0], votes = 0;
        for (int x : a) {
            if (votes == 0) candidate = x;
            votes += x == candidate ? 1 : -1;
        }
        int count = 0;
        for (int x : a) if (x == candidate) count++;
        System.out.println(count > n / 2 ? String.valueOf(candidate) : "none");
    }
}
