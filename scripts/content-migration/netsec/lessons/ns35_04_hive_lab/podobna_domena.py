"""Analizator Cortex: czy domena udaje naszą? Wejście i wyjście obsługuje biblioteka cortexutils."""
import os, sys
if os.environ.get('LAB_PY35'):
    sys.path.insert(0, os.environ['LAB_PY35'])
from cortexutils.analyzer import Analyzer


def odleglosc(a, b):
    w = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, w[0] = w[0], i
        for j, y in enumerate(b, 1):
            p, w[j] = w[j], min(w[j] + 1, w[j - 1] + 1, p + (x != y))
    return w[-1]


class PodobnaDomena(Analyzer):
    def __init__(self):
        Analyzer.__init__(self)
        self.nasze = self.get_param('config.nasze', None, 'Brak listy naszych domen')
        self.zle = self.get_param('config.znane_zle', [])

    def run(self):
        if self.data_type != 'domain':
            return self.notSupported()
        d = self.get_param('data', None, 'Brak danych').strip().lower()
        blisko = min(self.nasze, key=lambda n: odleglosc(d, n))
        n = odleglosc(d, blisko)
        if d in self.nasze:
            poziom, powod = 'safe', 'nasza domena'
        elif d in self.zle:
            poziom, powod = 'malicious', 'znana z wcześniejszej sprawy'
        elif n <= 2:
            poziom, powod = 'suspicious', f'różni się od {blisko} o {n} znak(i)'
        else:
            poziom, powod = 'info', 'brak danych'
        self.report({'domena': d, 'poziom': poziom, 'powod': powod})

    def summary(self, raw):
        return {'taxonomies': [self.build_taxonomy(raw['poziom'], 'JavaQuest', 'Domena', raw['powod'])]}


if __name__ == '__main__':
    PodobnaDomena().run()
