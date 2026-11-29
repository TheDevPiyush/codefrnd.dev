public class Main {
    public static void main(String[] args) {
        int water = 500;
        System.out.println("Start: " + water);
        water -= 120;
        System.out.println("After morning: " + water);
        water -= 85;
        System.out.println("After afternoon: " + water);
        water -= 140;
        System.out.println("After evening: " + water);
    }
}
