import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int age = sc.nextInt();
        String day = sc.next();
        int price;
        if (age < 12) {
            price = 100;
        } else if (age < 60) {
            price = 200;
        } else {
            price = 120;
        }
        if (day.equals("Tuesday")) {
            price = price / 2;
        }
        System.out.println(price);
    }
}
