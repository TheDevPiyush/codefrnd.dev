import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        int count = 0;
        for (int y = a; y <= b; y++) {
            if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0) count++;
        }
        System.out.println(count);
    }
}
