// Pixel art for the unlocked arcade only. Uppercase tiles take two hits.
export const BRICK_COLORS={g:'#63d391',l:'#a5e06b',r:'#f17a79',y:'#ffce67',b:'#7ec9e8',w:'#e9f4f3',p:'#b69cf4',o:'#eba46b'};
const board=(name,rank,tip,speedScale,paddleW,...art)=>({name,rank,tip,config:{speedScale,paddleW,art:art.map(line=>line.padEnd(13,'.')),boardName:name,tip}});
export const NEW_BRICKS_LEVELS=Object.freeze([
 board('Abete di Lumi','Facile','Una pausa dopo i primi cinque livelli: racchetta larga e rimbalzi tranquilli.',1.05,112,
  '......y','.....ggg','.....glg','....gglgg','...gglglgg','..gglgglggg','..ggggglggg','.....ooo'),
 board('Pacco a sorpresa','Facile','Il nastro dorato fa da bersaglio: mira agli angoli per liberare i bordi.',1.12,108,
  '....yy.yy','.....yyy','..rrrryrrrr','..rrrryrrrr','..yyyyyyyyy','..rrrryrrrr','..rrrryrrrr','..rrrryrrrr'),
 board('Fiocco di neve','Media','I bracci del fiocco sono separati: usa i lati della racchetta per cambiare angolo.',1.19,104,
  '...b..w..b','....b.w.b','..b..bwb..b','...bbwwwbb','wwwwwwwwwwwww','...bbwwwbb','..b..bwb..b','....b.w.b','...b..w..b'),
 board('Cappello di Rudy','Media','Le tessere con due tacche sono rinforzate: servono due colpi.',1.23,100,
  '.........ww','........rrw','......rrrr','.....rrrR','....rrRRr','...rrrRrr','..WWWWWWWWW','..wwwwwwwww'),
 board('Pinguino postino','Media','La busta dorata è rinforzata. I blocchi già liberati restano tali anche al rilancio.',1.26,96,
  '.....bbb','....bbbbb','....bwbwb','....bbobb','...bbwwwbb','..bbbYYYbbb','..b.bwwww.b','....bwwwb','....oo.oo'),
 board('Bastoncino di zucchero','Media','La figura è asimmetrica. Prova a partire dal lato dove vuoi colpire.',1.31,92,
  '.....rrrrr','....rrwwwrr','....rr...rr','.........ww','.......wwww','......rrr','.....rr','....ww','...ww'),
 board('Renna delle nevi','Difficile','I palchi sono rinforzati. Parti dai bordi per raggiungerli.',1.36,88,
  '..O.O...O.O','..OOO...OOO','...O.....O','..ooo...ooo','..ooooooooo','...owowowo','...ooooooo','....oRRRo','.....rrr'),
 board('Trenino dei regali','Difficile','Il tetto e la base del trenino richiedono due colpi.',1.42,84,
  '...pp......ww','...pp.....www','..pprr..GGG.y','..pprr..glg.y','RRRRrr..ggggg','rbrbrrr.gygyg','RRRRRRRRRRRRR','.bb.bb...bb.b'),
 board('Castello di ghiaccio','Difficile','Merli e ponte rinforzati, con una racchetta più stretta.',1.49,80,
  'B.B.B...B.B.B','BBBBB...BBBBB','bwbwb...bwbwb','bwwwBBBBBwwwb','bbbbbbbbbBbbb','bwwwbpppbwwwb','bbbbpppppbbbb','BBBpppppppBBB'),
 board('Stella del Polo','Esperta','La sfida finale: sfera rapida e raggi dorati rinforzati.',1.58,72,
  '......Y','.....YYY','.....yYy','YYYYyyyyyYYYY','.yyYyyyyyYyy','..yyyYyYyyy','...yyYYYyy','...yY...Yy','..YY.....YY')
]);
