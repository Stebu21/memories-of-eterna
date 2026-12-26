# fai.py nomi... : scolpisce le creature chieste
import sys,os,importlib
import bestie; C=dict(bestie.C)
for m in('bestie2','bestie3','bestie4'):
    if os.path.exists(m+'.py'): importlib.import_module(m).registra(C)
if len(sys.argv)<2: print(*C)
for n in sys.argv[1:]: C[n]()
