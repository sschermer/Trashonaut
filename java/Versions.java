package de.sschermer.trashonaut;

import java.util.Arrays;
import java.util.regex.Pattern;

final class Versions {
    private static final String NUM = "(?:0|[1-9][0-9]*)";
    private static final String ID = "(?:" + NUM + "|[0-9]*[A-Za-z-][A-Za-z0-9-]*)";
    private static final Pattern VALID = Pattern.compile(NUM+"\\."+NUM+"\\."+NUM+
            "(?:-"+ID+"(?:\\."+ID+")*)?(?:\\+[A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)*)?");
    static boolean valid(String version) {
        return version != null && version.length() <= 128 && VALID.matcher(version).matches();
    }
    private static int part(String a, String b) {
        boolean x = a.matches("[0-9]+"), y = b.matches("[0-9]+");
        if (x != y) return x ? -1 : 1;
        if (x && a.length() != b.length()) return a.length() - b.length();
        return a.compareTo(b);
    }
    static int compare(String a, String b) {
        if (!valid(a) || !valid(b)) throw new IllegalArgumentException();
        String[] x = a.split("[+]",2)[0].split("-",2), y = b.split("[+]",2)[0].split("-",2);
        String[] u=x[0].split("[.]"), v=y[0].split("[.]");
        for (int i=0; i<3; i++) {
            int c=part(u[i],v[i]);
            if (c!=0) return c;
        }
        if (x.length!=y.length || x.length==1) return y.length-x.length;
        u=x[1].split("[.]"); v=y[1].split("[.]");
        for (int i=0; i<Math.min(u.length,v.length); i++) {
            int c=part(u[i],v[i]);
            if(c!=0) return c;
        }
        return u.length-v.length;
    }
    static boolean accepts(String pkg, String candidate, long code, byte[] signature,
                           String expected, String current, long installed, byte[] local) {
        return "de.sschermer.trashonaut".equals(pkg) && expected.equals(candidate)
                && compare(candidate,current)>0 && code>installed && local!=null && local.length>0
                && Arrays.equals(local,signature);
    }
}
