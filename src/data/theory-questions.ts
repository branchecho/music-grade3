import type {Question,Score,Option} from '../types';
import {rules} from './knowledge';
import {interval,chord,tokens} from '../theory';
const S=(notes:string,more:Partial<Score>={}):Score=>({notes,...more});
const O=(v:string|Score):Option=>typeof v==='string'?{text:v}:{score:v};
const H=(notes:string,more:Partial<Score>={})=>S(notes.split(' ').map(x=>x.includes(':')?x:x+':w').join(' '),more);
const I=(a:string,b:string)=>H(a+'+'+b);
const C=(a:string,b:string,c:string)=>H(a+'+'+b+'+'+c);
const seq=(s:string,more:Partial<Score>={})=>H(s,more);
const keys=['B B D B A B A D A C','C D D A B C A D C B','D A C B A D C C B D','B D C B A D A B A C','A D B B D A A B D D','A D B A D D B D C A','D A B D C A B D B C','C A D D A B C A B D','B A A C D B D C D A','A C A B B B D A A C'].map(s=>s.split(' ').map(x=>'ABCD'.indexOf(x)));
export const theoryQuestions:Question[]=[];
function add(set:number,n:number,k:string,stem:string,opts:(string|Score)[],steps:string[],score?:Score,more:Partial<Question>={}){
 const options=opts.map(O),answer=keys[set-1][n-1];
 const reasons=options.map((o,i)=>{
  if(o.score){const t=tokens(o.score.notes);if(t.length===1&&t[0].split(':')[0].includes('+')){const ns=t[0].split(':')[0].split('+');if(ns.length===2){const r=interval(ns[0],ns[1]);return `${ns.join('—')}先数音名是${r.degree}度，再数有${r.semitones}个半音，是${r.name}。${i===answer?'满足本题条件。':'与题干要求不符。'}`;}if(ns.length===3)return `${ns.join('—')}：下方${interval(ns[0],ns[1]).name}，上方${interval(ns[1],ns[2]).name}，构成${chord(ns)}。${i===answer?'符合题意。':'不符合题意。'}`;}}
  return i===answer?steps.join('；'):`本项${o.text?'“'+o.text+'”':''}不符合本题条件。${steps.join('；')}`;
 });
 theoryQuestions.push({question_id:`TH-${set}-${n}`,knowledge_id:'TH-'+k,template_id:k+'-'+(score?'stem-score':options.some(o=>o.score)?'score-options':'text'),semantic_fingerprint:`source-${set}-${n}`,difficulty:options.some(o=>o.score)||score?2:1,source_reference:`青音文化《考级模拟试卷（三级）》第${set}套·基本乐理第${n}题（印刷第${2+7*(set-1)+(n>(set===3?7:set===5?6:set===6?7:set===7?7:set===8?7:set===9?6:set===10?6:6)?1:0)}页）；第${set}套参考答案图`,module:'theory',stem,options,answer,score,rule:rules[k].rule,steps,reasons,confusion:k==='interval'?'半音数相同不一定是同一种音程，必须同时数音名。':k==='pentatonic'?'主音不一定是宫音；音阶第一个音也不一定是宫音。':k==='rhythm'?'符杠分组和总时值是两项要求；休止符也要算。':'先按题目要求找类别，再逐项核对，不只凭外形猜。',mnemonic:rules[k].mnemonic,status:'verified',set,number:n,...more});
}
const pending=(issue:string):Partial<Question>=>({status:'pending',issue});
// Original questions only; no rule-generated additions. Unsupported source marks stay quarantined.
add(1,1,'rhythm','下面的选项中，____的时值等于1个四分音符的时值。',[],['原题连音符的分组记号需要逐个确认。'],undefined,pending('A项多个独立3记号的原始分组尚未确认，暂不评分。'));
add(1,2,'rhythm','五线谱中这组音符的时值等于下面的选项中____音符的时值。',[S('B4:w'),S('B4:w B4:h',{ties:[[0,1]]}),S('B4:w B4:q',{ties:[[0,1]]}),S('B4:w B4:w',{ties:[[0,1]]})],['将同音连线各音时值相加。原题谱例时值待高分辨率复核。'],S('B4:h B4:q B4:8. B4:16 B4:8 B4:32 B4:32 B4:32 B4:32',{ties:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]}),pending('谱例总时值与参考答案B的6拍暂不一致，隔离，不能强行采用答案。'));
add(1,3,'notation','下面的谱例中，con 8 的意思是____。',['移高八度演奏','移低八度演奏','向下重复八度演奏','向上重复八度演奏'],['con 8写在谱上方，要求在原音上方同时加一个八度。','普通8虚线是移高演奏；con表示带上原音一起演奏。'],S('C4:q D4:q E4:q G4:q',{ottava:'con 8'}));
add(1,4,'interval','以C音为冠音构建1个纯四度音程，下面的选项中正确的是____。',[I('B4','E5'),I('G4','C5'),I('E4','B4'),I('B4','E5')],['冠音是上面的C。向下数C、B、A、G共4个音名。','G到C有5个半音，所以G—C是纯四度。'],undefined,{check:{type:'interval',target:'纯四度'},...pending('A与D的原谱细微位置需要复核；暂不纳入，避免错录干扰项。')});
add(1,5,'chord','下面的选项中，____是a和声小调中的第V级和弦。',[C('E4','G#4','B4'),C('E4','G4','B4'),C('A4','C5','E5'),C('A4','C#5','E5')],['a自然小调是A B C D E F G，和声小调把G升成G#。','V级根音是E，再取G#和B；下方4半音，上方3半音，是大三和弦。']);
add(1,6,'interval','在D音上向上构建1个大七度音程，下面的选项中正确的是____。',[I('D4','C5'),I('D4','C#5'),I('D4','Cb5'),I('D#4','C#5')],['从D数到C，D E F G A B C是七度。','D到C是10半音，小七度；把C升高半音为C#，得到11半音的大七度。']);
add(1,7,'pentatonic','下面的选项中，____是D商调音阶中的角音。',[H('E4'),H('G4'),H('F4'),H('D4')],['D是商音，向前找宫音C。','C大调按全全半全全全半是C D E F G A B。取1、2、3、5、6级得到C D E G A，角音是E。']);
add(1,8,'chord','减三和弦的根音到三音、三音到五音的关系分别为____。',['大三度、大三度','大三度、小三度','小三度、大三度','小三度、小三度'],['减三和弦由两个小三度叠置。','每个小三度3半音，根到五音一共6半音，是减五度。']);
add(1,9,'mode','F大调的关系小调是____。',['d小调','f小调','a小调','c小调'],['关系大小调的调号相同。','F大调有降B，第VI级是D，因此关系小调是d小调，也用降B。']);
add(1,10,'interval','下面的选项中，____音程是和声小调的特性音程。',['大二度','小二度','增二度','减二度'],['和声小调升高自然小调第VII级。','例如a小调中F到G#：音名F G为二度，距离3半音，是增二度。']);
add(2,1,'interval','下面的选项中，____是增四度音程。',[I('B4','F5'),I('C4','F4'),I('F4','B4'),I('G4','C5')],['F G A B，音名数出四度。','F到B有6半音，比纯四度的5半音多一个，是增四度；B到F则是减五度。']);
add(2,2,'notation','音域一般分为高音、中音、低音三个音区。中音区在钢琴琴键的划分上包括____的音。',['小字一组、小字二组、小字三组','大字组、小字组、小字一组','大字一组、大字组、小字组','小字组、小字一组、小字二组'],['按本套模拟卷的音区划分，中音区包含小字组、小字一组、小字二组。','“组”是音高分组，不是只包含C、D等某一个音名。']);
add(2,3,'chord','下面的选项中，____是增三和弦。',[C('A4','C5','Eb5'),C('C5','Eb5','G5'),C('D#4','F#4','A4'),C('D4','F#4','A#4')],['增三和弦要两个大三度。','D到F#4半音，F#到A#4半音，所以D F# A#为增三和弦。']);
add(2,4,'mode','下面的谱例中，调号所对应的关系大小调是____。',['F大调和d小调','G大调和e小调','F大调和e小调','G大调和d小调'],['一个降号降B对应F大调。','F大调第VI级是D，关系小调是d小调。'],S('',{key:'F'}));
add(2,5,'interval','下面的选项中，____是以E音为冠音的大三度音程。',[I('D4','F#4'),I('C4','E4'),I('C5','E5'),I('C#4','E4')],['冠音是上音E，往下按三度数到C。','C到E4半音，符合大三度。'],undefined,pending('B/C原谱八度及音名位置待再核对，暂不以推测的音符评分。'));
add(2,6,'chord','以F音为三和弦的三音构建小三和弦，下面的选项中正确的是____。',[C('D4','F4','Ab4'),C('C4','E4','G4'),C('D4','F4','A4'),C('F4','A4','C5')],['F是中间的三音，不是根音。','小三和弦下方是小三度。F往下3半音到D，F往上4半音到A，所以D F A。']);
add(2,7,'notation','下面的选项中，____乐谱中的音符要移高八度演奏。',[S('G3:8 C4:8 E4:8 G4:8 C5:q',{ottava:'8上'}),S('G3:8 C4:8 E4:8 G4:8 C5:q',{ottava:'8 8 8 8 8'}),S('G3:8 C4:8 E4:8 G4:8 C5:q',{ottava:'8下'}),S('G3:8 C4:8 E4:8 G4:8 C5:q',{ottava:'con 8'})],['谱上方的8加虚线是移高八度。','下方的8是移低；con 8要加原音一起演奏。']);
add(2,8,'terms','下面的音乐术语中，____是速度术语。',['poco a poco crescendo','piano','forte','Largo'],['Largo属于速度术语，意思是广板。','crescendo渐强，piano弱，forte强，都是力度含义。'],undefined,{reasons:['poco a poco crescendo是逐渐渐强，改变力度。','piano是弱，属于力度。','forte是强，属于力度。','Largo是广板，属于速度术语。']});
add(2,9,'interval','下面的选项中，对音程的性质判断正确的是____。',[I('F4','A4'),I('C4','E4'),I('Ab4','Eb5'),I('F4','B4')],['要将每幅谱与原题附在下方的音程名称比较。'],undefined,pending('原题每个谱下的文字判断尚未与全部谱面逐一完成复核。'));
add(2,10,'pentatonic','下面的选项中，____是G徵五声调式音阶。',[seq('G4 A4 B4 C5 D5 E5'),seq('G4 A4 C5 D5 E5 G5'),seq('G4 A4 B4 D5 E5 G5')],['G作徵音，则宫音为C。','C大调取1、2、3、5、6级为C D E G A；从G开始排列是G A C D E G。']);
add(3,1,'mode','下面的选项中，____是对调式中7个音级名称的正确描述。',['I主音；II下中音；III中音；IV下属音；V属音；VI上主音；VII导音','I主音；II上主音；III属音；IV下属音；V中音；VI下中音；VII导音','I主音；II导音；III上主音；IV下属音；V属音；VI下中音；VII中音','I主音；II上主音；III中音；IV下属音；V属音；VI下中音；VII导音'],['按I到VII依次是主音、上主音、中音、下属音、属音、下中音、导音。','逐个看II、III、VI、VII是否互换，D项全部正确。']);
add(3,2,'chord','以A音为根音构建大三和弦，下面的选项中正确的是____。',[C('A4','C#5','E5'),C('F4','A4','C5'),C('A4','C5','E5'),C('B4','D5','F5')],['A到C#是大三度4半音，C#到E是小三度3半音。','A C# E符合大三和弦的4+3结构。']);
add(3,3,'interval','五线谱中的这个音程是____音程。',['大六度','增六度','小六度','大六度'],['从A数到F：A B C D E F是六度。','A到F有8个半音，是小六度。原题A和D的重复干扰项按原样保留。'],I('A4','F5'));
add(3,4,'chord','下面的选项中，____是以B音为五音构建的大三和弦的三音。',[H('Bb3'),H('G#4'),H('B3'),H('D4')],['五音B往下纯五度找到根音E。','E大三和弦为E G# B，三音是G#。']);
add(3,5,'chord','下面的选项中，____是增三和弦。',[C('Ab4','C5','E5'),C('C5','E5','G#5'),C('F4','Ab4','C5'),C('G4','B4','D5')],['增三和弦需要4+4半音。'],undefined,pending('A/B两组转录音符均为增三，需重查原谱B的升号位置；不发布多解题。'));
add(3,6,'terms','下面的选项中，____是力度术语f的意大利文的完整拼写。',['fortissimo','mezzo forte','piano','forte'],['f表示强，完整意大利文是forte。','ff才是fortissimo很强；mf是mezzo forte中强；p是piano弱。'],undefined,{reasons:['fortissimo是ff，很强。','mezzo forte是mf，中强。','piano是p，弱。','forte是f，强。']});
add(3,7,'rhythm','下面的选项中，记谱错误的是____。',[],['原卷的符杠分组必须逐条保留，不能自动改成正确分组。'],undefined,pending('四组符杠的原始分组转录待审，避免VexFlow自动分组改变考点。'));
add(3,8,'mode','为C大调音阶中的音符标注级数，下面的选项中正确的是____。',['III；II；V；VI；IV；VII；I','III；II；VI；VII；V；I；IV','II；I；V；VI；IV；VII；III','II；I；VI；VII；V；III；V'],['C大调C D E F G A B分别为I II III IV V VI VII。','谱例为D C G A F B E，对应II I V VI IV VII III。'],seq('D4 C4 G4 A4 F4 B4 E4'));
add(3,9,'mode','在自然大调音阶中，第I、IV、V级音分别是调式音级中的____。',['主音、属音、导音','主音、下属音、属音','主音、属音、下属音'],['I级叫主音，IV级叫下属音，V级叫属音。','VII级才叫导音，不要把V和VII混淆。']);
add(3,10,'chord','在增三和弦中，根音到三音、三音到五音的关系分别是____。',['大三度、小三度','小三度、大三度','小三度、小三度','大三度、大三度'],['增三和弦由两个大三度叠置，都是4半音。','大加小是大三，小加大是小三，两小三是减三。']);
add(4,1,'chord','下面的选项中，____是大三和弦。',[C('E4','G#4','B4'),C('Ab4','C5','Eb5'),C('Eb4','G4','Bb4'),C('D4','F4','A4')],['大三和弦下方4半音，上方3半音。'],undefined,pending('原题A/C的临时记号须放大复核，当前转录会产生多个大三，隔离。'));
add(4,2,'terms','下面的选项中，____是速度术语“柔板”的意思。',['Largo','Lento','Moderato','Adagio'],['柔板是Adagio。','Largo是广板，Lento是慢板，Moderato是中板。'],undefined,{reasons:['Largo是广板。','Lento是慢板。','Moderato是中板。','Adagio是柔板。']});
add(4,3,'interval','在音程中，音数指的是____。',['音程中包含半音的数目','音程中包含全音的数目','音程中包含全音与半音的数目','音程中包含音级的数目'],['教材用全音作1、半音作0.5来计音数，所以要同时包含全音与半音。','音级数目对应度数。音数2.5等于5个半音。']);
add(4,4,'pentatonic','下面的选项中，____是A羽五声调式音阶。',[seq('A4 B4 C5 D5 E5 F5'),seq('A4 C5 D5 E5 G5 A5'),seq('A4 B4 D5 E5 G5 A5')],['A为羽音，对应宫音C。','C大调按全全半全全全半推得C D E F G A B，取1 2 3 5 6得C D E G A；从A起排列A C D E G A。']);
add(4,5,'rhythm','下面的乐谱的拍号正确的是____。',[],['每小节总时值和单位拍、音值组合必须同时检查。'],undefined,pending('本题三条节奏谱原始符杠和拍数待完整重绘复核。'));
add(4,6,'mode','在调式音阶中，第VII级音被称为导音。这个音有很强的倾向性，倾向于第____音。',['V级','III级','VI级','I级'],['导音有向主音进行的倾向。','主音是第I级，例如C大调B倾向上行到C。']);
add(4,7,'chord','在自然大调音阶的第I、IV、V级音上分别构建三和弦。这些和弦都是____。',['大三和弦','小三和弦','增三和弦','减三和弦'],['以C大调验证：I是C E G，IV是F A C，V是G B D。','三组都为大三度加小三度，也就是大三和弦。']);
add(4,8,'chord','在G自然大调音阶的第VII级音上构建三和弦，下面的选项中正确的是____。',[C('F#4','A4','C#5'),C('F#4','A4','C5'),C('B4','D5','F#5'),C('E4','G4','B4')],['G大调是G A B C D E F#，第VII级F#。','从F#开始隔一个音取一个，得到F# A C，两个小三度，减三和弦。']);
add(4,9,'terms','下面的选项中，____是乐谱中演奏法标记的正确解释。',['长断奏','短断奏','跳音','顿音'],['本谱每个音下方同时有短横线和圆点，表示长断奏。','只有圆点的跳音与本谱不同；长断奏要有一定保持又分开。'],S('A4:8 B4:8 C5:8 B4:8 A4:8 F4:8 A4:8 B4:8 C5:8 A4:8',{articulations:'tenuto-staccato'}));
add(4,10,'rhythm','1个附点四分音符的时值等于____个八分音符的时值。',['6','8','3','4'],['四分音符等于2个八分音符。','附点增加一半，也就是再加1个八分音符，共2+1=3个。']);
add(5,1,'consonance','和声音程在听觉效果上可以分为____两类。',['协和音程与不协和音程','自然音程与变化音程','大音程与小音程','单音程与复音程'],['按音响融合程度分协和、不协和。','自然/变化按音程性质范围分；单/复按是否超过八度分；分类依据不同。']);
add(5,2,'interval','以小字一组的e音为根音构建大三度音程。这个音程的冠音是____。',[H('Bb4'),H('G4'),H('B4'),H('G#4')],['E F G为三个音名，冠音必须使用G音名。','E到G3半音，只是小三度；G升高半音成G#，才有4半音。']);
add(5,3,'interval','下面的选项中，____中两个音之间的音数是3。',[I('A#4','B4'),I('G4','C#5'),I('Ab4','C#5'),I('A#4','D5')],['音数3等于6个半音。','G到C#有6个半音，G A B C是四度，所以是增四度。'],undefined,pending('原谱三个干扰项的重升降号位置待复核，不根据正确答案补造谱面。'));
add(5,4,'mode','下面的选项中，____是e和声小调音阶。',[seq('E4 F#4 G4 A4 B4 C#5 D5 E5',{key:'G'}),seq('E4 F#4 G4 A4 B4 C5 D#5 E5',{key:'G'}),seq('E4 F#4 G4 A4 B4 C5 D5 E5',{key:'G'}),seq('E4 F#4 G4 A4 B4 C#5 D#5 E5',{key:'G'})],['e自然小调是E F# G A B C D。','只升高VII级D成D#，保留VI级C；得到E F# G A B C D# E。']);
add(5,5,'rhythm','如果以四分音符为1拍，乐谱中音符的时值和____中音符的时值相等。',[S('B4:w'),S('B4:h..'),S('B4:h.'),S('B4:w.')],['将同音连线中的八分、二分等音符时值相加。'],undefined,pending('原谱连音线覆盖的复附点及尾端时值需放大核对。'));
add(5,6,'notation','按演奏（唱）顺序为小节号排序，下面的选项中正确的是____。',['1—2—3—4—1—2','1—2—1—2—3—4','1—2—3—4—3—4'],['先演奏1、2、3、4小节。','第4小节D.C.要求回到开头；第二遍到第2小节fine结束，顺序1 2 3 4 1 2。'],S('E4:q D4:8 C4:8 | E4:8 F4:8 G4:q | C5:q B4:8 A4:8 | G4:8 E4:8 C4:q',{time:'2/4',labels:{0:'1',3:'2 · fine',6:'3',9:'4 · D.C.'}}));
add(5,7,'pentatonic','下面的这条五声调式音阶中，“框”内标记的是____音。',['商','宫','徵','羽'],['谱中是E G A B D E，框内D是徵音。','以G为宫：先得G A B C D E F#，取1 2 3 5 6得G A B D E，分别为宫商角徵羽。'],seq('E4 G4 A4 B4 D5 E5',{mark:4}));
add(5,8,'interval','自然大调音阶中包含了1个增四度音程。这个音程的根音是调式音阶中的第____级音。',['II','IV','V','VII'],['用C大调核对：F到B是四度，有6半音，是增四度。','F是C大调IV级。因此增四度是IV到VII，而VII到IV是减五度。']);
add(5,9,'chord','大三和弦的根音、三音、五音之间，包含1个大三度、1个小三度和1个____。',['小二度','大二度','纯四度','纯五度'],['根到三是4半音，三到五是3半音。','根到五相加为7半音，按音名数是五度，所以是纯五度。']);
add(5,10,'notation','下面的选项中，____中的两个音不是等音。',[seq('Gb4 F#4'),seq('B4 Cb5'),seq('F4 E#4'),seq('D4 C#4')],['等音是记法不同但实际音高相同。','Gb=F#，B=Cb，F=E#；D与C#相差一个半音，音高不同。']);
add(6,1,'mode','导音是调式音阶中的第VII级音，它与主音之间的音程关系通常是____。',['小二度','大二度','增二度','减二度'],['自然大调、和声小调中，导音向上到主音是半音。','例如B到C、G#到A，音名相邻且1半音，叫小二度。自然小调VII到I为全音，要区别语境。']);
add(6,2,'mode','下面的选项中，____是d和声小调音阶。',[seq('D4 E4 F4 G4 A4 Bb4 C5 D5',{key:'F'}),seq('D4 E4 F4 G4 A4 B4 C5 D5',{key:'F'}),seq('D4 E4 F4 G4 A4 B4 C#5 D5',{key:'F'}),seq('D4 E4 F4 G4 A4 Bb4 C#5 D5',{key:'F'})],['d自然小调D E F G A Bb C。','只升VII级C到C#，VI级Bb不变，得到D E F G A Bb C# D。']);
add(6,3,'interval','乐谱中的这个音程是____音程。',['减二度','大二度','小二度','增二度'],['Bb到C按音名是二度。','Bb到C2个半音，是大二度。'],I('Bb4','C5'));
add(6,4,'mode','下面的选项中，____是G自然大调的调号。',[S('',{key:'G'}),S('',{key:'D'}),S('',{key:'A'}),S('',{key:'E'})],['从G按全全半全全全半得到G A B C D E F#。','只需要升F，所以调号是一个升号。']);
add(6,5,'chord','自然小调的第I、III、V级音由下往上构建三和弦。这是1个____。',['大三和弦','减三和弦','增三和弦','小三和弦'],['用a自然小调A B C D E F G验证，取I III V得到A C E。','A到C3半音，C到E4半音，是小三和弦。']);
add(6,6,'rhythm','为谱例选择拍号，下面的选项中正确的是____。',['3/4','4/4','3/8','6/8'],['每小节六个八分音符，两组、每组三个。','按两个附点四分音符作两大拍分组，是6/8的组合。3/4总时值也为六个八分音符，但按三组二音分组。'],S('G5:8 F#5:8 E5:8 D5:8 C5:8 B4:8 | A4:8 B4:8 C5:8 D5:q E5:8 | D5:8 B4:8 G4:8 A4:8 B4:8 A4:8 | G4:q. G4:q.',{key:'G',beams:[[0,1,2],[3,4,5],[6,7,8],[11,12,13],[14,15,16]],ties:[[17,18]]}));
add(6,7,'interval','下面的选项中，____是以G音为根音的大七度音程。',[I('G4','F5'),I('G4','F#5'),I('A4','G#5'),I('G4','F5')],['G到F是七度。','G到F10半音，升F成F#后11半音，是大七度。'],undefined,pending('原题A与D的根音所在间尚待放大区分，不发布猜测的干扰项。'));
add(6,8,'consonance','下面的选项中，____是不协和音程。',[I('A4','D5'),I('E4','E5'),I('F4','A4'),I('A4','E5')],['不协和包括大小二、大小七及增减音程。'],undefined,pending('四项读谱转录与参考答案D尚不一致，需重查谱线位置。'));
add(6,9,'pentatonic','下面的选项中，____是E角五声民族调式音阶。',[seq('G4 A4 B4 D5 E5 G5'),seq('D4 E4 G4 A4 C5 D5'),seq('E4 G4 A4 C5 D5 E5')],['E作角音，对应宫音C。','C大调取1 2 3 5 6为C D E G A，从角音E起为E G A C D E。']);
add(6,10,'notation','五线谱中这组音的正确演奏方法是____。',[],['震音记号的斜杠数决定交替音符的时值，要同时核对两端原音。'],undefined,pending('本题震音及四组分组节奏须精确重绘，暂不入正式库。'));
add(7,1,'chord','下面的选项中，____是G大调的第I级和弦。',[C('C4','E4','G4'),C('F4','A4','C5'),C('C4','E4','G4'),C('G4','B4','D5')],['G大调第I级为G。','在G大调里按三度取G B D，下方大三上方小三，是主和弦。'],undefined,pending('原题A/C的音区与调号组合需要再复核，不用重复谱例代替。'));
add(7,2,'notation','五线谱中的装饰音是____。',['倚音','回音','波音','颤音'],['正音前有一个小音符，这叫倚音。','回音和波音使用曲折记号，颤音常用tr，外形不同。'],S('E5:h',{grace:'F5:8'}));
add(7,3,'interval','在五线谱中这个音程的冠音上加上#记号，这个音程变为____音程。',['纯五度','增五度','减五度','小六度'],['原谱G到D是纯五度，度数不变。','冠音D升成D#，7半音增加到8半音，所以变成增五度。'],I('G4','D5'));
add(7,4,'rhythm','下面的选项中，____是4/4拍的1个小节。',[],['4/4每小节要有4个四分音符的时值，不能把十六分音符错当八分。'],undefined,pending('原谱四组选项的附点与符杠数待完整复核。'));
add(7,5,'interval','五线谱中的这个音程是____音程。',['八度','增八度','减八度','纯八度'],['低音E到高音Eb按音名数为八度。','E4到E5原来12半音，高音降低半音成Eb5后是11半音，叫减八度。'],I('E4','Eb5'));
add(7,6,'rhythm','1个附点全音符的时值等于____个四分音符的时值。',['6','8','3','4'],['全音符等于4个四分音符。','附点增加一半，再加2个，所以4+2=6个。']);
add(7,7,'chord','大三和弦与小三和弦的根音到五音的音程关系都是____。',['纯四度','纯五度','大三度','减五度'],['大三4+3=7半音，小三3+4=7半音。','两者根到五按音名都是五度，7半音叫纯五度。']);
add(7,8,'chord','在C大调音阶的第VII级音上构建三和弦。这是1个____。',['大三和弦','小三和弦','增三和弦','减三和弦'],['C大调VII级是B，隔音取B D F。','B到D3半音，D到F3半音，两个小三度构成减三和弦。']);
add(7,9,'pentatonic','在宫、商、角、徵、羽5个音构成的五声调式音阶中，不会出现____音程。',['大三度','小二度','纯五度','大二度'],['从C宫验证C D E G A，所有音之间没有相邻半音。','C D和D E是大二度，C E是大三度，C G是纯五度；小二度只有1半音，这里没有。']);
add(7,10,'pentatonic','这是一条五声调式的旋律。它的结束音是____。',['角','宫','徵','商'],['需要结合全部旋律确定宫系统，再判断结束音的角色。'],undefined,pending('原题旋律尚待结构化录谱；不以结束音一个音猜调式。'));
add(8,1,'interval','下面的选项中，____是两个音之间音数为2.5的音程。',[I('B4','D#5'),I('G4','D5'),I('Ab4','Db5'),I('Ab4','C5')],['音数2.5相当于5个半音。','Ab到Db数音名是四度，距离5半音，是纯四度。']);
add(8,2,'notation','五线谱中的符号的意思是____。',['休止四小节','休止四拍','用F的音高演奏','用四度音程演奏'],['长休止符上方的4是休止的小节数。','它不表示音高F，也不表示只休止四拍。'],S('',{multiRest:4}));
add(8,3,'notation','D.C.标记在乐谱结尾处，它的含义是____。',['从标记处反复','无限循环','重复演奏最后一小节','从头反复'],['D.C.来自Da Capo，表示回到开头。','从记号处返回通常用D.S.；不能把D.C.解释成无限循环。']);
add(8,4,'mode','调式音级中的第I级音是主音，第V级音是属音，第____级音是下属音。',['III','VI','VII','IV'],['I主音，IV下属音，V属音。','III是中音，VI是下中音，VII是导音。']);
add(8,5,'mode','下面的选项中，构成和声小调的正确方法是____。',['以自然小调为基础，升高第VII级音','以自然小调为基础，升高第II级音','以自然小调为基础，升高第VI级音','以自然大调为基础，升高第VII级音'],['从自然小调开始，只升高第VII级半音。','例如a自然小调A B C D E F G，改成A B C D E F G#。']);
add(8,6,'pentatonic','五声调式中的宫音通常指五声调式音阶中的____音。',['第3个','第1个','第5个','第6个'],['同宫系统按宫商角徵羽命名时，宫音是第1个。','但按商、角、徵、羽调式的主音起排列时，宫音不一定在第1个。'],undefined,pending('原题未限定宫调式，B只在按宫起排列时成立；其他五声调式并不成立，需老师确认。'));
add(8,7,'terms','下面的选项中，____是力度标记。',['Andante','Vivo','crescendo','a tempo'],['crescendo表示渐强，音量逐渐变强，属于力度。','Andante行板，Vivo活泼地，a tempo恢复原速度，不能当作渐强。'],undefined,{reasons:['Andante是行板，速度术语。','Vivo表示活泼地，有速度和表情含义。','crescendo是渐强，力度标记。','a tempo是恢复原速度。']});
add(8,8,'mode','下面的乐谱中，方框内的音是该调式音阶中的第____级音。',['III','V','IV','II'],['整段结束于D，以D自然小调（不带降B的五声音型）分析仍需核对全部音列。'],undefined,pending('旋律录谱和主音判断待复核，不根据答案A反推音级。'));
add(8,9,'interval','以小字一组的D音为根音，向上构建小六度音程，下面的选项中正确的是____。',[I('D4','B4'),I('D4','Bb4'),I('D4','Bbb4'),I('D4','Bx4')],['D E F G A B按音名数为六度。','D到B9半音为大六度；把B降半音成Bb，得到8半音的小六度。']);
add(8,10,'mode','调式中的稳定音级指的是____音级。',['第I级和第III级','第III级和第V级','第I级和第V级','第I级、第IV级和第V级'],['稳定音级是I、III、V。','原题D印成I、IV、V，与参考答案D发生冲突，没有完整正确选项。'],undefined,pending('原题无完整正确选项；保留原文，需家长/老师确认是否勘误。'));
add(9,1,'mode','下面的谱例中，“框”内标记的音是该旋律所在的调式音阶中的第____级音。',['II','V','III','VI'],['需要结合降B调号和完整旋律确定主音，再定位被框音。'],undefined,pending('带框旋律尚待结构化完整转录，不能仅凭答案B补造谱例。'));
add(9,2,'interval','下面的选项中，____是大六度音程。',[I('D4','B4'),I('D4','Bb4'),I('D4','Bbb4'),I('D4','Bx4')],['D E F G A B是六度，D到B为9半音。','降B使它变为8半音小六度，重降为7半音减六度，重升为11半音。']);
add(9,3,'terms','音乐术语中，速度标记rit.的意思是____。',['渐慢','渐快','延长','非常慢'],['rit.是ritardando的缩写，表示速度渐慢。','渐快是accel.，延长和一直非常慢都不是渐慢的过程。'],undefined,{reasons:['rit.就是渐慢。','渐快是accelerando（accel.）。','延长不是rit.的含义。','非常慢不是逐渐减速的过程。']});
add(9,4,'interval','五线谱中的这个音程是____音程。',['大二度','增二度','小二度','小三度'],['G#到A按音名为二度。','G#到A只有1半音，为小二度。不要把半音看成音名的间隔。'],I('G#4','A4'));
add(9,5,'notation','五线谱中的这个音是____。',['小字组A','大字二组A','大字组A','大字一组A'],['低音谱表下加三线的位置是A1。','中央C是C4，往下依次经过C3、C2；A1在大字一组。'],H('A1',{clef:'bass'}));
add(9,6,'chord','下面的谱例中，第1小节的3个音按三度关系叠置起来，构成1个____。',['小三和弦','大三和弦','大三度音程','小三度音程'],['第1小节是C E G三个音。','叠成C E G，C到E4半音，E到G3半音，是大三和弦；不是只有两个音的音程。'],S('C4:q E4:8 G4:8 | A4:q G4:q | F4:8 E4:8 D4:8 C4:8 | B3:8. C4:16 D4:q',{time:'2/4',beams:[[1,2],[5,6],[7,8],[9,10]]}));
add(9,7,'chord','五线谱中的这个和弦包含纯四度、小三度和____这3个音程。',['大六度','纯四度','小三度','小六度'],['谱例D G B：D到G纯四度，G到B大三度，D到B大六度。'],C('D4','G4','B4'),pending('当前转录与原题“小三度”和答案D冲突，需要重查三个音的谱位。'));
add(9,8,'interval','在自然小调音阶中，第II级音与第VI级音是____关系。',['增五度','纯五度','减五度','纯四度'],['以a自然小调验证，II级B、VI级F。','B C D E F是五度，但B到F只有6半音，比纯五度少半音，是减五度。']);
add(9,9,'rhythm','以四分音符为1拍时，五线谱中这组音符的总时值是____拍。',['2.5','2','4','3'],['两个八分音符合1拍，接一个三十二分、一个十六分，再一个四分和两个三十二分。'],undefined,pending('连线谱例短音符符杠数与总拍数需再核对，暂不按参考答案强行生成。'));
add(9,10,'rhythm','根据音值组合法将五线谱中的这组音重新组合，下面选项中正确的是____。',[],['2/4每拍内部的十六分音符应按单位拍分组，不能跨过单位拍随意合杠。'],undefined,pending('原题四种错误/正确符杠分组待完成逐项录入。'));
add(10,1,'terms','下面的选项中，____是“小快板”的意大利文拼写。',['Allegretto','Allegro','Presto','Adagio'],['Allegretto是小快板。','Allegro是快板，Presto是急板，Adagio是柔板。'],undefined,{reasons:['Allegretto是小快板。','Allegro是快板。','Presto是急板。','Adagio是柔板。']});
add(10,2,'pentatonic','下面的这条五声调式的旋律中，结束音是调式音阶的____音。',['羽','宫','角','商'],['要识别整个宫系统，再看结束音的角色。'],undefined,pending('原题旋律尚待完整录谱，暂不发布孤立结束音代替原题。'));
add(10,3,'rhythm','为左图的谱例标注正确的拍号，下面的选项中正确的是____。',['3/4','3/8','2/4','4/4'],['两个八分音符为1拍，两个十六分加一个八分为1拍，最后四分音符1拍。','一共3拍，每拍四分音符，是3/4。'],S('A4:8 A4:8 A4:16 A4:16 A4:8 A4:q',{beams:[[0,1],[2,3,4]]}));
add(10,4,'interval','五线谱中的这个音程出现在自然调式的____上。',['第II级和第VII级','第IV级和第VII级','第III级和第V级','第IV级和第VI级'],['谱例F到B是增四度，6半音。','在C自然大调F是IV级，B是VII级，所以选择IV与VII。'],I('F4','B4'));
add(10,5,'chord','自然大调音阶上的第VI级和弦是____。',['大三和弦','小三和弦','增三和弦','减三和弦'],['以C大调验证，VI级A作根音，取A C E。','下方3半音，上方4半音，为小三和弦。']);
add(10,6,'chord','在a和声小调音阶的第III级音上构建三和弦，下面的选项中正确的是____。',[C('G4','B4','D#5'),C('C4','E4','G#4'),C('C4','E4','G4'),C('G4','B4','D#5')],['a和声小调A B C D E F G#，III级根音C。','依次取C E G#，下方大三度，上方大三度，是增三和弦。'],undefined,pending('A/D的原谱升号及音区尚待复核，不用同一谱面占两个原选项。'));
add(10,7,'rhythm','下面的选项中，____的时值等于3个八分音符构成的三连音的时值。',[S('A4:h'),S('A4:q.'),S('A4:q..'),S('A4:q')],['普通八分三连音，是把两个普通八分音符的时间均分成三份。','三个合起来等于两个普通八分音符，也就是1个四分音符。']);
add(10,8,'interval','下面的选项中，____是e和声小调音阶中的特性音程。',[I('C#5','D5'),I('B#4','D5'),I('E#4','F4'),I('F#4','G4')],['e和声小调VI级C到VII级D#是特性增二度。'],undefined,pending('原谱四项升号的具体音位待复核，不能凭答案A重造选项。'));
add(10,9,'chord','以C音为三音构建大三和弦，下面的选项中正确的是____。',[C('Ab4','C5','Eb5'),C('A4','C#5','E5'),C('F4','A4','C5'),C('C5','E5','G5')],['C是三音，向下大三度4半音找根音Ab。','C向上小三度3半音到Eb，因此是Ab C Eb。']);
add(10,10,'interval','五线谱中的这个音程是____音程。',['大二度','增二度','小二度','减二度'],['G到Ab按音名为二度。','G到Ab只有1个半音，所以为小二度。'],I('G4','Ab4'));
// Identical theoretical facts remain different source records but share a semantic key.
for(const ids of [['TH-1-8'],['TH-3-10'],['TH-4-7'],['TH-5-9','TH-7-7']])for(const id of ids){const q=theoryQuestions.find(q=>q.question_id===id)!;q.semantic_fingerprint='fact-'+ids[0];}
// Second pass against enlarged source scans. Corrections are source transcription,
// never generated variants. Regenerate option-specific explanations from written pitches.
function revise(id:string,opts:(string|Score)[]|undefined,steps?:string[],score?:Score){const q=theoryQuestions.find(q=>q.question_id===id)!;if(opts)q.options=opts.map(O);if(steps)q.steps=steps;if(score)q.score=score;q.status='verified';delete q.issue;q.reasons=q.options.map((o,i)=>{const t=o.score?tokens(o.score.notes):[];if(t.length===1){const ns=t[0].split(':')[0].split('+');if(ns.length===2){const v=interval(ns[0],ns[1]);return `${ns.join('—')}按音名是${v.degree}度，共${v.semitones}半音，为${v.name}。${i===q.answer?'满足题意。':'不符合题目指定条件。'}`;}if(ns.length===3)return `${ns.join('—')}的两个三度为${interval(ns[0],ns[1]).name}、${interval(ns[1],ns[2]).name}，构成${chord(ns)}。${i===q.answer?'符合本题要求。':'与题目指定的根音、成员或性质不符。'}`;}return `${i===q.answer?'此项符合条件。':'此项不符合条件。'}${q.steps.join('；')}`;});}
revise('TH-2-3',[C('G4','Bb4','D5'),C('Bb4','D5','F5'),C('D4','F#4','A4'),C('F4','A4','C#5')],['增三和弦需要两个大三度：4+4半音。','D项F到A4半音，A到C#4半音；A项小三，B/C项大三。']);
revise('TH-3-2',[C('A4','C#5','E5'),C('F4','A4','C5'),C('G4','B4','D5'),C('A4','C5','E5')]);
{const q=theoryQuestions.find(q=>q.question_id==='TH-3-4')!;q.stem='下面的选项中，____是以#4音为五音构建的大三和弦的三音。';revise(q.question_id,[H('Bb3'),H('D#4'),H('B3'),H('D4')],['#4是升fa，也就是F#，这里给的是五音。','F#向下纯五度找根音B；B大三和弦是B D# F#，所以三音是D#。']);}
revise('TH-4-1',[C('F#4','A4','C5'),C('Bb4','D5','F5'),C('Eb4','G4','B4'),C('D4','F4','A4')],['大三和弦下方4半音、上方3半音。','B项Bb到D4半音，D到F3半音。A项减三、C项增三、D项小三。']);
revise('TH-2-10',[seq('G4 A4 B4 D5 F5 G5'),seq('G4 A4 C5 D5 E5 G5'),seq('G4 B4 C5 D5 F5 G5')]);
revise('TH-4-4',[seq('A4 B4 D5 E5 G5 A5'),seq('A4 C5 D5 E5 G5 A5'),seq('A4 C5 D5 F5 G5 A5')]);
revise('TH-6-7',[I('G4','F5'),I('G4','F#5'),I('A4','G#5'),I('A4','G5')]);
revise('TH-6-8',[I('A4','D5'),I('E4','E5'),I('F4','A4'),I('B4','F5')],['A是纯四度，B是纯八度，C是大三度，都是协和。','D的B到F：五个音名、6半音，为减五度，是不协和。']);
revise('TH-9-7',undefined,['谱例为E A C。E到A按音名四度、5半音，是纯四度。','A到C3半音为小三度；E到C按音名六度、8半音，为小六度。'],C('E4','A4','C5'));
revise('TH-10-8',[I('C5','D#5'),I('C#5','D5'),I('E#4','F4'),I('F#4','G4')],['e自然小调E F# G A B C D，升VII级D为D#。','VI级C到VII级D#是二度，3个半音，为特性增二度；A项符合。']);
revise('TH-7-1',[H('C4+E4+G4'),H('F4+A4+C5',{key:'F'}),H('C4+E4+G4',{key:'G'}),H('G4+B4+D5',{key:'G'})]);
revise('TH-7-4',[S('A4:16 A4:16 A4:8 A4:q A4:8 A4:8',{beams:[[0,1,2],[4,5]]}),S('A4:q A4:q. A4:8 A4:h'),S('A4:16 A4:16 A4:16 A4:16 A4:16 A4:16 A4:8',{beams:[[0,1,2,3],[4,5,6]]}),S('A4:h A4:q A4:16 A4:16 A4:16 A4:16',{beams:[[2,3,4,5]]})],['4/4的小节总值要等于4个四分音符。','A为3拍；B为5拍；C为2拍；D为2+1+4×1/4=4拍。']);
revise('TH-9-9',undefined,['两个八分音符合1拍。一个十六分1/4拍，一个八分1/2拍，一个四分1拍，末尾两个三十二分合1/4拍。','总时值1+1/4+1/2+1+1/4=3拍。同音连线只改变发音次数，不减少时值。'],S('A4:8 A4:8 A4:16 A4:8 A4:q A4:32 A4:32',{beams:[[0,1],[5,6]],ties:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]}));
revise('TH-9-10',[S('A4:8 A4:16 A4:16 A4:16 A4:16 A4:8',{time:'2/4',beams:[[0,1,2],[3,4,5]]}),S('A4:16 A4:16 A4:8 A4:16 A4:16 A4:8',{time:'2/4',beams:[[0,1,2],[3,4,5]]}),S('A4:8 A4:16 A4:16 A4:16 A4:16 A4:8',{time:'2/4',beams:[[1,2,3,4]]}),S('A4:8 A4:16 A4:16 A4:16 A4:16 A4:8',{time:'2/4',beams:[[0,1,2,3,4,5]]})],['原顺序为八分、四个十六分、八分，总时值2拍。','按每拍分组：第一拍八分+两个十六分，第二拍两个十六分+八分，选A。B改了音值顺序，C/D的分组不合单位拍。'],S('A4:8 A4:16 A4:16 A4:16 A4:16 A4:8',{time:'2/4'}));
revise('TH-3-7',[S('A4:8 A4:q A4:8',{time:'2/4'}),S('A4:8 A4:16 A4:16 A4:8 A4:8',{time:'2/4',beams:[[0,1,2],[3,4]]}),S('A4:8 A4:16 A4:8. A4:8',{time:'2/4',beams:[[0,1],[2,3]]}),S('A4:16 A4:16 A4:16 A4:16 A4:16 A4:16 A4:8',{time:'2/4',beams:[[0,1,2,3],[4,5,6]]})],['A的切分节奏时值为1/2+1+1/2=2拍；B和D按每拍正确分组。','C的两组分别是八分+十六分（3/4拍）和附点八分+八分（1又1/4拍），没有正确显出2/4的两个单位拍。']);
revise('TH-1-1',[S('A4:q A4:q A4:q',{time:'2/4',labels:{0:'3',1:'3',2:'3'}}),S('A4:8 A4:8 A4:8',{time:'2/4',beams:[[0,1,2]],tuplets:[[0,1,2]]}),S('A4:8 A4:8 A4:8',{time:'2/4',beams:[[0,1,2]]}),S('A4:16 A4:16 A4:16',{time:'2/4',beams:[[0,1,2]],tuplets:[[0,1,2]]})],['三个八分三连音占两个普通八分音符的时间，也就是一个四分音符。','B项是八分三连音；C的三个普通八分占1又1/2拍；D的十六分三连音占1/2拍。A项不是一组三连音的正确写法，三个单独3不能这样当作一拍。']);
revise('TH-1-2',[S('A4:w'),S('A4:w A4:h',{ties:[[0,1]]}),S('A4:w A4:q',{ties:[[0,1]]}),S('A4:w A4:w',{ties:[[0,1]]})],['以四分音符为1拍，依次为2+1+3/4+1/4+1+4×1/4。','相加6拍，B项全音符4拍加二分音符2拍也等于6拍。连音线表示连奏同一个音，但每个时值都要加。'],S('A4:h A4:q A4:8. A4:16 A4:q A4:16 A4:16 A4:16 A4:16',{beams:[[2,3],[5,6,7,8]],ties:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]}));
revise('TH-2-5',[I('E5','G#5'),I('C5','E5'),I('E5','G5'),I('C#5','E5')]);
revise('TH-2-6',[C('F4','Ab4','C5'),C('B3','D4','F4'),C('D4','F4','A4'),C('F4','A4','C5')]);
revise('TH-2-9',[I('G4','B4'),I('E4','G4'),I('Bb4','F5'),I('F4','B4')],['A项实际为大三度，不是所标小三度；B实际为小三度，不是增二度。','C项Bb到F是5个音名、7个半音，为纯五度；D项F到B6半音为增四度，不是纯四度。']);
{const q=theoryQuestions.find(q=>q.question_id==='TH-2-9')!;['小三度','增二度','纯五度','纯四度'].forEach((t,i)=>q.options[i].text=t);}
revise('TH-3-5',[C('Ab4','C5','E5'),C('B4','D5','F#5'),C('Fb4','A4','C5'),C('G4','B4','D5')],['A项Ab到C是4半音、C到E4半音，为增三和弦。','B下小三上大三为小三；D下大三上小三为大三；C的根音降低后，下方不是大三度，因此也不是增三。']);
revise('TH-5-3',[I('Bb4','C#5'),I('G4','C#5'),I('Ab4','C#5'),I('A#4','D5')],['音数3等于6个半音。','G到C#6半音，满足题意。A为3半音，C为5半音，D为4半音。']);
revise('TH-5-5',undefined,['从左到右以四分音符为1拍：1/2、2、1、1/2、1又1/2、1/4、1/4。','总共6拍。附点全音符为4+2=6拍，选D；复附点二分是3又1/2拍，附点二分3拍，全音符4拍。'],S('C5:8 C5:h C5:q C5:8 C5:q. C5:16 C5:16',{beams:[[5,6]],ties:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]}));
revise('TH-4-5',[S('E4:q E4:16 D4:16 E4:16 F4:16 G4:8 C5:8',{time:'3/4',beams:[[1,2,3,4],[5,6]]}),S('G4:q G4:32 A4:32 B4:32 C5:32 B4:32 A4:32 G4:32 F4:32',{time:'4/4',beams:[[1,2,3,4,5,6,7,8]],ties:[[0,1]]}),S('E4:8 E4:16 D4:16 C4:8 E4:8 D4:q',{time:'2/4',beams:[[0,1,2],[3,4]]})],['A的四分音符1拍、四个十六分1拍、两个八分1拍，共3拍，符合3/4。','B的总时值不足4拍；C实际总值为3个四分音符，超过2/4的2拍。']);
revise('TH-7-10',undefined,['旋律使用C D E G A，属C宫系统。先从C构成C大调，再取第1 2 3 5 6级得到这五个音。','宫C、商D、角E、徵G、羽A；结束音G，所以是徵音。'],S('C4:q D4:q E4:q | D4:q C4:q A3:q | G3:q G4:q A4:q | G4:h E4:q | D4:q D4:q G4:q | D4:q C4:q A3:q | G3:h D4:q | G3:h.',{time:'3/4'}));
revise('TH-8-8',undefined,['整条旋律以C结束，音列为C自然大调，C D E F G A B分别是I至VII级。','框内是E，C数起C D E第三级，因此选III。'],S('C4:h E4:8 F4:8 G4:8 A4:8 | G4:8 A4:8 B4:8 C5:8 G4:h | F4:8 A4:8 G4:8 E4:8 D4:h | E4:8 D4:8 C4:8 B3:8 C4:h',{time:'4/4',mark:13,beams:[[1,2],[3,4],[5,6],[7,8],[10,11],[12,13],[15,16],[17,18]]}));
revise('TH-9-1',undefined,['一个降B调号，结合结尾F判断为F大调。','F大调F G A Bb C D E对应I II III IV V VI VII，框内C是V级。'],S('F4:8 A4:8 C5:8 C5:8. D5:16 C5:8 | F5:8 F5:16 E5:16 D5:16 F5:16 C5:q A4:8 | F4:8 G4:8 A4:8 Bb4:8. C5:16 D5:8 | C5:8 Bb4:16 A4:16 G4:16 Bb4:16 F4:q.',{time:'6/8',key:'F',mark:17,beams:[[0,1,2],[3,4,5],[6,7,8,9,10],[13,14,15],[16,17,18],[19,20,21,22,23]]}));
revise('TH-10-2',undefined,['旋律用C D E G A五个音，属于C宫系统：从C自然大调C D E F G A B取1 2 3 5 6级。','结束音E，对应角音。不要将结束音直接当成宫音。'],S('A4:8 C5:16 D5:16 E5:8 G5:8 | E5:q. D5:8 | C5:8 D5:16 E5:16 D5:16 C5:16 A4:16 G4:16 | E4:h',{time:'2/4',beams:[[0,1,2,3,4],[7,8,9,10,11,12,13]]}));
revise('TH-10-6',[C('G4','B4','D#5'),C('C4','E4','G#4'),C('C4','E4','G4'),C('G#4','B4','D5')]);
revise('TH-1-4',[I('B4','E5'),I('G4','C5'),I('F4','C5'),I('C5','F5')]);
{const q=theoryQuestions.find(q=>q.question_id==='TH-6-10')!;q.score=S('G4:w C5:w',{tremolo:2});q.options=[S(Array.from({length:16},(_,i)=>(i%2?'C5':'G4')+':32').join(' '),{beams:[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15]]}),S(Array.from({length:16},(_,i)=>(i%4<2?'G4':'C5')+':32').join(' '),{beams:[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15]]}),S('G4:16 C5:16 G4:16 C5:16 G4:16 C5:16 G4:16 C5:16',{beams:[[0,1,2,3],[4,5,6,7]]}),S('G4:16 G4:16 C5:16 C5:16 G4:16 G4:16 C5:16 C5:16',{beams:[[0,1,2,3],[4,5,6,7]]})].map(O);q.issue='双音震音的斜杠数、全音符总时值与参考答案A展开节奏的对应尚有疑点，须老师核对这种记谱惯例；保留结构化转录但不评分。';}
// Granular source task templates prevent a whole paper becoming one recognition task.
for(const q of theoryQuestions){q.template_id='source-'+(q.stem.includes('冠音')?'interval-from-upper':q.stem.includes('三音构建')?'chord-from-third':q.stem.includes('五音构建')?'chord-from-fifth':q.stem.includes('根音构建')||q.stem.includes('向上构建')?'construct-from-root':q.stem.includes('音阶')&&q.options.some(o=>o.score)?'scale-options':q.stem.includes('第')&&q.stem.includes('级和弦')?'chord-degree':q.stem.includes('时值')?'duration':q.stem.includes('拍号')?'meter':q.stem.includes('音值组合')||q.stem.includes('记谱错误')?'rhythm-grouping':q.stem.includes('结束音')?'melody-pentatonic':q.stem.includes('框')?'melody-degree':q.stem.includes('术语')?'terms':q.knowledge_id.replace('TH-','')+'-'+(q.score?'stem':'choice'));if(q.template_id.match(/from-upper|from-third|from-fifth|melody|chord-degree|rhythm-grouping/))q.difficulty=3;}

// The printed paper repeats the same distractor in A and D. Keep source notes,
// merge D rather than invent a replacement; C and its answer remain unchanged.
{const q=theoryQuestions.find(q=>q.question_id==='TH-3-3')!;q.options.splice(3,1);q.reasons.splice(3,1);q.steps=q.steps.filter(s=>!s.includes('重复'));q.steps.push('原卷A与D都是大六度；练习版合并重复的D，保留A、B、C三项，正确答案仍为C。');}
