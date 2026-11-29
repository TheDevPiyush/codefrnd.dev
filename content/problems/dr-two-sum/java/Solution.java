import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long target = sc.nextLong();
        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            long x = sc.nextLong();
            Integer j = seen.get(target - x);
            if (j != null) {
                System.out.println(j + " " + i);
                return;
            }
            seen.putIfAbsent(x, i);
        }
    }
}
