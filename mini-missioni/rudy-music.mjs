// Traditional melody by Alfonso Maria de' Liguori, transposed from G to C.
// Source: https://abcnotation.com/tunePage?a=trillian.mit.edu%2F~jc%2Fmusic%2Fabc%2FItaly%2Fprogram%2FAdMI%2FAdMI%2F0076
// Durations for the opening of the carol are measured in eighth notes.
export const finaleTitle='Tu scendi dalle stelle';
export const fragmentOrder=['C','A','F','H','E','B','G','D'];
export const finaleBars=[
 [[67,1],[67,2],[69,1],[67,2],[65,1]],
 [[65,1],[64,4],[62,1]],
 [[64,1],[65,1],[67,1],[67,1],[65,1],[64,1]],
 [[62,5],[64,1]],
 [[62,2],[64,1],[65,2],[64,1]],
 [[62,3],[69,2],[69,1]],
 [[67,1],[69,1],[67,1],[65,1],[64,1],[62,1]],
 [[64,5]]
];
export const fragmentByMission={
 'muro-ghiaccio':'C','cassaforte-rudy':'F','archivio-polo':'A',
 'magazzino-regali':'E','premio-pong':'G','indizi-tribuna':'H',
 'valigia-rudy':'D','labirinto-biscotti':'B'
};
export const bonusScores={
 'cassaforte-rudy':{title:'Jingle Bells',bars:[
  [[64,1],[64,1],[64,2]],[[64,1],[64,1],[64,2]],
  [[64,1],[67,1],[60,1],[62,1]],[[64,4]],
  [[65,1],[65,1],[65,1],[65,1]],[[65,1],[64,1],[64,1],[64,1]],
  [[64,1],[62,1],[62,1],[64,1]],[[62,2],[67,2]]
 ]},
 'magazzino-regali':{title:'Inno alla gioia',bars:[
  [[64,1],[64,1],[65,1],[67,1]],[[67,1],[65,1],[64,1],[62,1]],
  [[60,1],[60,1],[62,1],[64,1]],[[64,1.5],[62,.5],[62,2]],
  [[64,1],[64,1],[65,1],[67,1]],[[67,1],[65,1],[64,1],[62,1]],
  [[60,1],[60,1],[62,1],[64,1]],[[62,1.5],[60,.5],[60,2]]
 ]}
};

export function scoreGuess(secret,guess){
 const exact=secret.filter((symbol,i)=>symbol===guess[i]).length;
 return {exact,misplaced:secret.filter(symbol=>guess.includes(symbol)).length-exact};
}
