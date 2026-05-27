/* games.js — 4 juegos mentales con sistema de racha */
let activeGame=null,gameTimer=null,gameSeconds=0,gameMoves=0;

function launchGame(type){
  activeGame=type;gameMoves=0;gameSeconds=0;
  document.getElementById('game-selector').classList.add('hidden');
  document.getElementById('game-area').classList.remove('hidden');
  const titles={memoria:'Juego de Memoria',sopa:'Sopa de Letras',puzzle:'Rompecabezas',sudoku:'Sudoku'};
  document.getElementById('ga-title').textContent=titles[type];
  document.getElementById('ga-moves').textContent='0 movs';
  document.getElementById('ga-timer').textContent='00:00';
  clearInterval(gameTimer);
  gameTimer=setInterval(()=>{gameSeconds++;const m=String(Math.floor(gameSeconds/60)).padStart(2,'0'),s=String(gameSeconds%60).padStart(2,'0');document.getElementById('ga-timer').textContent=`${m}:${s}`;},1000);
  const board=document.getElementById('ga-board');board.innerHTML='';
  if(type==='memoria')buildMemoria(board);
  else if(type==='sopa')buildSopa(board);
  else if(type==='puzzle')buildPuzzle(board);
  else if(type==='sudoku')buildSudoku(board);
}

function exitGame(){
  clearInterval(gameTimer);activeGame=null;
  document.getElementById('game-area').classList.add('hidden');
  document.getElementById('game-selector').classList.remove('hidden');
  document.getElementById('ga-board').innerHTML='';
}

function incMoves(){
  gameMoves++;
  document.getElementById('ga-moves').textContent=gameMoves+' movs';
}

function gameWon(xp){
  clearInterval(gameTimer);
  const m=String(Math.floor(gameSeconds/60)).padStart(2,'0'),s=String(gameSeconds%60).padStart(2,'0');
  Gamification.addGame();
  showToast('success','🎉 ¡Completaste el juego!',`Tiempo: ${m}:${s} · Movimientos: ${gameMoves} · +${xp} XP`);
  setTimeout(()=>exitGame(),2200);
}

/* ══════════════════════════════
   MEMORIA — 4×4 pares de emojis
══════════════════════════════ */
const MEMO_ICONS=['🌺','🦋','🌙','⭐','🎵','🏡','🍎','🦜'];
function buildMemoria(board){
  const pairs=[...MEMO_ICONS,...MEMO_ICONS].sort(()=>Math.random()-.5);
  let flipped=[],matched=0,lock=false;
  board.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:380px;width:100%';
  pairs.forEach((icon,i)=>{
    const card=document.createElement('div');
    card.style.cssText='width:100%;aspect-ratio:1;border-radius:12px;cursor:pointer;background:linear-gradient(135deg,#4C1D95,#7C3AED);display:flex;align-items:center;justify-content:center;font-size:2rem;transition:all .35s;box-shadow:0 4px 12px rgba(0,0,0,.15);border:2px solid rgba(255,255,255,.2)';
    card.dataset.icon=icon;card.dataset.revealed='0';
    card.addEventListener('click',()=>{
      if(lock||card.dataset.revealed==='1'||flipped.includes(card))return;
      incMoves();
      card.textContent=icon;card.style.background='#fff';card.style.border='2px solid #7C3AED';
      flipped.push(card);
      if(flipped.length===2){
        lock=true;
        if(flipped[0].dataset.icon===flipped[1].dataset.icon){
          flipped.forEach(c=>{c.dataset.revealed='1';c.style.background='linear-gradient(135deg,#059669,#34D399)';c.style.border='2px solid #059669';});
          matched++;flipped=[];lock=false;
          if(matched===MEMO_ICONS.length)setTimeout(()=>gameWon(20),400);
        } else {
          setTimeout(()=>{flipped.forEach(c=>{c.textContent='';c.style.background='linear-gradient(135deg,#4C1D95,#7C3AED)';c.style.border='2px solid rgba(255,255,255,.2)';});flipped=[];lock=false;},900);
        }
      }
    });
    board.appendChild(card);
  });
}

/* ══════════════════════════════
   SOPA DE LETRAS — 10×10
══════════════════════════════ */
const SOPA_WORDS=['AMOR','VIDA','FLOR','SOL','PAZ'];
function buildSopa(board){
  const SIZE=10;
  const grid=Array.from({length:SIZE},()=>Array(SIZE).fill(''));
  const placed=[];
  // place words horizontally
  const positions=[{r:0,c:0},{r:2,c:1},{r:4,c:3},{r:6,c:0},{r:8,c:2}];
  SOPA_WORDS.forEach((word,wi)=>{
    const {r,c}=positions[wi];
    for(let j=0;j<word.length;j++)grid[r][c+j]=word[j];
    placed.push({word,cells:Array.from({length:word.length},(_,j)=>r*SIZE+(c+j))});
  });
  // fill blanks
  const letters='ABCDEFGHIJKLMNOPRSTUVXYZ';
  for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++)if(!grid[r][c])grid[r][c]=letters[Math.floor(Math.random()*letters.length)];

  board.style.cssText='display:flex;flex-direction:column;align-items:center;gap:12px;width:100%';
  const wordList=document.createElement('div');
  wordList.style.cssText='display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:4px';
  const wordEls={};
  SOPA_WORDS.forEach(w=>{
    const el=document.createElement('span');
    el.id='word-'+w;el.textContent=w;
    el.style.cssText='background:linear-gradient(135deg,#064E3B,#059669);color:#fff;padding:5px 14px;border-radius:100px;font-family:monospace;font-weight:800;font-size:.9rem;transition:all .3s';
    wordList.appendChild(el);wordEls[w]=el;
  });
  board.appendChild(wordList);

  const table=document.createElement('div');
  table.style.cssText='display:grid;grid-template-columns:repeat(10,1fr);gap:3px;max-width:360px;width:100%;user-select:none';
  let selecting=[],foundWords=0;

  const cells=[];
  for(let r=0;r<SIZE;r++){
    for(let c=0;c<SIZE;c++){
      const cell=document.createElement('div');
      const idx=r*SIZE+c;
      cell.dataset.idx=idx;cell.textContent=grid[r][c];
      cell.style.cssText='aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:6px;font-family:monospace;font-weight:700;font-size:.95rem;cursor:pointer;background:#F3F4F6;border:1px solid #E5E7EB;transition:all .15s;color:#111827';
      cell.addEventListener('click',()=>{
        if(cell.dataset.found==='1')return;
        incMoves();
        if(selecting.includes(idx)){
          // deselect
          selecting=selecting.filter(x=>x!==idx);
          cell.style.background='#F3F4F6';cell.style.color='#111827';
        } else {
          selecting.push(idx);
          cell.style.background='#7C3AED';cell.style.color='#fff';
        }
        // check words
        const selStr=selecting.map(i=>grid[Math.floor(i/SIZE)][i%SIZE]).join('');
        const rev=selStr.split('').reverse().join('');
        const match=placed.find(p=>p.cells.join(',')===selecting.join(',')&&(p.word===selStr||p.word===rev));
        if(match){
          match.cells.forEach(i=>{cells[i].style.background='#059669';cells[i].style.color='#fff';cells[i].dataset.found='1';});
          selecting=[];
          const wel=wordEls[match.word];if(wel){wel.style.background='linear-gradient(135deg,#047857,#34D399)';wel.style.textDecoration='line-through';wel.style.opacity='.7';}
          foundWords++;
          if(foundWords===SOPA_WORDS.length)setTimeout(()=>gameWon(25),500);
        }
      });
      table.appendChild(cell);cells[idx]=cell;
    }
  }
  board.appendChild(table);
  const hint=document.createElement('p');hint.textContent='Haz clic en las letras de cada palabra para seleccionarlas';hint.style.cssText='font-size:.8rem;color:#9CA3AF;margin-top:4px';
  board.appendChild(hint);
}

/* ══════════════════════════════
   PUZZLE DESLIZANTE — 3×3
══════════════════════════════ */
function buildPuzzle(board){
  let tiles=[1,2,3,4,5,6,7,8,0];
  // shuffle
  for(let i=tiles.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}
  // ensure solvable
  function isSolvable(arr){let inv=0;for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)if(arr[j]&&arr[i]&&arr[i]>arr[j])inv++;return inv%2===0;}
  if(!isSolvable(tiles)){[tiles[0],tiles[1]]=[tiles[1],tiles[0]];}

  board.style.cssText='display:flex;flex-direction:column;align-items:center;gap:16px;width:100%';
  const goal=document.createElement('p');goal.textContent='Ordena del 1 al 8 deslizando las fichas';goal.style.cssText='font-size:.88rem;color:#6B7280;';
  board.appendChild(goal);

  const grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:280px;width:100%';

  function render(){
    grid.innerHTML='';
    tiles.forEach((val,i)=>{
      const cell=document.createElement('div');
      if(val===0){cell.style.cssText='aspect-ratio:1;border-radius:12px;background:#F3F4F6;border:2px dashed #D1D5DB';}
      else{
        cell.textContent=val;
        cell.style.cssText='aspect-ratio:1;border-radius:12px;display:flex;align-items:center;justify-content:center;font-family:"Outfit",sans-serif;font-size:1.5rem;font-weight:800;cursor:pointer;transition:all .18s;background:linear-gradient(135deg,#4C1D95,#7C3AED);color:#fff;box-shadow:0 4px 12px rgba(124,58,237,.3);border:2px solid rgba(255,255,255,.2)';
        cell.addEventListener('click',()=>{
          const empty=tiles.indexOf(0);
          const row=Math.floor(i/3),col=i%3,er=Math.floor(empty/3),ec=empty%3;
          if((Math.abs(row-er)===1&&col===ec)||(Math.abs(col-ec)===1&&row===er)){
            [tiles[i],tiles[empty]]=[tiles[empty],tiles[i]];incMoves();render();
            if(tiles.join(',')===',1,2,3,4,5,6,7,8'.slice(1).split(',').join(','))setTimeout(()=>gameWon(30),300);
          }
        });
      }
      grid.appendChild(cell);
    });
  }
  board.appendChild(grid);render();
}

/* ══════════════════════════════
   SUDOKU — puzzle fijo
══════════════════════════════ */
const SUDOKU_PUZZLE=[
  [5,3,0,0,7,0,0,0,0],
  [6,0,0,1,9,5,0,0,0],
  [0,9,8,0,0,0,0,6,0],
  [8,0,0,0,6,0,0,0,3],
  [4,0,0,8,0,3,0,0,1],
  [7,0,0,0,2,0,0,0,6],
  [0,6,0,0,0,0,2,8,0],
  [0,0,0,4,1,9,0,0,5],
  [0,0,0,0,8,0,0,7,9]
];
const SUDOKU_SOL=[
  [5,3,4,6,7,8,9,1,2],
  [6,7,2,1,9,5,3,4,8],
  [1,9,8,3,4,2,5,6,7],
  [8,5,9,7,6,1,4,2,3],
  [4,2,6,8,5,3,7,9,1],
  [7,1,3,9,2,4,8,5,6],
  [9,6,1,5,3,7,2,8,4],
  [2,8,7,4,1,9,6,3,5],
  [3,4,5,2,8,6,1,7,9]
];
function buildSudoku(board){
  const state=SUDOKU_PUZZLE.map(r=>[...r]);
  board.style.cssText='display:flex;flex-direction:column;align-items:center;gap:14px;width:100%';
  const hint=document.createElement('p');hint.textContent='Haz clic en una celda vacía y escribe un número del 1 al 9';hint.style.cssText='font-size:.85rem;color:#6B7280';
  board.appendChild(hint);

  const grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(9,1fr);gap:2px;max-width:380px;width:100%;background:#374151;border-radius:10px;padding:3px;box-shadow:0 8px 24px rgba(0,0,0,.2)';

  const cells=[];
  for(let r=0;r<9;r++){
    for(let c=0;c<9;c++){
      const cell=document.createElement('input');
      cell.type='text';cell.maxLength=1;
      const fixed=SUDOKU_PUZZLE[r][c]!==0;
      const br=[];
      if(r%3===0)br.push(r===0?'border-top-left-radius:7px':'','border-top:3px solid #1F2937');
      if(r%3===2)br.push(r===8?'border-bottom-left-radius:7px':'','border-bottom:3px solid #1F2937');
      if(c%3===0)br.push('border-left:3px solid #1F2937');
      if(c%3===2)br.push('border-right:3px solid #1F2937');
      cell.style.cssText=`aspect-ratio:1;width:100%;border:none;text-align:center;font-family:'Outfit',sans-serif;font-size:1rem;font-weight:${fixed?800:600};cursor:${fixed?'default':'pointer'};outline:none;transition:background .15s;color:${fixed?'#111827':'#7C3AED'};background:${fixed?'#F9FAFB':'#fff'};${br.join(';')}`;
      if(fixed){cell.value=SUDOKU_PUZZLE[r][c];cell.readOnly=true;}
      else{
        cell.addEventListener('focus',()=>{if(!cell.readOnly)cell.style.background='#EDE9FE';});
        cell.addEventListener('blur',()=>{cell.style.background='#fff';});
        cell.addEventListener('input',()=>{
          const v=parseInt(cell.value);
          if(isNaN(v)||v<1||v>9){cell.value='';return;}
          cell.value=v;incMoves();state[r][c]=v;
          if(v===SUDOKU_SOL[r][c]){cell.style.color='#059669';cell.style.background='#D1FAE5';}
          else{cell.style.color='#DC2626';cell.style.background='#FEE2E2';}
          // check complete
          if(state.every((row,ri)=>row.every((val,ci)=>val===SUDOKU_SOL[ri][ci])))setTimeout(()=>gameWon(40),300);
        });
      }
      grid.appendChild(cell);cells.push(cell);
    }
  }
  board.appendChild(grid);
  const note=document.createElement('p');note.textContent='Verde = correcto · Rojo = incorrecto';note.style.cssText='font-size:.78rem;color:#9CA3AF';
  board.appendChild(note);
}
