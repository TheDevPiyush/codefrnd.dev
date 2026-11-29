import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] rain = new int[7];
        for (int i = 0; i < 7; i++) {
            rain[i] = sc.nextInt();
        }
        int wettest = 0;
        int dry = 0;
        for (int i = 0; i < 7; i++) {
            if (rain[i] > rain[wettest]) {
                wettest = i;
            }
            if (rain[i] == 0) {
                dry++;
            }
        }
        System.out.println("Wettest: day " + (wettest + 1));
        System.out.println("Dry days: " + dry);
    }
}
