export function genre(title: string) {
  if (/交響曲/.test(title)) return '交響曲';
  if (/協奏曲/.test(title)) return '協奏曲';
  if (/四重奏|三重奏|五重奏|六重奏|七重奏|八重奏/.test(title)) return '室内楽';
  if (/ソナタ|練習曲|夜想曲|前奏曲|即興曲|マズルカ|ポロネーズ/.test(title)) return '器楽曲';
  if (/ミサ|レクイエム|受難曲|カンタータ/.test(title)) return '宗教音楽';
  if (/序曲|交響詩|管弦楽/.test(title)) return '管弦楽';
  return 'その他・未分類';
}
