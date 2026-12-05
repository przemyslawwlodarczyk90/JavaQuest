/*
 * Lab 19/07: minimalny „sandboxer” Landlock (LSM obecny w jądrze WSL2/Docker Desktop, ABI >= 1).
 * Użycie: sandbox --ro ŚCIEŻKA... --rw ŚCIEŻKA... --exec ŚCIEŻKA... -- PROGRAM ARGUMENTY...
 *   --ro   odczyt plików i katalogów
 *   --rw   odczyt + zapis, tworzenie, usuwanie
 *   --exec odczyt + uruchamianie (execve)
 * Wszystko spoza reguł jest zabronione — także dla roota. Przed restrict_self ustawiamy no_new_privs.
 */
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <linux/landlock.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/prctl.h>
#include <sys/stat.h>
#include <sys/syscall.h>
#include <unistd.h>

#ifndef LANDLOCK_ACCESS_FS_REFER
#define LANDLOCK_ACCESS_FS_REFER (1ULL << 13)
#endif
#ifndef LANDLOCK_ACCESS_FS_TRUNCATE
#define LANDLOCK_ACCESS_FS_TRUNCATE (1ULL << 14)
#endif

#define R_FILE (LANDLOCK_ACCESS_FS_READ_FILE)
#define R_DIR (LANDLOCK_ACCESS_FS_READ_DIR)
#define RO (R_FILE | R_DIR)
#define WR (LANDLOCK_ACCESS_FS_WRITE_FILE | LANDLOCK_ACCESS_FS_REMOVE_DIR | LANDLOCK_ACCESS_FS_REMOVE_FILE | \
            LANDLOCK_ACCESS_FS_MAKE_CHAR | LANDLOCK_ACCESS_FS_MAKE_DIR | LANDLOCK_ACCESS_FS_MAKE_REG | \
            LANDLOCK_ACCESS_FS_MAKE_SOCK | LANDLOCK_ACCESS_FS_MAKE_FIFO | LANDLOCK_ACCESS_FS_MAKE_BLOCK | \
            LANDLOCK_ACCESS_FS_MAKE_SYM)
#define EX (LANDLOCK_ACCESS_FS_EXECUTE)

static int add(int rs, const char *path, __u64 access, __u64 handled) {
    struct landlock_path_beneath_attr pb = {0};
    pb.parent_fd = open(path, O_PATH | O_CLOEXEC);
    if (pb.parent_fd < 0) { fprintf(stderr, "sandbox: pomijam %s (%s)\n", path, strerror(errno)); return 0; }
    struct stat st;
    if (fstat(pb.parent_fd, &st) == 0 && !S_ISDIR(st.st_mode)) access &= (R_FILE | LANDLOCK_ACCESS_FS_WRITE_FILE | EX | LANDLOCK_ACCESS_FS_TRUNCATE);
    pb.allowed_access = access & handled;
    int r = syscall(SYS_landlock_add_rule, rs, LANDLOCK_RULE_PATH_BENEATH, &pb, 0);
    close(pb.parent_fd);
    if (r) { perror("landlock_add_rule"); return -1; }
    return 0;
}

int main(int argc, char **argv) {
    long abi = syscall(SYS_landlock_create_ruleset, NULL, 0, LANDLOCK_CREATE_RULESET_VERSION);
    if (abi < 1) { fprintf(stderr, "sandbox: Landlock niedostępny\n"); return 2; }
    __u64 handled = RO | WR | EX;
    if (abi >= 2) handled |= LANDLOCK_ACCESS_FS_REFER;
    if (abi >= 3) handled |= LANDLOCK_ACCESS_FS_TRUNCATE;
    struct landlock_ruleset_attr ra = {.handled_access_fs = handled};
    int rs = syscall(SYS_landlock_create_ruleset, &ra, sizeof(ra), 0);
    if (rs < 0) { perror("landlock_create_ruleset"); return 2; }
    __u64 mode = RO;
    int i = 1;
    for (; i < argc && strcmp(argv[i], "--") != 0; i++) {
        if (!strcmp(argv[i], "--ro")) mode = RO;
        else if (!strcmp(argv[i], "--rw")) mode = RO | WR | LANDLOCK_ACCESS_FS_TRUNCATE | LANDLOCK_ACCESS_FS_REFER;
        else if (!strcmp(argv[i], "--exec")) mode = RO | EX;
        else if (add(rs, argv[i], mode, handled)) return 2;
    }
    if (i >= argc - 1) { fprintf(stderr, "sandbox: brak polecenia po --\n"); return 2; }
    if (prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0)) { perror("no_new_privs"); return 2; }
    if (syscall(SYS_landlock_restrict_self, rs, 0)) { perror("landlock_restrict_self"); return 2; }
    close(rs);
    fprintf(stderr, "sandbox: Landlock ABI %ld aktywny\n", abi);
    execvp(argv[i + 1], &argv[i + 1]);
    perror("execvp");
    return 127;
}
