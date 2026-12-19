const fs=require('fs');eval(fs.readFileSync('lex.js','utf8')+fs.readFileSync('x31.js','utf8'));
for(const s of ['1 + 2 * 3','(1 + 2) * 3','8 - 3 - 2','2 ^ 3 ^ 2','a / b / c','-2 ^ 2','--x','2 * -3','(1 + 2','1 +\n  * 2','1 2','3 # 4','3.25 * rate_2'])console.log(JSON.stringify(s),'=>',JSON.stringify(parse(s)));
