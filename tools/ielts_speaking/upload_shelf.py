import json,urllib.parse,subprocess,sys
meta=json.load(open('./out/meta.json'))
G={1:"Ban than va doi song",2:"Nha khu pho thanh pho",3:"Hoc tap cong viec",4:"Cong nghe truyen thong",5:"Thien nhien moi truong",6:"An uong suc khoe the thao",7:"Du lich van hoa",8:"Nghe thuat giai tri so thich",9:"Mua sam tien bac xa hoi",10:"Con nguoi moi quan he"}
out={}
for k,m in sorted(meta.items(), key=lambda x:int(x[0])):
    g=m['group']; lo=(g-1)*10+1
    path=f"PDF file/IELTS Speaking/Nhom {g:02d} - Topic {lo}-{lo+9} {G[g]}/{m['file']}"
    url="https://tj-shelf.tj-wordloop.workers.dev/file/"+urllib.parse.quote(path)
    r=subprocess.run(['curl','-s','-X','PUT','-H','content-type: application/pdf','--data-binary','@./out/'+m['file'],url],capture_output=True,text=True)
    if '"ok":true' not in r.stdout: print('FAIL',k,r.stdout); sys.exit(1)
    out[k]=url
json.dump(out,open('./out/urls.json','w'),indent=1)
print('uploaded',len(out))
