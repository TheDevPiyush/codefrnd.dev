import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int amount = sc.nextInt();
        if (amount <= 0 || amount % 10 != 0) {
            System.out.println("Invalid amount");
            return;
        }
        int[] notes = {500, 200, 100, 50, 20, 10};
        int count = 0;
        for (int note : notes) {
            int used = amount / note;
            amount = amount % note;
            if (used > 0) {
                System.out.println(note + " x " + used);
                count += used;
            }
        }
        System.out.println("Notes: " + count);
    }
}
