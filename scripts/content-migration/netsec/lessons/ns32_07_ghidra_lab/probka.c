/* Nieszkodliwa próbka szkoleniowa: odszyfrowuje konfigurację, sprawdza jej znacznik i wypisuje TEST. Nie otwiera sieci ani plików. */
#include <stdint.h>
#include <stdio.h>
#include <string.h>
#include <sys/ptrace.h>

static const uint8_t DANE[64] = {
#include "dane.inc"
};

struct konf { char znacznik[4]; uint16_t port; uint16_t przerwa; char host[40]; char kampania[16]; };

__attribute__((noinline)) static void odszyfruj(uint8_t *cel, const uint8_t *zr, size_t n, uint32_t ziarno) {
    for (size_t i = 0; i < n; i++) {
        ziarno = ziarno * 0x19660Du + 0x3C6EF35Fu;
        cel[i] = zr[i] ^ (uint8_t) (ziarno >> 24);
    }
}

__attribute__((noinline)) static int obserwowany(void) {
    return ptrace(PTRACE_TRACEME, 0, 0, 0) < 0;
}

__attribute__((noinline)) static int wczytaj(struct konf *k) {
    odszyfruj((uint8_t *) k, DANE, sizeof DANE, 0x32070707u);
    return memcmp(k->znacznik, "LAB1", 4) == 0;
}

int main(void) {
    struct konf k;
    if (obserwowany()) return 3;
    if (!wczytaj(&k)) return 4;
    puts("TEST");
    memset(&k, 0, sizeof k);
    __asm__ volatile("" : : "r"(&k) : "memory");
    return 0;
}
