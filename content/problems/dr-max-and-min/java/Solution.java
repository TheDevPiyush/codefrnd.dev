import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int max = a[0], min = a[0];
        for (int x : a) {
            max = Math.max(max, x);
            min = Math.min(min, x);
        }
        System.out.println("Max: " + max);
        System.out.println("Min: " + min);
    }
}
