# Gera D.SV (valor de avaliação por skill) e D.RK (faixas de rank) a partir da UmaTools (GPL-3.0).
import csv,json,re,sys
U=sys.argv[1]+'/public'
rows=list(csv.DictReader(open(U+'/assets/uma_skills.csv',encoding='utf-8')))
d=json.load(open('data.json'))
idx={}
for r in rows:
    for n in [r['name'],r['localized_name'],*r['alias_name'].split('|')]:
        if n.strip(): idx.setdefault(n.strip().lower(),[]).append(r)
def num(v,alt): 
    try: return int(float(v))
    except ValueError: return alt
def fix(v,r):
    if r['skill_type'] not in('purple','violet') or v<0: return v
    o={'creeping anxiety':0,"feelin' a bit silly":-500,"you're not the boss of me!":-174,'99 problems':-174}
    n=r['name'].lower()
    return o[n] if n in o else -262 if v>=100 else -174 if v>=70 else 0 if v<=0 else -129
sv={};miss=[];amb=0
for i,s in d['S'].items():
    inh=s[0].endswith(' (herdada)')
    l=idx.get((s[4] or '').strip().lower()) or idx.get(s[0].replace(' (herdada)','').strip().lower())
    if not l: miss.append(i);continue
    pref=[r for r in l if (r['skill_type']=='ius')==inh] or l
    if len({(r['base_value'],r['affinity_role'],r['S_A']) for r in pref})>1: amb+=1
    r=pref[0]; base=fix(num(r['base_value'],0),r); role=r['affinity_role'].strip()
    if not role: sv[i]=base; continue
    a=fix(num(r['S_A'],base),r);b=fix(num(r['B_C'],a),r);c=fix(num(r['D_E_F'],b),r);g=fix(num(r['G'],c),r)
    sv[i]=[base,role,a,b,c,g]
js=open(U+'/js/rating-shared.js',encoding='utf-8').read()
blk=js[js.index('const RATING_BADGE_MINIMA = ['):]; blk=blk[:blk.index('];')]
rk=[[int(m),l] for m,l in re.findall(r"min:\s*(\d+),\s*label:\s*'([^']+)'",blk)]
d['SV']=sv;d['RK']=rk
json.dump(d,open('data.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(sv),len(miss),'ambiguos',amb,len(rk),rk[:3],rk[-1])
