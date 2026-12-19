package de.sschermer.trashonaut;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

// Private, read-only grant for one verified APK. No caller-supplied path.
public final class UpdateFile extends ContentProvider {
    static final Uri URI=Uri.parse("content://de.sschermer.trashonaut.update/Trashonaut.apk");
    static final String MIME="application/vnd.android.package-archive";
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri uri){return URI.equals(uri)?MIME:null;}
    private File file(){return new File(getContext().getCacheDir(),"update.apk");}
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {
        if (!URI.equals(uri)||!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri uri,String[] columns,String selection,String[] args,String order) {
        if(!URI.equals(uri))return null;
        if(columns==null)columns=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(columns);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String name:columns) {
            if(OpenableColumns.DISPLAY_NAME.equals(name))row.add("Trashonaut.apk");
            else if(OpenableColumns.SIZE.equals(name))row.add(file().length());
            else row.add(null);
        }
        return c;
    }
    @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
}
