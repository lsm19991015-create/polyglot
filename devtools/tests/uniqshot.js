const login=require('./login.js');
(async()=>{const {b,p,go}=await login();
for(const [r,f] of [['#courses/N5','u-n5.png'],['#studio/ko/courses','u-studio-ko.png'],['#ja','u-hub-ja.png'],['#book/ja/N4','u-book-n4.png'],['#lesson/N5/3','u-lesson.png']]){await go(r,2200);await p.screenshot({path:f,fullPage:true});}
await b.close();})();
