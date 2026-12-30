#!/usr/bin/env python3
"""Atualiza e confere o data.json do Dream Uma.

  python3 atualizar.py --umatools PASTA --umadb PASTA [--fotos ../fotos] [--gravar]

O jeito mais simples de rodar tudo é o semana.sh.

Liga tudo pelo ID do jogo, nunca pelo nome (há skills diferentes com o mesmo nome).
Sem --gravar só compara. Sai com código 1 se sobrar algum erro.
Fontes: UmaTools (daftuyda, GPL-3.0) e umamusumedb (shiyuzi-ship-it).
"""
import argparse,json,os,re,sys
from collections import defaultdict,Counter
H=os.path.dirname(os.path.abspath(__file__))
ap=argparse.ArgumentParser();ap.add_argument('--umatools',required=True);ap.add_argument('--umadb',required=True)
ap.add_argument('--dados',default=H+'/data.json');ap.add_argument('--gravar',action='store_true');ap.add_argument('--fotos',help='pasta fotos/ do repositório: traz as imagens que faltam');a=ap.parse_args()
if a.fotos:a.fotos=a.fotos.rstrip('/')
rd=lambda p:json.load(open(p,encoding='utf-8'))
T=lambda f:rd(a.umatools+'/public/assets/'+f);B=lambda f:rd(a.umadb+'/public/data/'+f)
D=rd(a.dados);ex=rd(H+'/complementos.json') if os.path.exists(H+'/complementos.json') else {}
ST=['Speed','Stamina','Power','Guts','Wit'];KS=['speed','stamina','power','guts','wisdom']
KEY={1:'friendship_bonus',2:'motivation_bonus',3:'speed_bonus',4:'stamina_bonus',5:'power_bonus',6:'guts_bonus',7:'wisdom_bonus',8:'training_bonus',9:'initial_speed',10:'initial_stamina',11:'initial_power',12:'initial_guts',13:'initial_wisdom',14:'initial_bond',15:'race_bonus',16:'fan_bonus',17:'hint_levels',18:'hint_frequency',19:'specialty_priority',25:'event_recovery',26:'event_effectiveness',27:'failure_protection',28:'energy_cost_reduction',30:'skill_point_bonus',31:'wisdom_friendship_recovery'}
erros,avisos,mud,novos=[],[],defaultdict(list),defaultdict(list)
gc,jc=T('master/global-core.json'),T('master/jp-core.json');SA=T('skills_all.json');UD={int(u['UmaId']):u for u in T('uma_data.json')};CD={int(c['SupportId']):c for c in T('support_hints.json')}
GN={s['id']:s['name'] for s in gc['skills']};bu={c['card_id']:c for c in B('characters.json')};bc={c['support_id']:c for c in B('supportCards.json')}

# --- skills
def tags(gr,extra=()):
    e={f['type'] for x in gr for f in x.get('effects',[])};c=' '.join(x.get('condition','')+' '+x.get('precondition','') for x in gr)
    t=[n for n,k in [('Velocidade',{22,27}),('Aceleração',{31}),('Recuperação',{9}),('Passiva',{1,2,3,4,5})] if e&k]
    if any(f.get('value',0)<0 for x in gr for f in x.get('effects',[])):t.append('Debuff')
    for key,names in [('running_style',['Front','Pace','Late','End']),('distance_type',['Sprint','Mile','Medium','Long']),('ground_type',['Turf','Dirt'])]:
        t+=[names[int(n)-1] for n in sorted(set(re.findall(key+r'==(\d)',c))) if 0<int(n)<=len(names)]
    return t
form=lambda gr:[None,[[x.get('base_time',0),x.get('precondition',''),x.get('condition',''),[[e['type'],e.get('value',0),e.get('target',1)] for e in x['effects']],x.get('cd',0)] for x in gr]]
S,F={},{}
for s in SA:
    i=s['id'];g=s.get('gene_version') or {};nm=GN.get(i) or s.get('name_en') or s.get('enname');en=(s.get('loc') or {}).get('en') or {};gr=(en.get('condition_groups') if i in GN else None) or s.get('condition_groups') or [] # a versão Global pode ter fórmula diferente
    S[i]=[nm,s.get('cost') or 0,s.get('rarity',1),int(i in GN),s.get('jpname',''),[],s.get('sce_e',[]),s.get('char',[]),g.get('id',0),s.get('endesc',''),tags(gr),s.get('iconid',0)]
    if gr:F[i]=form(gr)
    if g:
        gg=((en.get('gene_version') or {}).get('condition_groups') if g['id'] in GN else None) or g.get('condition_groups') or [];e=tags(gg)[:3]
        S[g['id']]=[(GN.get(g['id']) or g.get('name_en') or nm)+' (herdada)',g.get('cost',200),1,int(g['id'] in GN),'',[],[],[],0,g.get('desc_en') or s.get('endesc',''),[x for x in e if x in('Velocidade','Aceleração','Recuperação')]+[x for x in S[i][10] if x not in('Velocidade','Aceleração','Recuperação')],g.get('iconid',s.get('iconid',0))]
        if gg:F[g['id']]=form(gg)

# --- support cards: dicas e skills de evento pelo ID
ev=defaultdict(list)
for s in SA:
    for l in s.get('sup_e',[]):
        for c in l:ev[c].append(s['id'])
C={}
for i,c in CD.items():
    b=bc.get(i);old=next((x for x in D['C'] if x[0]==i),None);rar=c['SupportRarity'];caps=dict(R=40,SR=45,SSR=50)
    lv=[1]+list(range(5,55,5));want=[1]+([20] if rar=='R' else [])+list(range(25,caps[rar]+1,5));fx={}
    for e in c['SupportEffects']:
        k=KEY.get(e['id'])
        if not k:avisos.append(f"card {i}: efeito {e['id']} ({e['name']}) sem nome no site");continue
        fx[k]={f'lv{n}':e['values'][lv.index(n)] for n in want if lv.index(n)<len(e['values'])}
    u=c.get('SupportUnique')
    # o efeito único já vem somado nos níveis em que está ativo; amizade, proteção contra falha e custo de energia multiplicam
    for e in (u or {}).get('effects',[]):
        k=KEY.get(e['id']);v=e.get('value',0)
        if not k:continue
        f=fx.setdefault(k,{f'lv{n}':0 for n in want})
        for n in want:
            if n>=u.get('level',0):f[f'lv{n}']=round(((1+f[f'lv{n}']/100)*(1+v/100)-1)*100,2) if k in('friendship_bonus','failure_protection','energy_cost_reduction') and f[f'lv{n}'] else f[f'lv{n}']+v
    top=lambda k:max(fx.get(k,{}).values(),default=0);x=ex.get('cards',{}).get(str(i),{})
    name=f"{b['character']} [{b['title_en']}] {rar}".replace(' [] ',' ').replace(' [None] ',' ') if b else c['SupportName'].replace(f' ({rar})',f' {rar}')
    jp=b['name_jp'] if b else x.get('jp') or c['SupportNameJP'].replace(f' ({rar})','')
    typ={'wit':'wisdom'}.get(c['SupportType'].lower(),c['SupportType'].lower())
    C[i]=[i,name,rar,typ,int(c['SupportServer']=='global'),[int(h['SkillId']) for h in c['SupportHints'] if str(h.get('SkillId') or '').isdigit()],top('hint_levels'),[top('initial_'+k) for k in KS],sorted(ev[i]),fx,jp,[u.get('level',0),[[KEY.get(e['id'],''),e.get('value',0)] for e in u['effects']]] if u else None]

# --- umas: skills iniciais e de despertar pelo ID e pelo nível exigido
uniq={c:s['id'] for s in sorted(SA,key=lambda s:-s.get('rarity',1)) if s.get('rarity') in(3,4,5) for c in s.get('char',[])};U={}
for i,u in UD.items():
    b=bu.get(i);l=gc['career_card_skills'].get(str(i)) or jc['career_card_skills'].get(str(i))
    if l:inn=[x['skill_id'] for x in l if x['need_rank']==0];aw=[x['skill_id'] for x in l if x['need_rank']]
    else:
        m=ex.get('umas',{}).get(str(i),{});inn,aw=m.get('iniciais',[]),m.get('despertar',[])
        full={s['id'] for s in SA if i in s.get('char',[]) and s.get('rarity') in(1,2)}
        if set(inn+aw)!=full:erros.append(f'uma {i} {u["UmaName"]}: separar iniciais e despertar em complementos.json: {sorted(full)}')
    a_=u['UmaAptitudes'];bs={k[0]:[v[n] for n in ST] for k,v in u['UmaBaseStats'].items()}
    old=next((x for x in D['U'] if x[0]==i),None)
    if old:bs={**old[15],**bs}
    low=min(bs)
    U[i]=[i,b['base_name_en'] if b else u['UmaName'],u['UmaNickname'],int(u['UmaServer']=='global'),bs.get('5') or bs[max(bs)],[u['UmaStatBonuses'].get(n,0) for n in ST],[list(a_['Surface'].values()),list(a_['Distance'].values()),list(a_['Strategy'].values())],inn+aw,b['name_jp'] if b else f"{u['UmaNameJP']}（{u['UmaNicknameJP']}）",bs[low],S[uniq[i]][0] if i in uniq else '',inn,aw,[],[x['ObjectiveName'] for x in u.get('UmaObjectives',[])],bs]
    if len(set(inn+aw))!=len(inn+aw):erros.append(f'uma {i}: skill repetida')
    if i not in uniq:erros.append(f'uma {i}: sem skill única')

# --- evoluções
E={}
for s in SA:
    for x in s.get('evo') or []:
        for y in x.get('evos',[]):E[y]=[s['id'],x.get('card_id',0)]
for c in (jc,gc):
    for card,l in c['career_card_skills'].items():
        for x in l:
            for e in x.get('evolutions',[]):E[e['skill_id']]=[x['skill_id'],int(card)]
    for e in c.get('other_evolutions') or []:
        if isinstance(e,dict):E.setdefault(e['skill_id'],[e['parent_id'],0])
EVO={k:v for k,v in E.items() if k in S and S[k][2]==6}

# --- eventos das umas
OPT={'Top Option':'1','Middle Option':'2','Bottom Option':'3','Option 3':'3','':'1'}
def txt(v):
    v=v.replace('\n',', ').replace('lo_s ','Bond ')if False else v.replace('\n',', ')
    for p,q in (('Skill Pts','Skill points'),('Energy','Energia'),('Mood','Humor'),('Bond','Vínculo'),('bond','Vínculo')):v=v.replace(p,q)
    return re.sub(r'([^,]+?) hint \+(\d+)',lambda m:f' Dica: {m[1].strip()} +{m[2]}',v).replace(',  ',', ').strip()
def evs(l):
    out={}
    for x in l:
        o=out.setdefault(x['EventName'],{})
        for k,v in x['EventOptions'].items():o[OPT.get(k,k)]=txt(v)
    return [[n,'',[[str(i+1),[o[k]]] for i,k in enumerate(sorted(o))]] for n,o in out.items()]
EV={f'U{i}':evs(u['UmaEvents']) for i,u in UD.items() if u.get('UmaEvents')};GEN=evs(T('career.json'))
RR={}
for r in T('races.json'):RR[(r['name_en'],r['course_id'])]=[r['name_en'],r['course_id'],r['venue'],r['distance'],r['terrain'],r['season'],r.get('entries',16)]
RR=sorted(RR.values())

# --- datas de lançamento: [Japão, Global]
DT={}
for l,b_,g in ((U,bu,3),(C,bc,4)):
    for i,x in l.items():
        b=b_.get(i) or {};m=ex.get('lancamento',{}).get(str(i),['',''])
        DT[i]=[b.get('release_date_jp') or m[0],b.get('release_date_global') or m[1]]
        if not re.fullmatch(r'\d{4}-\d\d-\d\d',DT[i][0]):erros.append(f'{i} {x[1]}: sem data de lançamento no Japão (ponha em complementos.json, em lancamento)')
        if x[g] and not DT[i][1]:erros.append(f'{i} {x[1]}: está no Global sem data de lançamento')
        if not x[g] and DT[i][1]:DT[i][1]=''

# --- compara com o que está no site
CS=['nome','custo','raridade','global','nome jp','','cenários','umas','herdada','descrição','tags','ícone'];CU=['id','nome','roupa','global','status 5★','bônus','aptidões','skills','nome jp','status iniciais','única','iniciais','despertar','','objetivos','status por estrela'];CC=['id','nome','raridade','tipo','global','dicas','nível de dica','status iniciais','skills de evento','efeitos','nome jp','efeito único']
norm=lambda x:sorted(x) if isinstance(x,list) and x and all(isinstance(z,(int,str)) for z in x) else x
def cmp_(tipo,old,new,cols,semordem):
    for i,n in new.items():
        o=old.get(i)
        if o is None:novos[tipo].append(f'{i} {n[1] if tipo!="skill" else n[0]}');continue
        for k,c in enumerate(cols):
            if c and (norm(o[k])!=norm(n[k]) if k in semordem else o[k]!=n[k]):mud[f'{tipo}: {c}'].append((i,n[1] if tipo!='skill' else n[0],o[k],n[k]))
    for i in old.keys()-new.keys():erros.append(f'{tipo} {i} está no site e sumiu da fonte')
cmp_('skill',{int(k):v for k,v in D['S'].items()},S,CS,{6,7,10});cmp_('uma',{u[0]:u for u in D['U']},U,CU,{7,11});cmp_('card',{c[0]:c for c in D['C']},C,CC,{5,8})
def dic(nome,old,new):
    old={str(k):v for k,v in old.items()}
    for k,v in new.items():
        if str(k) not in old:novos[nome].append(str(k))
        elif old[str(k)]!=v:mud[nome].append((k,'',old[str(k)],v))
    for k in old.keys()-{str(x) for x in new}:mud[nome+' (só no site)'].append((k,'',old[k],None))
dic('evolução',D['EVO'],EVO);dic('evento de uma',D['EV'],EV)
dic('lançamento',D.get('DT',{}),DT)
if D['GEN']!=GEN:mud['eventos comuns'].append((0,'',D['GEN'],GEN))
if D['R']!=RR:mud['corridas'].append((0,'',len(D['R']),len(RR)))
# --- fórmulas: valem os dados extraídos do próprio jogo (Global para skills do Global, JP para as outras)
M={x['id']:x for x in T('master/jp.json')['skills']};MG={x['id']:x for x in T('master/global.json')['skills']}
def master(m):
    o=[]
    for n in (1,2,3):
        c=m.get(f'condition_{n}')
        ef=[[m[f'ability_type_{n}_{k}'],m[f'float_ability_value_{n}_{k}'],m[f'target_type_{n}_{k}']] for k in (1,2,3) if m.get(f'ability_type_{n}_{k}')]
        cd=m.get(f'float_cooldown_time_{n}',0)
        if c and ef:o.append([m[f'float_ability_time_{n}'],m.get(f'precondition_{n}') or '',c,ef,0 if cd>=5000000 else cd])
    return o
def nc(c):
    o=[]
    for t in c.replace(' ','').split('@'):
        t=set(t.split('&'))
        if {'is_finalcorner==1','corner==0'}<=t:t=t-{'is_finalcorner==1','corner==0'}|{'is_last_straight==1'}
        o.append('&'.join(sorted(t)))
    return sorted(o)
def mesma(x,y):return len(x)==len(y) and all(p[0]==q[0] and nc(p[1])==nc(q[1]) and nc(p[2])==nc(q[2]) and sorted(e[:2] for e in p[3])==sorted(e[:2] for e in q[3]) for p,q in zip(x,y))
def adapta(i,m,old,new):
    """mantém as adaptações de propósito do uma-skill-tools: bônus de 20% das skills de cenário, custo de HP sorteado e pista fechada"""
    if not old or len(old)!=len(new):return new
    r=[]
    for n,(p,q) in enumerate(zip(old,new),1):
        q=list(q)
        if [e[0] for e in p[3]]==[e[0] for e in q[3]]:
            raz={round(x[1]/y[1],3) for x,y in zip(p[3],q[3]) if y[1]}
            if raz=={1.2} or any(m.get(f'ability_value_usage_{n}_{k}') in (8,9) for k in (1,2,3)):q[3]=p[3]
        if 'is_tight_track' in p[2] and q[2].startswith('track_id'):q[2]=p[2]
        r.append(q)
    return r
fo={int(k):v for k,v in D['F'].items()};FF={}
par={v[8]:i for i,v in S.items() if v[8]}
for i in S:
    m=(MG if S[i][3] else M).get(i);old=fo.get(i);f=master(m) if m else []
    if f:
        f=adapta(i,m,old and old[1],f);w=int(m['activate_lot']==1)
        if old and mesma(old[1],f):f=old[1]
        FF[i]=[w,f]
        if i in F and not mesma(F[i][1],f) and S[i][3]==0:avisos.append(f'fórmula {i} {S[i][0]}: UmaTools e dados do jogo diferem')
    elif old:FF[i]=[1 if i in par and old[0] is None else old[0],old[1]]
    elif i in F:FF[i]=[int(i in par or S[i][2] in (1,2,6)),F[i][1]]
dic('fórmula',D['F'],FF)

# --- traduções e integridade
PT={int(k):v for k,v in D['PT'].items()}
for i,s in S.items():
    if i in PT and i in {int(k) for k in D['S']} and D['S'][str(i)][9]!=s[9]:avisos.append(f'skill {i} {s[0]}: descrição em inglês mudou, revisar o português')
    if s[9] and i not in PT or str(i) in ex.get('pt',{}):
        if ex.get('pt',{}).get(str(i)):PT[i]=ex['pt'][str(i)]
        else:erros.append(f'skill {i} {s[0]}: falta a descrição em português ({s[9]})')
for u in U.values():
    for i in u[7]:
        if i not in S:erros.append(f'uma {u[0]}: skill {i} não existe')
    if len(u[11])!=3 or len(u[12])!=4:erros.append(f'uma {u[0]} {u[1]}: esperava 3 iniciais e 4 de despertar, veio {len(u[11])} e {len(u[12])}')
    if str(u[0]//100) not in D['AFF']['m']:erros.append(f'uma {u[0]} {u[1]}: personagem sem dados de afinidade')
for c in C.values():
    for i in c[5]+c[8]:
        if i not in S:erros.append(f'card {c[0]}: skill {i} não existe')
    if not c[9]:erros.append(f'card {c[0]}: sem efeitos')
for i,s in S.items():
    if not s[0]:erros.append(f'skill {i} sem nome')
if a.fotos:
    import csv,glob,shutil
    limpo=lambda t:re.sub(r'\s+',' ',re.sub(r'[\\/:*?"<>|\[\]]+',' ',str(t))).strip()[:90]
    tem=lambda d,i:glob.glob(f'{a.fotos}/{d}/{i} - *.webp')+glob.glob(f'{a.fotos}/{d}/{i}.webp')
    linhas=[]
    for d,pu,pb,l,nome in (('cavalas','character_thumbs','characters',U,lambda x:f'{x[1]} - {x[2]}'),('support-cards','support_thumbs','cards',C,lambda x:x[1])):
        for i,x in l.items():
            if tem(d,i):continue
            f=f'{a.umadb}/public/img/{pb}/{i}.webp';g=glob.glob(f'{a.umatools}/public/assets/{pu}/{i}-*.png');out=f'{i} - {limpo(nome(x))}.webp'
            if not os.path.exists(f) and not g:erros.append(f'{d} {i} {x[1]}: sem imagem nas fontes');continue
            novos['imagem'].append(out)
            if a.gravar:
                if os.path.exists(f):shutil.copy(f,f'{a.fotos}/{d}/{out}')
                else:
                    from PIL import Image
                    Image.open(g[0]).convert('RGBA').save(f'{a.fotos}/{d}/{out}','WEBP',quality=90)
                linhas.append([d,i,out,nome(x)])
    ic={v[11] for v in S.values() if v[11]}
    for i in sorted(ic):
        if not tem('icones-de-skill',i):
            f=f'{a.umadb}/public/img/skills/{i}.webp'
            if os.path.exists(f):
                novos['ícone'].append(str(i))
                if a.gravar:shutil.copy(f,f'{a.fotos}/icones-de-skill/{i}.webp');linhas.append(['icones-de-skill',i,f'{i}.webp',''])
            else:avisos.append(f'ícone de skill {i} não existe nas fontes')
    if linhas:
        with open(a.fotos+'/indice.csv','a',newline='',encoding='utf-8') as f:csv.writer(f,delimiter=';').writerows(linhas)
if a.gravar:
    ordem=lambda antes,novo:{**{k:novo[k] for k in antes if k in novo},**novo}
    D['S']=ordem([int(k) for k in D['S']],S);D['U']=list(ordem([u[0] for u in D['U']],U).values());D['C']=list(ordem([c[0] for c in D['C']],C).values())
    D['EVO']=ordem([int(k) for k in D['EVO']],EVO);D['EV']=ordem(list(D['EV']),EV);D['GEN']=GEN;D['DT']=DT;D['R']=RR;D['F']=ordem([int(k) for k in D['F']],FF);D['PT']=ordem([int(k) for k in D['PT']],PT)
    json.dump(D,open(a.dados,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('TOTAIS',len(U),'umas',len(C),'cards',len(S),'skills | Global',sum(x[3] for x in U.values()),sum(x[4] for x in C.values()),sum(x[3] for x in S.values()))
print('NOVOS');[print(' ',k,len(v),v[:25]) for k,v in novos.items()]
print('MUDANÇAS');[print(' ',k,len(v),*(f'\n      {str(x)[:260]}' for x in v[:3])) for k,v in mud.items()]
print('AVISOS',len(avisos),avisos[:30]);print('ERROS',len(erros));[print('  -',e) for e in erros]
sys.exit(1 if erros else 0)
