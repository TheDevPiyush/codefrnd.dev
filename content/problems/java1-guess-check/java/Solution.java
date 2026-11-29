import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int secret = sc.nextInt();
        int tries = 0;
        while (true) {
            int guess = sc.nextInt();
            tries++;
            if (guess == secret) {
                break;
            }
            if (secret > guess) {
                System.out.println("higher");
            } else {
                System.out.println("lower");
            }
        }
        System.out.println("Got it in " + tries + " tries");
    }
}
