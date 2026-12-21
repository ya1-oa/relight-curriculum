# MIT course archive

The existing study texts remain in `mit/txt` and the course notes remain under `mit`. This directory preserves the downloaded course packages and supplementary files.

- `manifest.json` lists each archive, its ordered parts, size and SHA-256 checksums.
- `parts/` contains binary pieces small enough for GitHub.
- `restore.py` reconstructs and verifies the archives and extracted course folders.

From the repository root run `python mit/ocw-archive/restore.py PATH_TO_EMPTY_FOLDER`.

Course materials originate from MIT OpenCourseWare. See https://ocw.mit.edu/terms/ for terms and attribution requirements. Individual resources may have separate rights. Supplementary site content retains its original notices.
