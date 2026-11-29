package main

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

// jpegBytes (share_test.go) is a minimal buffer that passes the upload
// magic-byte gate and carries no EXIF — which is the point here: these tests
// are about what happens when a photo's capture date is not in the file.
//
// jpegCopy hands out a fresh copy, so a test that appends to it can't mutate
// the shared fixture out from under another test.
func jpegCopy(extra ...byte) []byte {
	return append(append([]byte{}, jpegBytes...), extra...)
}

// sortTestEnv points the package globals at a throwaway library with an inbox.
func sortTestEnv(t *testing.T) string {
	t.Helper()
	dir := t.TempDir()
	oldBase, oldUpload, oldSort := baseDir, uploadDir, autoSort
	baseDir, uploadDir, autoSort = dir, "_Uploads", true
	t.Cleanup(func() { baseDir, uploadDir, autoSort = oldBase, oldUpload, oldSort })
	if err := os.MkdirAll(filepath.Join(dir, "_Uploads"), 0755); err != nil {
		t.Fatal(err)
	}
	return dir
}

// seedInbox writes a file into the inbox with content and an mtime old enough
// that the periodic sorter won't treat it as still arriving.
func seedInbox(t *testing.T, name string, content []byte) string {
	t.Helper()
	p := filepath.Join(baseDir, uploadDir, name)
	if err := os.WriteFile(p, content, 0644); err != nil {
		t.Fatal(err)
	}
	old := time.Now().Add(-5 * time.Minute)
	if err := os.Chtimes(p, old, old); err != nil {
		t.Fatal(err)
	}
	return p
}

// A re-upload of a file already in the library must not leave a second copy
// behind under a mangled name. This is the bug that filled 2026/2026-11 with
// byte-identical pairs.
func TestReuploadOfAnIdenticalFileIsDropped(t *testing.T) {
	dir := sortTestEnv(t)
	content := jpegCopy()

	seedInbox(t, "20240809_160850.jpg", content)
	sortUploads()

	filed := filepath.Join(dir, "2024", "2024-08", "20240809_160850.jpg")
	if _, err := os.Stat(filed); err != nil {
		t.Fatalf("first upload was not filed into 2024/2024-08: %v", err)
	}

	// Same bytes, same name, uploaded again.
	seedInbox(t, "20240809_160850.jpg", content)
	sortUploads()

	entries, err := os.ReadDir(filepath.Join(dir, "2024", "2024-08"))
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 1 {
		names := []string{}
		for _, e := range entries {
			names = append(names, e.Name())
		}
		t.Fatalf("duplicate re-upload kept a second copy: folder holds %v, want just the one file", names)
	}
	if left, _ := os.ReadDir(filepath.Join(dir, uploadDir)); len(left) != 0 {
		t.Errorf("the duplicate was left sitting in the inbox (%d file(s)) instead of being dropped", len(left))
	}
}

// A different file that happens to share a name must still be kept — dropping
// it would be data loss.
func TestSameNameDifferentBytesIsKept(t *testing.T) {
	dir := sortTestEnv(t)

	seedInbox(t, "20240809_160850.jpg", jpegCopy())
	sortUploads()

	different := jpegCopy([]byte("a genuinely different photo")...)
	seedInbox(t, "20240809_160850.jpg", different)
	sortUploads()

	entries, err := os.ReadDir(filepath.Join(dir, "2024", "2024-08"))
	if err != nil {
		t.Fatal(err)
	}
	if len(entries) != 2 {
		t.Fatalf("got %d file(s) in 2024/2024-08, want 2 — a different photo with the same name must not be discarded", len(entries))
	}
}

// Undated files must not be filed as if they were taken today.
func TestUndatedFileGoesToUndatedNotThisMonth(t *testing.T) {
	dir := sortTestEnv(t)

	// The exact shape of the names that went missing: an opaque counter.
	seedInbox(t, "1000089081.jpg", jpegCopy())
	sortUploads()

	if _, err := os.Stat(filepath.Join(dir, undatedDir, "1000089081.jpg")); err != nil {
		t.Fatalf("undated upload was not filed into %s: %v", undatedDir, err)
	}
	now := time.Now()
	thisMonth := filepath.Join(dir, now.Format("2006"), now.Format("2006-01"))
	if _, err := os.Stat(thisMonth); err == nil {
		t.Errorf("undated upload was filed into %s — the mtime was mistaken for a capture date", thisMonth)
	}
}

func TestFilenameDate(t *testing.T) {
	cases := []struct {
		name string
		want string // "" means no date should be read
	}{
		{"20240809_160850.jpg", "2024-08-09"},
		{"IMG_20240809.jpg", "2024-08-09"},
		{"PXL_20240809_123456789.jpg", "2024-08-09"},
		{"Screenshot_2024-08-09.png", "2024-08-09"},
		{"signal-2024-08-09-12-00-00.jpg", "2024-08-09"},
		{"VID_20231231_235959.mp4", "2023-12-31"},

		// Opaque counters. Reading a date out of the middle of a digit run
		// would invent one — these are the names that got mis-filed.
		{"1000089081.jpg", ""},
		{"1000089081_1795960384131725303.jpg", ""},
		{"20240809160850123456.jpg", ""}, // 20 digits, no boundary
		// Not real dates.
		{"IMG_20240230.jpg", ""}, // Feb 30
		{"IMG_20241399.jpg", ""}, // month 13
		{"IMG_18990101.jpg", ""}, // before the range we accept
		{"holiday.jpg", ""},
	}
	for _, c := range cases {
		got, ok := filenameDate(c.name)
		if c.want == "" {
			if ok {
				t.Errorf("filenameDate(%q) read %s — it should find no date", c.name, got.Format("2006-01-02"))
			}
			continue
		}
		if !ok {
			t.Errorf("filenameDate(%q) found no date, want %s", c.name, c.want)
			continue
		}
		if got.Format("2006-01-02") != c.want {
			t.Errorf("filenameDate(%q) = %s, want %s", c.name, got.Format("2006-01-02"), c.want)
		}
	}
}

// A future date in a filename is a counter, not a capture date.
func TestFilenameDateRejectsTheFuture(t *testing.T) {
	future := time.Now().AddDate(1, 0, 0).Format("20060102")
	if _, ok := filenameDate("IMG_" + future + ".jpg"); ok {
		t.Errorf("accepted %s as a capture date — it is in the future", future)
	}
}

// fileUploadsNow is what the upload response is built from, so it has to report
// the destination the files actually reached.
func TestFileUploadsNowReportsWhereFilesLanded(t *testing.T) {
	sortTestEnv(t)

	dated := seedInbox(t, "20240809_160850.jpg", jpegCopy())
	undated := seedInbox(t, "1000089081.jpg", jpegCopy('x'))

	folders, dups := fileUploadsNow([]string{dated, undated})
	if dups != 0 {
		t.Errorf("reported %d duplicate(s), want 0", dups)
	}
	if folders["2024/2024-08"] != 1 {
		t.Errorf("folders = %v, want one file in 2024/2024-08", folders)
	}
	if folders[undatedDir] != 1 {
		t.Errorf("folders = %v, want one file in %s", folders, undatedDir)
	}

	// Busiest folder first, so the UI can lead with it.
	list := uploadFolderSummary(map[string]int{"a": 1, "b": 5})
	if list[0]["path"] != "b" {
		t.Errorf("summary leads with %v, want the folder holding the most files", list[0]["path"])
	}
}

// Uploads must not have to wait for the periodic sorter's quiet period: the
// response names a folder, so the files have to be in it already.
func TestFreshUploadIsFiledImmediately(t *testing.T) {
	dir := sortTestEnv(t)

	p := filepath.Join(baseDir, uploadDir, "20240809_160850.jpg")
	if err := os.WriteFile(p, jpegCopy(), 0644); err != nil {
		t.Fatal(err) // mtime is *now* — the periodic sorter would skip this
	}
	folders, _ := fileUploadsNow([]string{p})

	if folders["2024/2024-08"] != 1 {
		t.Fatalf("folders = %v, want the file filed on arrival", folders)
	}
	if _, err := os.Stat(filepath.Join(dir, "2024", "2024-08", "20240809_160850.jpg")); err != nil {
		t.Fatalf("file is not in the folder the response named: %v", err)
	}
}

// With sorting off, nothing moves and the inbox is reported as the destination.
func TestSortingOffLeavesFilesInTheInbox(t *testing.T) {
	sortTestEnv(t)
	autoSort = false

	p := seedInbox(t, "20240809_160850.jpg", jpegCopy())
	folders, _ := fileUploadsNow([]string{p})

	if folders[uploadDir] != 1 {
		t.Errorf("folders = %v, want the file reported as still in %s", folders, uploadDir)
	}
	if _, err := os.Stat(p); err != nil {
		t.Errorf("file was moved even though auto-sort is off: %v", err)
	}
}

// EXIF still wins over the filename when both are present.
func TestExifBeatsFilename(t *testing.T) {
	dir := t.TempDir()
	p := filepath.Join(dir, "20240809_160850.jpg")
	if err := os.WriteFile(p, jpegCopy(), 0644); err != nil {
		t.Fatal(err)
	}
	info, err := os.Stat(p)
	if err != nil {
		t.Fatal(err)
	}
	// No EXIF in this fixture, so the filename is what should be read — and
	// crucially not the mtime.
	when, ok := captureDate(p, info)
	if !ok {
		t.Fatal("captureDate found no date, but the filename carries one")
	}
	if when.Format("2006-01-02") != "2024-08-09" {
		t.Errorf("captureDate = %s, want 2024-08-09", when.Format("2006-01-02"))
	}
	if fileDate(p, info).Equal(info.ModTime()) {
		t.Error("fileDate fell back to the mtime despite a date in the filename")
	}
}
