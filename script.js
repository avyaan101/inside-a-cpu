import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const componentInfo = {
  cpu:{no:'00',icon:'▦',title:'The CPU',description:"The Central Processing Unit executes instructions and coordinates the computer's work. It contains specialised circuits that work together to run programs.",role:'PROCESS & CONTROL',partner:'MEMORY + INPUT/OUTPUT',note:'Modern processors contain billions of tiny transistors arranged into circuits.'},
  alu:{no:'01',icon:'＋',title:'Arithmetic Logic Unit',description:'The ALU performs arithmetic (like addition and subtraction) and logical operations (like AND, OR and comparisons). It is the calculator inside the processor.',role:'CALCULATE & COMPARE',partner:'REGISTERS + CONTROL UNIT',note:'The ALU works with binary values. Even complicated tasks are built from simpler operations.'},
  control:{no:'02',icon:'⌘',title:'Control Unit',description:'The Control Unit coordinates the processor. It interprets instructions and sends control signals that tell other parts what to do and when to do it.',role:'DIRECT OPERATIONS',partner:'ALU + MEMORY + REGISTERS',note:'It does not usually perform the arithmetic itself; it coordinates the work.'},
  registers:{no:'03',icon:'▤',title:'Registers',description:'Registers are tiny, very fast storage locations inside the CPU. They temporarily hold values, addresses and instructions that the processor is using right now.',role:'HOLD ACTIVE DATA',partner:'ALU + CONTROL UNIT',note:'A register is much smaller than RAM, but it can be accessed extremely quickly.'},
  cache:{no:'04',icon:'▧',title:'Cache Memory',description:'Cache is a small, fast memory close to or inside the CPU. It keeps copies of data and instructions the processor may need again soon.',role:'REDUCE WAITING',partner:'CPU + MAIN MEMORY',note:'Cache levels such as L1, L2 and L3 trade off speed, size and distance from the CPU core.'}
};
function selectComponent(key){
  const d=componentInfo[key]||componentInfo.cpu;
  $('componentNo').textContent=d.no;$('componentIcon').textContent=d.icon;$('componentTitle').textContent=d.title;
  $('componentDescription').textContent=d.description;$('componentRole').textContent=d.role;$('componentPartner').textContent=d.partner;$('componentNote').textContent=d.note;
  document.querySelectorAll('[data-component]').forEach(b=>b.classList.toggle('selected',b.dataset.component===key));
  if(window.cpuModel) window.cpuModel.highlight(key);
}
document.querySelectorAll('[data-component]').forEach(b=>b.addEventListener('click',()=>selectComponent(b.dataset.component)));

const stages=[
 {title:'Fetch',desc:'The Program Counter (PC) holds the address of the next instruction. The CPU uses that address to retrieve the instruction from memory.',instruction:'LOAD A, 5',destination:'MEMORY → CPU'},
 {title:'Decode',desc:'The Control Unit interprets the instruction. It identifies the operation (LOAD) and the destination (register A), then coordinates the required data movement.',instruction:'LOAD A, 5',destination:'CONTROL UNIT → INSTRUCTION'},
 {title:'Execute',desc:'The CPU carries out the instruction. In this example, the value 5 is moved into register A. For a maths instruction, the ALU would perform the calculation.',instruction:'A ← 5',destination:'CPU → REGISTER A'},
 {title:'Store',desc:'The result is kept in a register or written to memory, depending on the instruction. The CPU can now move on to the next instruction.',instruction:'REGISTER A = 5',destination:'RESULT → REGISTER'}
];
let stageIndex=0;
function showStage(i){stageIndex=i;const s=stages[i];$('stageCounter').textContent=`STAGE 0${i+1} / 04`;$('stageTitle').textContent=s.title;$('stageDescription').textContent=s.desc;$('flowChip').textContent=s.instruction;$('flowDestination').textContent=s.destination;$('cycleProgress').style.width=((i+1)*25)+'%';document.querySelectorAll('.cycle-step').forEach((b,n)=>b.classList.toggle('active',n===i));$('nextStage').innerHTML=i===3?'RESTART CYCLE <b>↻</b>':'NEXT STAGE <b>→</b>';}
document.querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>showStage(Number(b.dataset.stage))));
$('nextStage').addEventListener('click',()=>showStage((stageIndex+1)%4));

function toBinary(n){return (n>>>0).toString(2).padStart(8,'0').slice(-16)}
$('runCpu').addEventListener('click',()=>{
 const a=Number($('inputA').value),b=Number($('inputB').value),op=$('operation').value;
 if(!Number.isFinite(a)||!Number.isFinite(b)||$('inputA').value===''||$('inputB').value===''){ $('outputExplanation').textContent='Enter a valid number in both input registers.';return; }
 let result,desc,opText;
 switch(op){
  case 'subtract':result=a-b;desc=`The ALU subtracts ${b} from ${a}.`;opText='SUBTRACT';break;
  case 'multiply':result=a*b;desc=`The ALU multiplies ${a} by ${b}.`;opText='MULTIPLY';break;
  case 'and':result=(a|0)&(b|0);desc=`The ALU compares the binary bits. A result bit is 1 only when both input bits are 1.`;opText='BITWISE AND';break;
  case 'or':result=(a|0)|(b|0);desc=`The ALU compares the binary bits. A result bit is 1 when either input bit is 1.`;opText='BITWISE OR';break;
  default:result=a+b;desc=`The ALU adds ${a} and ${b}, producing ${result}.`;opText='ADD';
 }
 $('binaryA').textContent=toBinary(a);$('binaryB').textContent=toBinary(b);$('result').textContent=Number.isFinite(result)?result.toLocaleString():'OVERFLOW';$('resultBinary').textContent=Number.isFinite(result)?'BINARY: '+toBinary(result):'RESULT OUT OF RANGE';$('aluStatus').textContent='COMPLETE';$('outputExplanation').textContent=`${opText}: ${desc}`;
 $('result').classList.remove('pulse');void $('result').offsetWidth;$('result').classList.add('pulse');
});

const questions=[
 {q:'What does CPU stand for?',a:['Central Processing Unit','Computer Power Utility','Core Program Upload','Central Program User'],correct:0,why:'CPU stands for Central Processing Unit. It executes instructions and coordinates the computer’s operations.'},
 {q:'Which component performs arithmetic and logical operations?',a:['Control Unit','ALU','Cache','Program Counter'],correct:1,why:'The Arithmetic Logic Unit (ALU) handles calculations such as addition and logical operations such as AND and OR.'},
 {q:'What is the main job of the Control Unit?',a:['Store every file permanently','Display images','Coordinate and direct CPU operations','Supply electricity to the computer'],correct:2,why:'The Control Unit interprets instructions and sends signals that coordinate the other parts of the processor.'},
 {q:'Why does a CPU use registers?',a:['To hold data the CPU is using right now','To connect to Wi-Fi','To cool the processor','To store every program forever'],correct:0,why:'Registers are tiny, fast storage locations inside the CPU. They hold values and instructions that are actively being used.'},
 {q:'What is the usual order of the basic instruction cycle?',a:['Store → Fetch → Execute → Decode','Decode → Store → Fetch → Execute','Execute → Fetch → Store → Decode','Fetch → Decode → Execute → Store'],correct:3,why:'In the simplified cycle, the CPU fetches an instruction, decodes it, executes it and stores the result.'}
];
let qIndex=0,score=0,answered=false;
function renderQuestion(){
 const q=questions[qIndex];answered=false;$('questionText').textContent=q.q;$('quizProgressText').textContent=`QUESTION 0${qIndex+1} / 05`;$('quizScore').textContent=`SCORE ${score}`;$('quizProgressBar').style.width=((qIndex+1)*20)+'%';$('quizFeedback').textContent='';$('quizFeedback').className='quiz-feedback';$('nextQuestion').disabled=true;$('nextQuestion').textContent='CHECK ANSWER';
 $('answerOptions').innerHTML='';
 q.a.forEach((answer,i)=>{const btn=document.createElement('button');btn.className='answer-option';btn.innerHTML=`<span class="letter">${String.fromCharCode(65+i)}</span><span>${answer}</span>`;btn.addEventListener('click',()=>chooseAnswer(i));$('answerOptions').appendChild(btn);});
}
function chooseAnswer(i){
 if(answered)return;answered=true;const q=questions[qIndex],buttons=[...document.querySelectorAll('.answer-option')];buttons.forEach((b,n)=>{b.disabled=true;if(n===q.correct)b.classList.add('correct');if(n===i&&i!==q.correct)b.classList.add('wrong');});
 if(i===q.correct){score++;$('quizFeedback').textContent='CORRECT. '+q.why;$('quizFeedback').classList.add('good');}else{$('quizFeedback').textContent='NOT QUITE. '+q.why;$('quizFeedback').classList.add('bad');}
 $('quizScore').textContent=`SCORE ${score}`;$('nextQuestion').disabled=false;$('nextQuestion').textContent=qIndex===questions.length-1?'SEE YOUR RESULT':'NEXT QUESTION';
}
$('nextQuestion').addEventListener('click',()=>{if(!answered)return;if(qIndex<questions.length-1){qIndex++;renderQuestion();}else{showFinalScore();}});
function showFinalScore(){
 $('quizProgressText').textContent='EXPLORABLE COMPLETE';$('quizProgressBar').style.width='100%';$('questionText').textContent=`You scored ${score} out of ${questions.length}.`;$('answerOptions').innerHTML='';$('quizFeedback').className='quiz-feedback '+(score>=4?'good':'');$('quizFeedback').textContent=score===5?'Perfect run. You have a strong grasp of the CPU basics.':score>=3?'Nice work. Revisit any components you found tricky, then try again.':'Good first attempt. Explore the component guide and instruction cycle, then give it another go.';$('nextQuestion').textContent='TRY AGAIN';$('nextQuestion').disabled=false;$('nextQuestion').onclick=()=>{qIndex=0;score=0;$('nextQuestion').onclick=null;renderQuestion();};
}
renderQuestion();showStage(0);

// Three.js processor model
try{
 const mount=$('cpu-view'),scene=new THREE.Scene();scene.background=new THREE.Color(0xe8e3d9);
 const camera=new THREE.PerspectiveCamera(38,mount.clientWidth/mount.clientHeight,.1,100);camera.position.set(6,6,8);camera.lookAt(0,0,0);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(mount.clientWidth,mount.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.innerHTML='';mount.appendChild(renderer.domElement);
 scene.add(new THREE.AmbientLight(0xffffff,1.7));const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(4,8,5);scene.add(key);
 const rig=new THREE.Group();scene.add(rig);
 const mat=(color,metal=0,rough=.55)=>new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough});
 const boardMat=mat(0x344038,.45,.45),gold=mat(0xb89b68,.7,.28),dark=mat(0x282e29,.55,.3),orange=mat(0xe45b2d,.3,.4),cream=mat(0xd8cbb2,.4,.35),white=mat(0xf0e9dc,.2,.5);
 function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 box(rig,5,.28,5,boardMat,0,-.35,0);
 // board traces
 for(let i=-2;i<=2;i++){box(rig,4.5,.018,.025,gold,0,-.19,i*.65);box(rig,.025,.018,4.5,gold,i*.65,-.19,0);}
 // package and lid
 box(rig,3.05,.35,3.05,gold,0,.02,0);
 box(rig,2.78,.18,2.78,dark,0,.27,0);
 box(rig,2.48,.08,2.48,cream,0,.4,0);
 const coreGroup=new THREE.Group();coreGroup.position.set(0,.48,0);rig.add(coreGroup);
 const modules={};
 const moduleData=[['alu',-.64,.09,.0,.94,.18,.92,orange],['control',.48,.09,-.55,.9,.18,.8,cream],['registers',.48,.09,.57,.9,.18,.8,orange],['cache',-.63,.09,.72,.95,.18,.42,white]];
 moduleData.forEach(([name,x,y,z,w,h,d,material])=>{const g=new THREE.Group();g.position.set(x,y,z);coreGroup.add(g);const body=box(g,w,h,d,material,0,0,0);body.userData.component=name;const stripe=box(g,w*.72,.025,d*.12,dark,0,.105,0);stripe.userData.component=name;modules[name]=g;});
 // centre label and little pins
 box(coreGroup,.7,.12,.48,dark,0,.08,0);
 for(let i=-5;i<=5;i++){for(const side of [-1,1]){box(rig,.12,.16,.12,gold,i*.36,-.08,side*1.68);box(rig,.12,.16,.12,gold,side*1.68,-.08,i*.36);}}
 // small capacitors
 for(const [x,z] of [[-2,-1.7],[2,-1.7],[-2,1.7],[2,1.7]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.22,16),dark);c.position.set(x,-.05,z);rig.add(c);}
 const pickables=[];coreGroup.traverse(o=>{if(o.isMesh&&o.userData.component)pickables.push(o)});
 let selected='cpu';
 function highlight(key){selected=key;Object.entries(modules).forEach(([name,g])=>g.children.forEach(o=>{if(o.material){o.material.emissive=new THREE.Color(name===key?0x54200f:0x000000);o.material.emissiveIntensity=name===key?.5:0;}}));}
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 renderer.domElement.addEventListener('pointerup',e=>{const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(pickables,false)[0];if(hit){const key=hit.object.userData.component;selectComponent(key);}});
 let down=false,px=0,py=0,rotY=.45,rotX=-.25;
 renderer.domElement.addEventListener('pointerdown',e=>{down=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener('pointermove',e=>{if(!down)return;rotY+=(e.clientX-px)*.009;rotX+=(e.clientY-py)*.006;rotX=Math.max(-.8,Math.min(.65,rotX));px=e.clientX;py=e.clientY;});
 renderer.domElement.addEventListener('pointerup',()=>down=false);renderer.domElement.addEventListener('pointercancel',()=>down=false);
 renderer.domElement.addEventListener('wheel',e=>{camera.position.multiplyScalar(e.deltaY>0?1.08:.92);camera.position.clampLength(6,16);},{passive:true});
 function resize(){const w=mount.clientWidth,h=mount.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
 new ResizeObserver(resize).observe(mount);
 function animate(){requestAnimationFrame(animate);if(!down)rotY+=.0015;rig.rotation.y=rotY;rig.rotation.x=rotX;renderer.render(scene,camera);}
 window.cpuModel={highlight};highlight('cpu');animate();
}catch(err){console.warn('3D model could not initialize:',err);$('cpu-view').innerHTML='<div class="model-fallback"><div class="fallback-chip"><span>CPU</span><small>3D VIEW UNAVAILABLE</small></div></div>';}
$('exploreBtn')?.addEventListener('click',()=> $('anatomy').scrollIntoView({behavior:'smooth'}));
