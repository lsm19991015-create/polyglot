/* node merge.cjs N : joins part-eN-listen + part-eN-read into lt/en/F/eN.json (refuses to overwrite) */
const fs=require("fs"),n=Number(process.argv[2]),D=__dirname+"/",out="/home/user/polyglot/lt/en/F/e"+n+".json";
if(fs.existsSync(out))throw Error(out+" exists");
const g=p=>JSON.parse(fs.readFileSync(D+`part-e${n}-${p}.json`)).section;
fs.writeFileSync(out,JSON.stringify({n,sections:[g("listen"),g("read")]},null,1)+"\n");console.log("ok",out);
