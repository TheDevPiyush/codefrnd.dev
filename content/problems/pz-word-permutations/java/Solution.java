import java.util.*;

public class Main {
    static char[] chars;
    static boolean[] used;
    static StringBuilder out = new StringBuilder();

    static void build(StringBuilder prefix) {
        if (prefix.length() == chars.length) {
            out.append(prefix).append('\n');
            return;
        }
        for (int i = 0; i < chars.length; i++) {
            if (used[i] || (i > 0 && chars[i] == chars[i - 1] && !used[i - 1])) continue;
            used[i] = true;
            prefix.append(chars[i]);
            build(prefix);
            prefix.deleteCharAt(prefix.length() - 1);
            used[i] = false;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String word = sc.next();
        chars = word.toCharArray();
        Arrays.sort(chars);
        used = new boolean[chars.length];
        build(new StringBuilder());
        System.out.print(out);
    }
}
