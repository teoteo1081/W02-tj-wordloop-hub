import json
meta=json.load(open('./out/meta.json')); urls=json.load(open('./out/urls.json'))
G=[l.strip().split('|') for l in open('./groups.txt') if l.strip()]
SEP="\n<<<TJWL_META>>>\n"
nb=[{"id":"nb_pdf_ielts","hub_id":"hub_toeic_hub","name":"IELTS","icon":"🗣️","sort":2,"parent_notebook_id":"nb_pdf","visibility":"everyone","name_en":"","name_zh":""}]
sec=[{"id":"nb_pdf_ielts_s1","notebook_id":"nb_pdf_ielts","name":"IELTS Speaking · 100 chủ đề","sort":1,"name_en":"","name_zh":""}]
pages=[];bts=[];blocks=[]
for g in G:
    n=int(g[0]); lo=(n-1)*10+1; hi=lo+9
    pid=f"nb_pdf_ielts_p{n:02d}"
    pages.append({"id":pid,"section_id":"nb_pdf_ielts_s1","name":f"{n} · {g[3]} · {lo}–{hi}","sort":n,"name_en":f"{n} · {g[2]} · {lo}–{hi}","name_zh":""})
    bts.append({"id":pid+"_bt","page_id":pid,"name":f"Topic {lo}–{hi}","sort":1,"name_en":"","name_zh":""})
    for t in range(lo,hi+1):
        m=meta[str(t)]
        body=f"IELTS Speaking · Topic {t} · {m['en']}\n\n{m['vi']} · {g[3]}\n\n"+"\n\n".join(f"Trang {i+1} · {x}" for i,x in enumerate(m['toc']))
        mt={"title":f"IELTS Speaking · Topic {t} · {m['en']}","source":"7 trang · Part 1, Part 2 cue card, Part 3, từ vựng, bài nói mẫu, bí kíp nói lưu loát","claude":True,"openReading":True,"officialUrl":urls[str(t)],"toc":m['toc']}
        blocks.append({"id":f"nb_pdf_ielts_t{t:03d}","batch_id":pid+"_bt","name":f"Topic {t} · {m['en']}","global_index":t,"sort":t-lo+1,"context_passage":body+SEP+json.dumps(mt,ensure_ascii=False),"context_passage_candidates":[]})
json.dump({"notebooks":nb,"sections":sec,"pages":pages,"batches":bts,"blocks":blocks},open('./out/rows.json','w'),ensure_ascii=False)
print(len(pages),len(blocks)); print(blocks[0]['context_passage'][:600])
