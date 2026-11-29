export const profiles:Record<string,string>={
bach:'対位法を駆使し、教会音楽から鍵盤作品まで幅広い音楽を残したバロック時代の作曲家。',
mozart:'オペラ、協奏曲、室内楽などで活躍。旋律の自然な流れと劇的な表現が魅力。',
beethoven:'古典派の形式を発展させ、交響曲やソナタに強い個性と劇的な展開を持ち込んだ。',
chopin:'ピアノを中心に創作し、ポーランドの舞曲や繊細な旋律を独自の音楽へと発展させた。',
rachmaninoff:'ロシア出身の作曲家・ピアニスト。豊かな旋律、重厚な和声、技巧的なピアノ書法が特徴。',
gershwin:'アメリカの劇場音楽とクラシックの両方で活躍。ジャズの語法を協奏的作品にも取り入れた。',
debussy:'音色や和声の響きを重視し、従来の調性や形式にとらわれない表現を探求した。',
ravel:'精緻な管弦楽法と明晰な構成が特徴。舞曲やジャズにも関心を寄せた。',
tchaikovsky:'豊かな旋律と劇的な感情表現で知られ、交響曲、協奏曲、バレエ音楽を残した。',
brahms:'古典的な形式を重視しながら、ロマン派の豊かな和声と緻密な構成を追求した。'
};
export const relationships:Record<string,{id:string;label:string}[]>={beethoven:[{id:'haydn',label:'師'}],haydn:[{id:'beethoven',label:'弟子'}],schumann:[{id:'brahms',label:'若いブラームスを支持'}],brahms:[{id:'schumann',label:'才能を紹介した作曲家'}],rimsky:[{id:'stravinsky',label:'弟子'}],stravinsky:[{id:'rimsky',label:'師'}],faure:[{id:'ravel',label:'弟子'}],ravel:[{id:'faure',label:'師'}],bach:[{id:'cpebach',label:'息子'}],cpebach:[{id:'bach',label:'父'}]};
export function genre(title:string){if(/交響曲/.test(title))return '交響曲';if(/協奏曲/.test(title))return '協奏曲';if(/四重奏|三重奏|五重奏|六重奏|七重奏|八重奏/.test(title))return '室内楽';if(/ソナタ|練習曲|夜想曲|前奏曲|即興曲|マズルカ|ポロネーズ/.test(title))return '器楽曲';if(/ミサ|レクイエム|受難曲|カンタータ/.test(title))return '宗教音楽';if(/序曲|交響詩|管弦楽/.test(title))return '管弦楽';return 'その他・未分類'}
