import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int first = sc.nextInt();
        int total = first;
        int lowest = first;
        for (int i = 1; i < n; i++) {
            int marks = sc.nextInt();
            total += marks;
            lowest = Math.min(lowest, marks);
        }
        System.out.println("Total: " + total);
        System.out.printf("Average: %.2f%n", (double) total / n);
        System.out.println("Lowest: " + lowest);
    }
}
