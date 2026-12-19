package de.sschermer.trashonaut;
class VersionsTest {
    public static void main(String[] args) {
        String[] sorted={"1.1.0","2.0.0-beta.3","2.0.0-beta.4","2.0.0-beta.10","2.0.0-rc.1","2.0.0","2.0.1","2.0.2","2.1.0","2.10.0","10.0.0"};
        for(String a:sorted)assert Versions.valid(a);
        for(int i=1;i<sorted.length;i++) {
            assert Versions.compare(sorted[i-1],sorted[i])<0;
            assert Versions.compare(sorted[i],sorted[i-1])>0;
        }
        assert Versions.compare("2.0.0+build","2.0.0")==0;
        for(String a:new String[]{"2.0","v2.0.0","2.0.0-beta.01","2.0.0/","",null})assert !Versions.valid(a);
        byte[] s={1,2};
        String p="de.sschermer.trashonaut",v="2.1.0",b="2.0.2";
        assert Versions.accepts(p,v,9,s,v,b,8,s);
        assert !Versions.accepts(p,v,9,new byte[]{3},v,b,8,s);
        assert !Versions.accepts(p,v,8,s,v,b,8,s);
        assert !Versions.accepts(p,b,9,s,b,v,8,s);
        assert !Versions.accepts(p,b,9,s,b,b,8,s);
        assert !Versions.accepts(p+"x",v,9,s,v,b,8,s);
        assert !Versions.accepts(p,v,9,s,b,b,8,s);
        System.out.println("Version order and install validation OK");
    }
}
