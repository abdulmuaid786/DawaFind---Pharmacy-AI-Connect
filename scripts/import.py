"""Build a reproducible US reference sample from a local openFDA Drugs@FDA ZIP."""
import sys,json,re,zipfile,collections
from pathlib import Path
with zipfile.ZipFile(sys.argv[1]) as z:
    data=json.load(z.open(z.namelist()[0]))
date=data['meta']['last_updated']
skip=r'FENTANYL|MORPHINE|CODEINE|OXYCODONE|HYDROCODONE|GABAPENTIN|PREGABALIN|BARBITAL|BENZODIAZ|ZEPAM|ZOLAM|KETAMINE|OPIUM|AMPHETAMINE|PHENIDATE|BUPRENORPHINE|ZOLPIDEM|METHADONE|TRAMADOL|TESTOSTERONE|CANNABI|DRONABINOL|COCAINE|MODAFINIL|ZOPICLONE|TAPENTADOL|PHENTERMINE|BUTALBITAL|PSEUDOEPHEDRINE|OXYBATE|NANDROLONE|PENTAZOCINE|SODIUM FLUORIDE F|MEPERIDINE|HYDROMORPHONE|OXYMORPHONE|MEPROBAMATE|CARISOPRODOL|ZALEPLON|SUVOREXANT|DARIDOREXANT|LEMBORExANT'
pool=[]
for app in data['results']:
    code=app.get('application_number','')
    if not re.fullmatch(r'(?:ANDA|NDA)\d+',code):continue
    for p in app.get('products',[]):
        if p.get('marketing_status') not in ('Prescription','Over-the-counter') or len(p.get('active_ingredients',[]))!=1:continue
        a=p['active_ingredients'][0]
        n,g,s,f,r,num=p.get('brand_name',''),a.get('name',''),a.get('strength',''),p.get('dosage_form',''),p.get('route',''),p.get('product_number','')
        if not all(re.fullmatch(r'[A-Za-z0-9.,%()/ +\-]+',v or '') for v in [n,g,s,f,r,num]):continue
        if len(n)>35 or len(s)>28 or len(g)>46 or re.search(skip,g+' '+n,re.I): continue
        if r not in ['ORAL','TOPICAL','NASAL','OPHTHALMIC','OTIC'] or f not in ['TABLET','CAPSULE','TABLET, EXTENDED RELEASE','CAPSULE, EXTENDED RELEASE','TABLET, DELAYED RELEASE','TABLET, ORALLY DISINTEGRATING','TABLET, CHEWABLE','CAPSULE, DELAYED RELEASE','SOLUTION','CREAM','SUSPENSION','SOLUTION/DROPS','OINTMENT','GEL','LOTION','LIQUID','SPRAY','SYRUP','FOR SUSPENSION','POWDER','SPRAY, METERED']:continue
        pool.append([n.title(),g.title(),s,f.capitalize(),r.capitalize(),p['marketing_status'],code,num])
print('Candidates, product names, ingredients:',len(pool),len(set(x[0] for x in pool)),len(set(x[1] for x in pool)))
# Include common search examples, then prioritize ingredient diversity before brand diversity.
seen=set(); ingredients=set(); selected=[]
def take(row):
    if row[0] not in seen and len(selected)<1000:
        seen.add(row[0]);ingredients.add(row[1]);selected.append(row)
for name,strength in [('Ibuprofen','200MG'),('Acetaminophen','500MG'),('Loratadine','10MG'),('Amoxicillin','500MG'),('Omeprazole','20MG'),('Metformin Hydrochloride','500MG'),('Cetirizine Hydrochloride','10MG'),('Aspirin','81MG'),('Azithromycin','250MG'),('Tylenol Extra Strength','500MG'),('Advil','200MG'),('Motrin Ib','200MG'),('Zyrtec Allergy','10MG'),('Claritin','10MG'),('Glucophage','500MG'),('Lipitor','10MG'),('Nexium','20MG'),('Augmentin','500MG')]:
    choices=[r for r in pool if r[0].lower()==name.lower() and r[2]==strength]
    if choices:take(sorted(choices,key=lambda r:(r[5]!='Over-the-counter',r[3]!='Tablet',r[6]))[0])
pool.sort(key=lambda r:(r[5]!='Over-the-counter',r[0]!=r[1],len(r[0]),r[0],r[6],r[7]))
for row in pool:
    if row[1] not in ingredients:take(row)
for row in pool:take(row)
assert len(selected)==1000
selected[18:]=sorted(selected[18:])
print(date,len(selected),len(ingredients),collections.Counter(x[5] for x in selected));print(selected[:12])
Path('src/medicines.js').write_text('// U.S. FDA, Drugs@FDA. Reference fields only. See DATA.md.\nexport const updated='+json.dumps(date)+';\nexport const medicines=[\n'+',\n'.join(json.dumps(x) for x in selected)+'\n];\n')
