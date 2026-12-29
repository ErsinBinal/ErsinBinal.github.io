// Tik ile Işıl: bölümler. Her parça: x,z sol üst karenin yeri, y yüksekliği, m haritası, n haritadaki harflerin nesneleri.
// Zemin: '.' taş  ',' yosun  '=' tahta  'a b c 1' çeyrek çeyrek yükselen basamak  '#' duvar  'I' parmaklık (Işıl geçer)
// Deniz (yalnız Gelgit): su: { y: alçak su, kat: { sinyal: yüksek su } }. yuz: yüzen parça, suyun bu kadar üstünde durur. iz: Işıl yakınında parlayınca uyanan gizli iz.
const P = { t: 'parilti' };
const BOLUM = [
  {
    ad: 'Uyanış', ozet: 'Işıl yuvaya girince köprü kalkar. Çıkış lambasına birlikte varın.', gok: 'safak',
    giris: '“Köprü inik, kapı kilitli. Harika bir başlangıç,” dedi Işıl. “Ben şu yuvaya girip köprüyü kaldırayım, sen de plakaya bas. Ağırsın ya, işe yarar.”',
    son: 'Kapı gıcırdayarak açıldı. Işıl sevinçten Tik’in çevresinde bir tur attı. “Gördün mü, iki kişi olunca oluyormuş.” Tik biraz düşündü. “Olur,” dedi.',
    ipucu: 'Işıl boşluğun üstünden uçar ama orada yavaş yavaş söner. Tik ağırdır, plakalara basabilir. Parmaklıktan yalnız Işıl geçer.',
    parca: [
      { x: 1, z: 11, m: ['.......', '.,,..,.', ',,T.Y..', '.,.....', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } }, sus: 'rihtim' },
      { x: 10, z: 9, m: [',..', '.S.', '..,'], n: { S: { t: 'soket', s: 's1' } } },
      { x: 3, z: 8, y: -3, m: ['==', '==', '=='], kay: { s: 's1', y: 3, sure: 1, gizli: 1 } },
      { x: -1, z: -1, m: ['.,.........', '.....X...,.', '..,......o.', '#####.#I###', '#...#......', '#.S.#...,..', '##K##...P..', '.,.......,.', ' ......... '], n: { X: { t: 'cikis' }, S: { t: 'soket', s: 's2' }, K: { t: 'kalkan', s: 'p1' }, P: { t: 'plaka', s: 'p1', kalici: 1 }, o: P } },
      { x: 4, z: 2, m: ['#'], kay: { s: 's2', y: -1.7, sure: .6, kapi: 1 } },
      { x: 5, z: 17, y: -.1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 1, z: 16, m: ['  =  ', '  =  ', ' .,. ', '.,A..', ' ... '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -5, z: 10, y: .4, m: ['.,', 'o.'], n: { o: P } }, { x: 12, z: 2, y: .3, m: ['.o', ',.'], n: { o: P } }
    ]
  },
  {
    ad: 'Sal', ozet: 'Işıl dümene girince salı sürer. Sandığı karşı kıyıdaki plakaya götürün.', gok: 'sabah', ates: 1,
    giris: 'Rıhtım bitti, yol da bitti. Kenarda eski bir sal duruyor, motoru çoktan ölmüş. “İçine bir gireyim mi?” dedi Işıl. Sal öksürdü, titredi, uyandı.',
    son: 'Sal kıyıya yaslandı. Tik sandığa baktı, sonra Işıl’a. Tek başına olsa hâlâ öbür kıyıda dikiliyor olurdu. Bunu söylemedi tabii, ama Işıl anladı.',
    ipucu: 'Önce kuzeydeki kristali vurup sandığın kapısını açın. Tik sandığı sala doğru iter. Dümeni bırakınca sal en yakın yere kendiliğinden oturur.',
    parca: [
      { x: 0, z: 6, m: ['..,....', '.,.....', '.T.Y...', '.....,.', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } }, sus: 'rihtim' },
      { x: 7, z: 7, m: ['===', '===', 'D=='], n: { D: { t: 'dumen' } }, sur: { x: [7, 20], z: [-5, 11] }, sal: 1 },
      { x: 1, z: -2, m: ['.,...#', '..B...', '.....#', 'o,...#'], n: { B: { t: 'kutu' }, o: P } },
      { x: 6, z: -1, m: ['#'], kay: { s: 'k1', y: -1.7, sure: .6, kapi: 1 } },
      { x: 10, z: -8, m: ['K'], n: { K: { t: 'kristal', s: 'k1' } } },
      { x: 13, z: 1, y: .2, m: ['2,', '32', '22', ',3', '32', '23', '22', ',2', '32', '23', '22'], kaya: 1 },
      { x: 19, z: -8, y: .2, m: ['22', '32', ',2', '23', '32', '22', '2,', '32', '22'], kaya: 1 },
      { x: 23, z: 2, m: ['..,.#,..', '....#...', '.,..#...', '.P....X.', '....#.,.', '.,..#...', '...,#...'], n: { P: { t: 'plaka', s: 'p1' }, X: { t: 'cikis' } } },
      { x: 27, z: 5, m: ['#'], kay: { s: 'p1', y: -1.7, sure: .6, kapi: 1 } },
      { x: 28, z: -4, m: ['.i,', ' . '], n: { i: { t: 'iz', s: 'z1' } } }, { x: 33, z: -6, y: .1, m: [' ,.. ', '..G..', ' .,Y '], n: { G: { t: 'gorunum', g: 'pas' }, Y: { t: 'yurek' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 16, z: 13, m: ['.o'], n: { o: P } }, { x: 15, z: -8, m: ['o,'], n: { o: P } }
    ]
  },
  {
    ad: 'Çarklar', ozet: 'Işıl çarkın miline girip döndürür. Tik’e yol açın, kolu çekip kuzeye çıkın.', gok: 'ikindi',
    giris: 'Burası fenerin saat odasıymış eskiden. Şimdi çarklar gökyüzünde öyle asılı kalmış. “Bunu çevirince öteki de dönüyor. Ama ters!” Işıl’ın pek hoşuna gitti.',
    son: 'Son çark da yerine oturdu: tak. Uzaktaki kulede, yıllardır kıpırdamayan bir dişli kıpırdadı. İkisi de duydu, ikisi de bir şey demedi.',
    ipucu: 'Tik çarkın üstündeyken de döndürebilirsiniz. Işıl milin içindeyken sağa ya da sola bastıkça çark çeyrek tur döner. Kol doğudaki adada.',
    parca: [
      { x: 1, z: 7, m: ['  .  ', '.,...', '.T.Y.', ',..,.', ' ... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { id: 'c1', x: 0, z: 0, rot: 1, m: ['       ', '       ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c3' }, cark: 1 },
      { id: 'c2', x: 7, z: 0, rot: 1, m: ['   =   ', '   =   ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c4' }, cark: 1 },
      { id: 'c3', x: 7, z: -7, rot: 0, m: ['       ', '       ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c1' }, cark: 1 },
      { id: 'c4', x: 0, z: -7, rot: 2, m: ['       ', '       ', '  ===  ', '  =M===', '  ===  ', '   =   ', '   =   '], n: { M: { t: 'mil' } }, don: { bagli: 'c2' }, cark: 1 },
      { x: 14, z: 1, m: [' .,.', '...o', '..L.', ',...', ' .. '], n: { L: { t: 'kol', s: 'k' }, o: P } },
      { x: 0, z: -12, m: ['.,.....', '...X.,.', '###.###', '.......', ' ,...  '], n: { X: { t: 'cikis' } } },
      { x: 3, z: -10, m: ['#'], kay: { s: 'k', y: -1.7, sure: .6, kapi: 1 } },
      { x: -3, z: 2, m: ['.i', '.,', ',.'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -7, z: 2, m: [' ,..', 'A.,.', ' ...'], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -4, z: -5, m: ['.,', ',o'], n: { o: P } }, { x: 16, z: -5, y: .5, m: ['o.', '.,'], n: { o: P } }
    ]
  },
  {
    ad: 'Karanlık Bahçe', ozet: 'Işıl lambaya girince ışın yanar. Tik aynaları çevirip ışını alıcıya ulaştırsın.', gok: 'gece', karanlik: 1,
    giris: 'Güzel bir bahçeymiş burası. Fener sönünce gölgeler taşınmış. “Benden korkuyorlar,” dedi Işıl gururla. “Benden korkmuyorlar,” dedi Tik.',
    son: 'Işın bahçeyi boydan boya geçti, gölgeler duvarların içine kaçıştı. Yukarıda, kulenin kapısı aralandı. “Orada biri mi var?” “Yok,” dedi Tik. “Bizi bekliyor.”',
    ipucu: 'Tik aynanın yanında düğmeye bastıkça ayna döner. Yoldaki sandığı itin. Gölgeler Işıl’a yaklaşınca erir, ama Işıl lambadayken Tik yalnız kalır.',
    parca: [
      { x: 0, z: 0, m: ['..,.......,#...', '..,A....R....X.', '.,.........#..,', '......G..,.####', '...A.........F.', '..,..,C....,..G', '#######.#######', '.,.........,...', '...L......,A.,.', '..,....B.......', '.T...,.........', '..Y..,.....R1..'.replace('R1', 'Q.'), ' .,.....,..... '],
        n: { T: { t: 'tik' }, Y: { t: 'isil' }, L: { t: 'fener', yon: 1 }, A: { t: 'ayna', yon: 0 }, Q: { t: 'alici', s: 'r1', kalici: 1 }, R: { t: 'alici', s: 'r2', kalici: 1 }, F: { t: 'fener', yon: 3 }, C: { t: 'kayit' }, G: { t: 'golge' }, X: { t: 'cikis' }, B: { t: 'sus' } } },
      { x: 7, z: 6, m: ['#'], kay: { s: 'r1', y: -1.7, sure: .8, kapi: 1 } }, { x: 11, z: 1, m: ['#'], kay: { s: 'r2', y: -1.7, sure: .8, kapi: 1 } },
      { x: -2, z: 12, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -5, z: 9, m: [' .,..', '.G.,.', ' ,...'], n: { G: { t: 'gorunum', g: 'ay' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -4, z: 3, m: ['.o', ',.'], n: { o: P } }, { x: 17, z: 9, m: [',.', 'o.'], n: { o: P } }, { x: 4, z: 15, m: ['.o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Fener', ozet: 'Kulenin çevresinden yukarı çıkın, feneri birlikte yakın.', gok: 'gunbatimi', ates: 1, kule: 1,
    giris: 'İşte kule. Merdiven yok, asansörler bozuk. Tik yukarı baktı, baktı, baktı. “Yüksek,” dedi. Işıl güldü. “Sen sadece aşağı bakma.”',
    son: 'Işıl fenere girdi, Tik merceği çevirdi. Işık bütün adaların üstünden geçti. Rıhtımda bir lamba yandı, çarklarda bir tane, bahçede bir tane daha. Işıl orada kalabilirdi, orası onun eviydi. Ama çıkıp Tik’in yanına döndü. Fener bu kez sönmedi.', sonBas: 'Fener yandı',
    ipucu: 'Asansörlerin yuvaları kulenin dışındaki adacıklarda. Kuzeydeki köprü kristali vurunca kısa süre açık kalır. Batıdaki salı Işıl sürer.',
    parca: [
      { x: -6, z: 4, m: ['..,......abc1', '.......T.abc1', '.,.....Y.abc1'], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 4, z: -1, y: 1, m: ['..,', '.C.', ',..', '...', '...'], n: { C: { t: 'kayit' } } },
      { x: 4, z: -4, y: 1, m: ['===', '===', '==='], kay: { s: 'a1', y: 1.5, sure: 1.6 } },
      { x: 9, z: -4, y: 1.4, m: [',.', 'S.', '.,'], n: { S: { t: 'soket', s: 'a1' } } },
      { x: 4, z: -6, y: 2.5, m: ['.C,', '...'], n: { C: { t: 'kayit' } } },
      { x: 1, z: -6, y: -.5, m: ['===', '==='], kay: { s: 'k1', y: 3, sure: .7, gizli: 1 } },
      { x: 3, z: -13, y: 2.5, m: ['K'], n: { K: { t: 'kristal', s: 'k1', sure: 6 } } },
      { x: -6, z: -6, y: 2.5, m: ['.C...,.', '....,..', '...,...'], n: { C: { t: 'kayit' } } },
      { x: -6, z: -3, y: 2.5, m: ['===', '=D=', '==='], n: { D: { t: 'dumen' } }, sur: { x: [-6, -6], z: [-3, 1], v: 2.6 }, sal: 1 },
      { x: -6, z: 4, y: 2.5, m: ['..abc1', '..abc1', 'C.abc1'], n: { C: { t: 'kayit' } } },
      { x: 0, z: 4, y: 3.5, m: ['===', '===', '==='], kay: { s: 'a2', y: 1.4, sure: 1.6 } },
      { x: 1, z: 9, y: 3.6, m: ['.S.'], n: { S: { t: 'soket', s: 'a2' } } },
      { x: -3, z: -3, y: 4.9, kalin: 7, m: ['.......', '.......', '.......', '...X...', '.......', '.......', '.......'], n: { X: { t: 'cikis', fener: 1 } }, govde: 1 },
      { x: -12, z: 8, y: .2, m: ['i,'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -13, z: 3, y: .3, m: [' Y. ', '.,A.', ' .. '], n: { A: { t: 'anahtar' }, Y: { t: 'yurek' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 9, z: 3, y: 1, m: ['.o'], n: { o: P } }, { x: -1, z: -11, y: 2.6, m: ['o,'], n: { o: P } }, { x: -10, z: 1, y: 3, m: [',o'], n: { o: P } }
    ]
  },
  {
    ad: 'Gece Güvesi', ozet: 'Güve ışığa gelir. Işıl onu lambaya çeksin, Tik başını yandan vursun.', gok: 'gece', karanlik: 1, ates: 1,
    boss: { ev: [{ x: 6, z: 18 }, { x: 6, z: 5 }], iskele: { x: 6, z: -7.5 }, tur: 34 },
    asama: ['Güve ışığa gelir. Işıl onu lambaya çeksin, Tik başını yandan vursun.', 'Işını aynalarla çanın altındaki tüneğe taşıyın. Güve konunca Tik kolu çeksin.', 'Güve yere serildi. İkiniz de sırtına çıkın.', 'Işıl kora girince bir dikenin kalkanı düşer. Tik o dikeni vursun, rüzgârda plakaların arkasına saklansın.', 'Güve yuvasına indi. Tik plakaya bassın, Işıl yuvadaki lambayı yaksın.'],
    giris: 'Fener yanınca uyanan yalnız adalar değilmiş. Karanlıktan ada kadar bir güve havalandı. Sırtına üç kara diken batmış. “Kızgın değil o,” dedi Işıl. “Canı yanıyor.”',
    son: 'Son diken de çıktı. Güve uzun uzun soludu, sonra kanatlarını yere serdi. Tik elini yavaşça uzatıp başına koydu. O geceden sonra feneri üçü bekledi.', sonBas: 'Güve dindi',
    ipucu: 'Önden atılan ışık güvenin alnından seker, lambanın kuzeyine ya da güneyine geçip yandan vurun. Yerde halka görünce kaçın. Sırtındaki ikinci dikenin iki yanında ince çubuklar var, Işıl aralarından öne geçer.',
    parca: [
      { x: 0, z: 14, m: ['   .......   ', '   .....,.#  ', '...,..S...,  ', 'L...........M', '.....,....#..', '..,...C...,..', ' ..,.T.Y.... ', '  ..,......  '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, C: { t: 'kayit' }, S: { t: 'sus' }, L: { t: 'lamba', kon: [-1, 0] }, M: { t: 'lamba', kon: [1, 0] } } },
      { x: 0, z: 14, m: [' ..', '.,.'], kay: { s: 'b1', y: -26, sure: 2.4, dus: 1 } }, { x: 11, z: 14, m: ['. ', ',.', '..'], kay: { s: 'b1', y: -26, sure: 2.8, dus: 1 } },
      { x: 5, z: 11, y: -3, m: ['===', '===', '==='], kay: { s: 'b1', y: 3, sure: 1, gizli: 1 } },
      { x: 0, z: 0, m: ['  .........  ', ' ,.........  ', '..,....V..,..', '..R......A...', '.,...........', '......S......', '..,...C...,..', ' ..........., ', '.F.......B.,.'], n: { V: { t: 'kol', s: 'cn', sure: 2 }, R: { t: 'alici', s: 'tn', tunek: 1, kon: [-1, 0] }, A: { t: 'ayna', yon: 0 }, B: { t: 'ayna', yon: 3 }, S: { t: 'sus' }, C: { t: 'kayit' }, F: { t: 'fener', yon: 1 } } },
      { x: 1, z: 9, m: ['.,..   ...,', '  ..   ..  '], kay: { s: 'b2', y: -26, sure: 2.4, dus: 1 } }, { x: 5, z: 9, m: ['...', '...'], kay: { s: 'b2', y: -26, sure: 3, dus: 1 } },
      { sirt: 1, x: 3, z: -14, m: ['  .3.  ', ' ..... ', ' ..#.. ', '...F...', 'II#2#II', '.......', '.#...#.', '.......', '###1###', '.......', '..#.#..', '...E...', ' .G... ', '  ...  '], n: { 1: { t: 'kristal', diken: 1, kalk: 'e1' }, 2: { t: 'kristal', diken: 1, kalk: 'e2' }, 3: { t: 'kristal', diken: 1, kalk: 'e3' }, E: { t: 'soket', s: 'e1', kor: 1 }, F: { t: 'soket', s: 'e2', kor: 1 }, G: { t: 'soket', s: 'e3', kor: 1 } } },
      { x: -66, z: 0, m: ['  .....  ', ' .,...P. ', '....,....', ' ,..Y..  ', '  .,...  '], n: { P: { t: 'plaka', s: 'yv' }, Y: { t: 'yuva', s: 'yv' } } },
      { x: 16, z: 15, y: .2, m: ['Y.'], n: { Y: { t: 'yurek' } } }, { x: 6, z: 23, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 3, z: 25, m: [' .,.. ', '..G.,.', '  ..  '], n: { G: { t: 'gorunum', g: 'guve' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -5, z: 21, y: .4, m: ['.o', ',.'], n: { o: P } }, { x: 15, z: 7, y: .5, m: ['o,'], n: { o: P } }, { x: 17, z: 20, y: .3, m: ['o.'], n: { o: P } }
    ]
  },
  // --- 2. gezegen: Gelgit
  {
    ad: 'Kıyı', gez: 1, ozet: 'Ay taşı denizi kabartır. Yüksek su Tik’i kaldırır, alçak su Işıl’a yol açar.', gok: 'mercan', su: { y: -1.35, kat: { s1: -.35 }, v: .55 },
    giris: 'Güve ikisini kuma bıraktı. Karşıda deniz var ama kıpırdamıyor, tabaktaki çorba gibi. Işıl kıyıdaki taşa dokundu. “Aa, bu hâlâ sıcak!”',
    son: 'Deniz derin bir soluk aldı ve geri çekildi. “Burada fener yok,” dedi Tik. “Yok,” dedi Işıl. “Ama biri bize ışıkla el salladı. Bulalım onu.”',
    ipucu: 'Işıl ay taşındayken su yükselir, yüzen yapraklar da onunla kalkar. Işıl çıkınca su çekilir ve alçaktaki kayalar görünür. Su altındaki yuvaya girilemez.',
    parca: [
      { x: 0, z: 6, m: ['..,....', '.,...,.', '.T.Y...', ',....,.', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 2, z: -2, y: -1, m: [',.,', '.,,', ',,.', ',.,', ',,,', 'aaa', 'bbb', 'ccc'] },
      { x: 2, z: -5, y: -1, m: ['===', '===', '==='], yuz: .15 },
      { x: 8, z: -1, y: .1, m: ['.S', ',.'], n: { S: { t: 'soket', s: 's1', ay: 1 } } },
      { x: 1, z: -10, m: ['.,...,', '......', '..C.,.', ',.....', '.,..,.'], n: { C: { t: 'kayit' } } },
      { x: 7, z: -9, y: -2.4, m: ['===', '===', '==='], yuz: .15 }, { x: 10, z: -10, y: -2.4, m: ['===', '===', '==='], yuz: .15 }, { x: 13, z: -9, y: -2.4, m: ['==', '=='], yuz: .15 },
      { x: 12, z: -5, y: -1, m: [',S,', ' , '], n: { S: { t: 'soket', s: 's2' } } },
      { x: 15, z: -12, m: ['...#...', '.,.#.,.', ',.....X', '...#...', '.,.#,..', '...###.'], n: { X: { t: 'cikis' } } },
      { x: 18, z: -10, m: ['#'], kay: { s: 's2', y: -1.7, sure: .6, kapi: 1 } },
      { x: 0, z: 0, y: -1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -5, z: -2, y: -1, m: [' ,.,  ', ',.A,,,', ' ,,.  '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 9, z: 5, y: .2, m: ['.o'], n: { o: P } }, { x: 12, z: -14, y: -1, m: ['o,'], n: { o: P } }, { x: 19, z: -4, y: .3, m: ['o.', '.,'], n: { o: P } }
    ]
  },
  {
    ad: 'Yengeç Körfezi', gez: 1, ozet: 'Yengeç ışığın peşinden gider. Işıl onu plakaya çeksin, Tik suyu yükseltsin.', gok: 'mercan', su: { y: -1.35, kat: { k: -.35 }, v: .6 },
    giris: 'Kaya sandıkları şey yürüdü. Yengeçmiş. Işıl sağa uçtu, yengeç sağa gitti. Işıl sola uçtu, yengeç sola. “Tik! Galiba bir arkadaşım oldu.”',
    son: 'Su çekilince yengeçler yine kıpırdandı. En büyüğü kıskacını kaldırdı. Tik de kolunu kaldırdı. Öylece durdular biraz. İki ağır, iki sessiz.',
    ipucu: 'Yengeçler su altında kalınca olduğu yerde uyur. Kolun biri çekilince ötekisi de döner. Işıl duvar oyuğundaki lambaya girerse yengeç önünde bekler.',
    parca: [
      { x: 0, z: 8, m: ['..,....', '.,...V.', '.T.Y.,.', ',......', ' .,... '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, V: { t: 'kol', s: 'k' } } },
      { x: 0, z: -3, y: -1, m: ['          #L# ', '  ,,,.,.,,.,, ', ' ,.,,,,,,,,P,,', ',,,.,,G,,,,,,,', '.,,,,,,.,,,,.,', ',,,.,,,,,,.,,,', ',,.,,,,,,,,,, ', ',,,.,,.,,,,,, ', ',,aaa,,,,,,,, ', ',,bbb,,.,,,,  ', ',,ccc,,,,,,   '], n: { L: { t: 'lamba', kon: [0, 1] }, P: { t: 'plaka', s: 'p1' }, G: { t: 'golge', tur: 'yengec' } } },
      { x: 7, z: 8, y: -1.2, m: ['===', '===', '==='], yuz: .15 }, { x: 10, z: 8, y: -1.2, m: ['===', '===', '==='], yuz: .15 }, { x: 13, z: 8, y: -1.2, m: ['==', '=='], yuz: .15 },
      { x: 15, z: 2, m: ['..,..,.', '..V....', '.,...,.', ',.,....', '###.###', '..,....', '.,.C..,', '....,..', ' .,... '], n: { V: { t: 'kol', s: 'k' }, C: { t: 'kayit' } } },
      { x: 18, z: 6, m: ['#'], kay: { s: 'p1', y: -1.7, sure: .7, kapi: 1 } },
      { x: 12, z: -9, y: -1, m: ['          #L#', '   ,,.,,,,,,,', ',cba,,,,,,.,,'.replace(',cba', 'cba,'), 'cba,,,.,,G,,,', 'cba,.,,,,,,,,', '   ,,,,,,.,,,', '   ,,.,,,,,, ', '    ,,,,,,,  ', '     aaa,,   ', '     bbb,    ', '     ccc     '], n: { L: { t: 'lamba', kon: [0, 1] }, G: { t: 'golge', tur: 'yengec' } } },
      { x: 5, z: -9, m: [' .,... ', '..X..,.', '.,.....', ',....,.', ' ..,.. '], n: { X: { t: 'cikis' } } },
      { x: -2, z: 12, y: .1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -7, z: 9, m: ['  ,,.  ', ' ,G.,,,', '  ,,,, '], n: { G: { t: 'gorunum', g: 'dalgic' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 25, z: 5, y: .3, m: ['.Y'], n: { Y: { t: 'yurek' } } },
      { x: -3, z: 2, y: -.6, m: ['o,'], n: { o: P } }, { x: 10, z: 14, y: .3, m: ['.o'], n: { o: P } }, { x: 8, z: -14, y: .2, m: ['o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Batık', gez: 1, ozet: 'Sandığı alçak suda hendeğin ucuna itin. Su yükselince sandık yüzer, plakaya çıkarın.', gok: 'firtina', ates: 1, su: { y: -1.35, kat: { m: -.12, p: -.12 }, v: .6 },
    giris: 'Kuma oturmuş koca bir gemi. Yelkeni yamalı ama dümeni sağlam. Uzakta mavi ışık bir daha yandı. “Kaptan kim olacak?” dedi Işıl ve cevabı beklemedi.',
    son: 'Gemi yıllar sonra bir kıyıya yanaştı. Güverteye tık diye bir kabuk düştü. İçinde küçücük bir ay ışığı vardı. Işıl onu Tik’e uzattı. “Senin olsun. Ben zaten parlıyorum.”',
    ipucu: 'Tik doğudaki rampadan hendeğe iner ve sandığı batıya iter. Tik yukarı çıktıktan sonra Işıl ay taşına girsin. Denizde kapıların zincir kristallerini Tik vurur, ikincisi kısa süre açık kalır.',
    parca: [
      { x: 0, z: 6, m: ['.....,....', '.,..C...,.', '..T.Y.,...', ',......,..', ' .,....., '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, C: { t: 'kayit' } } },
      { x: 1, z: 5, y: -1, m: [',,.B,abc'], n: { B: { t: 'kutu' } } },
      { x: -3, z: 1, m: ['###...', '#Y#.,.', '#.Z..,', '####P.'], n: { P: { t: 'plaka', s: 'p' }, Z: { t: 'catlak' }, Y: { t: 'yurek' } } },
      { x: -4, z: 7, y: .1, m: ['.', 'S', ','], n: { S: { t: 'soket', s: 'm', ay: 1 } } },
      { x: 10, z: 4, y: -1.1, m: [' = ', '===', '=D=', '===', '===', '===', '==='], n: { D: { t: 'dumen' } }, yuz: .15, sur: { x: [10, 25], z: [-29, 5], v: 4 }, gemi: 1 },
      { x: 5, z: -4, y: -1.2, m: ['3,232', ' 32  ', ' 2   '], kaya: 1 }, { x: 14, z: -4, y: -1.2, m: ['23223322332323', ' 3223  3223 32', '  2     2    '], kaya: 1 },
      { x: 10, z: -4, m: ['####'], kay: { s: 'k1', y: -2.4, sure: .8, kapi: 1 } }, { x: 9, z: -1, y: .1, m: ['K'], n: { K: { t: 'kristal', s: 'k1' } } },
      { x: 6, z: -15, y: -1.2, m: [' 2', '32', '23', '32', '2 ', '3 '], kaya: 1 }, { x: 13, z: -15, y: -1.2, m: ['223 ', '3232'], kaya: 1 },
      { x: 9, z: -20, y: -1.2, m: ['32322322', ' 2232232', '  32  2 '], kaya: 1 }, { x: 22, z: -20, y: -1.2, m: ['232323', '3223 2', ' 22   '], kaya: 1 },
      { x: 17, z: -20, m: ['#####'], kay: { s: 'k2', y: -2.4, sure: .6, kapi: 1 } }, { x: 23, z: -16, y: .1, m: ['K'], n: { K: { t: 'kristal', s: 'k2', sure: 9 } } },
      { x: 15, z: -33, m: ['..,....,.', '.,..X....', '.....,...', ',...C..,.'], n: { X: { t: 'cikis' }, C: { t: 'kayit' } } },
      { x: 26, z: -9, y: .1, m: ['i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 28, z: -11, m: [' ,.,.', '.,A.,', ' ,,. '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 3, z: -8, y: .1, m: ['i'], n: { i: { t: 'iz', s: 'z2' } } }, { x: -3, z: -11, m: [' ,,. ', ',G.,,', ' ,,, '], n: { G: { t: 'gorunum', g: 'medusa' } }, kay: { s: 'z2', y: 0, sure: 1, gizli: 1 } },
      { x: 15, z: 9, y: .2, m: ['.o'], n: { o: P } }, { x: 3, z: -13, y: .1, m: ['o,'], n: { o: P } }, { x: 27, z: -23, y: .2, m: ['.o'], n: { o: P } }
    ]
  },
  {
    ad: 'Ay Kuyusu', gez: 1, ozet: 'Su kat kat yükselecek. Her katta bir mühür açın, yükselmeden önce Tik salda olsun.', gok: 'firtina', ates: 1, kuyu: 1, su: { y: -1.45, kat: { a: -.25, l: -.25, b: 1.25, c: 2.75 }, v: .5 },
    giris: 'Işık buradan geliyormuş meğer. Dibi görünmeyen bir kuyu, en tepede sönük bir ay. “Ay uyuyunca deniz de uyumuş,” dedi Işıl. “Hadi, uyandıralım şunları.”',
    son: 'Ay yandı, deniz kıpırdadı, kuyunun duvarlarında binlerce minik ışık belirdi. Hepsi birden göz kırptı. Işıl fısıldadı: “Bizi çağıranlar bunlarmış. Tik, bunlar bebek!”', sonBas: 'Deniz uyandı',
    ipucu: 'Birinci kat: Işıl ay taşında beklerken Tik kolu çekip suyu kilitler. İkinci kat: Tik aynayı çevirir, sala döner, Işıl en son lambaya girer. Üçüncü kat: Işıl yuvaya girince kristalin kapağı iner, Tik saldan vurur.',
    parca: [
      { x: -2, z: -2, y: -1.3, m: ['=====', '=====', '=====', '=====', '====='], yuz: .15, yuvar: 1 },
      { x: -6, z: 1, y: -1.2, m: ['.,. ', 'T.Y.', '.,..', '.C,.', ' ...'], n: { T: { t: 'tik' }, Y: { t: 'isil' }, C: { t: 'kayit' } } },
      { x: 3, z: 0, y: -.4, m: ['.,.', '.S.', ',..'], n: { S: { t: 'soket', s: 'a', ay: 1 } } },
      { x: -2, z: -5, m: ['..,V.', '.C...', ',...,'], n: { V: { t: 'kol', s: 'l' }, C: { t: 'kayit' } } },
      { x: 3, z: -6, m: ['.,..,.', '..,.A.', '.....,', '.  ...'], n: { A: { t: 'ayna', yon: 0 } } },
      { x: -7, z: -6, m: ['.,.. ', '.R,..', '.,...', ' ....'], n: { R: { t: 'alici', s: 'b', kalici: 1 } } },
      { x: 6, z: -2, m: ['..,', '.F.', ',..'], n: { F: { t: 'fener', yon: 0 } } },
      { x: -5, z: -2, y: 1.5, m: ['.,.', '.C.', ',..', '...'], n: { C: { t: 'kayit' } } },
      { x: 4, z: 3, y: 1.6, m: ['.S.', ' , '], n: { S: { t: 'soket', s: 'c1' } } },
      { x: 0, z: 8, y: 1.4, m: ['K'], n: { K: { t: 'kristal', s: 'c' } } }, { x: -1, z: 6, y: 1.4, m: ['###'], kay: { s: 'c1', y: -1.9, sure: .5, kapi: 1 } },
      { x: 3, z: -6, y: 3, m: ['.,  ', ',.  ', '..,.', '.,P.', '...,', '.,..'], n: { P: { t: 'plaka', s: 'pp', kalici: 1 } } },
      { x: -4, z: -11, y: 3, m: ['..,...,', '...X...', '.,.....', '###.###', '..,.,..', '.,...,.'], n: { X: { t: 'cikis', ay: 1 } } }, { x: -1, z: -8, y: 3, m: ['#'], kay: { s: 'pp', y: -1.7, sure: .7, kapi: 1 } },
      { x: 5, z: 6, y: -1.2, m: [',i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 1, z: 7, y: -1.2, m: [' ,.. ', '.A.,,', ' ,.. '], n: { A: { t: 'anahtar' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: -10, z: 0, y: -1, m: ['o.'], n: { o: P } }, { x: 11, z: -4, y: .2, m: ['.o'], n: { o: P } }, { x: -9, z: -3, y: 2.8, m: ['o.'], n: { o: P } }
    ]
  },
  // --- gizli bölümler: gezegenin üç anahtarı bulununca açılır
  {
    ad: 'Kayıp Atölye', gizli: 0, odul: 'altin', ozet: 'Ortadaki çarkın aynası ışını iki alıcıya da göndersin. Çarkı Işıl döndürür, aynayı Tik.', gok: 'gece', atolye: 1,
    giris: 'Üç anahtar, tek kapı. İçerisi toz içinde, raflarda sıra sıra makineler uyuyor. Hepsi Tik’e benziyor. Tik kapıda kalakaldı.',
    son: 'Raflardaki ekranlar birer birer yandı. Tik uzun uzun baktı onlara. Işıl ilk kez hiç konuşmadı, yanına gelip durdu yalnızca. Sonra Tik, “Kardeşler,” dedi.', sonBas: 'Atölye uyandı',
    ipucu: 'Mil çarkı uzaktan döndürür. Tik çarkın göbeğine çıkıp aynayı çevirebilir. Çark dönünce ayna da döner. Alıcılar bir kez yanınca yanık kalır.',
    parca: [
      { x: 0, z: 7, m: ['..,...,..', '.,..F..,.', '.T.Y..M..', ',......,.', ' .,..... '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, F: { t: 'fener', yon: 0 }, M: { t: 'mil', hedef: 'q' } } },
      { id: 'q', x: 1, z: 0, rot: 1, m: ['       ', '       ', '  ===  ', '  =A===', '  ===  ', '   =   ', '   =   '], n: { A: { t: 'ayna', yon: 0 } }, don: {}, cark: 1 },
      { x: -4, z: 1, m: ['.,.', '...', '.R.', ',..', '...'], n: { R: { t: 'alici', s: 'r1', kalici: 1 } } }, { x: 10, z: 1, m: ['.,.', '...', '.R.', ',..', '...'], n: { R: { t: 'alici', s: 'r2', kalici: 1 } } },
      { x: 0, z: -6, m: ['.,.....,.', '...,X....', '.,.....,.', '####.####', '..,...,..', '.,.....,.'], n: { X: { t: 'cikis' } } }, { x: 4, z: -3, m: ['#'], kay: { s: 'r1+r2', y: -1.7, sure: 1, kapi: 1 } },
      { x: -5, z: 10, m: ['.o'], n: { o: P } }, { x: 12, z: -4, m: ['o,'], n: { o: P } }, { x: -4, z: -4, m: ['o.'], n: { o: P } }
    ]
  },
  {
    ad: 'Ayın Arkası', gizli: 1, odul: 'kutup', ozet: 'Sekiz parıltının hepsini toplayın, kapı açılsın.', gok: 'ay', ay: 1,
    giris: 'Son anahtar kapı değil, gökyüzünü açtı. Şimdi ayın arkasındalar. Aşağıda Gelgit, avuca sığacak mavi bir bilye. “Bağırsam duyarlar mı?” dedi Işıl. “Hayır,” dedi Tik. Işıl yine de bağırdı.',
    son: 'Sekiz parıltı bir araya geldi, gökyüzüne yapıştı kaldı. Artık oradan bakan herkes iki küçük yıldız görecek, yan yana. Biri biraz fazla kırpışıyor. Hangisi olduğunu biliyorsunuz.', sonBas: 'Yan yana iki yıldız',
    ipucu: 'Uzak kayalara yalnız Işıl varır, aralarda durup enerjisini doldursun. Batıdaki kalkanı Tik plakada durarak açar. Doğudaki yuvaya Işıl girince basamak yükselir.',
    parca: [
      { x: 0, z: 0, m: ['   ..,...,..   ', '  ...... .....  '.slice(0, 15), '.o... ...,.....', '......   ......', '..,......P..o..', '.....,.........', '..   ....T.Y...', '.     ..,....,.', '..   ..........', ' ....,....,....', '   ........    '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, P: { t: 'plaka', s: 'p1' }, o: P } },
      { x: -4, z: 3, m: ['###', '#oK', '###'], n: { K: { t: 'kalkan', s: 'p1' }, o: P } }, { x: -1, z: 4, m: ['.'] },
      { x: 15, z: 4, y: -.02, m: ['==', '=='], kay: { s: 's1', y: 1.6, sure: 1.2 } }, { x: 17, z: 3, y: 1.6, m: [' .,', '.o.', '.. '], n: { o: P } }, { x: 17, z: 9, y: .2, m: ['.S'], n: { S: { t: 'soket', s: 's1' } } },
      { x: 3, z: -5, y: .3, m: ['.,', '..'] }, { x: -1, z: -8, y: .5, m: ['o.'], n: { o: P } }, { x: 11, z: -5, y: .4, m: ['.o'], n: { o: P } },
      { x: 2, z: 14, y: .2, m: ['.,'] }, { x: -3, z: 17, y: .4, m: ['o.'], n: { o: P } }, { x: 12, z: 14, y: .3, m: ['.o'], n: { o: P } },
      { x: 5, z: -4, m: [' ... ', '..X..', ' ... '], n: { X: { t: 'cikis' } } }, { x: 7, z: -1, m: ['#'], kay: { s: 'hepsi', y: -1.7, sure: 1, kapi: 1 } }, { x: 6, z: -1, m: ['# #'] }
    ]
  },
  {
    ad: 'Dipteki Dev', gez: 1, ozet: 'Kol Tik’in durduğu yere iner. Işıl mengenenin yuvasına girince kolu kıstırır.', gok: 'firtina', su: { y: -6.4, ilk: -.35, kat: { dolu: -.35 }, v: .8 },
    boss: { ahtapot: 1, ev: { x: 7, z: -9 }, orta: { x: 34, z: 4 }, sinir: [0, 14], zincir: [{ x: 43, z: -1 }, { x: 24, z: -2 }], iner: { x: 34, z: 16 }, dip: { z: 0 }, kol: [{ x: 28, z: 10.4 }, { x: 40, z: 8 }, { x: 36, z: 5.6 }], yuva: { y: 4, z: -7 } },
    asama: ['Tik mengenenin hizasında dursun, gölge belirince yana kaçsın. Işıl yuvadayken inen kol kıstırılır, Tik de kilidi açar.', 'Ada batıyor. İkiniz de gemiye binin.', 'Işıl gemiyi zincirli kayaya yanaştırsın. Tik zıpkının başına geçip zincire nişan alsın ve atsın. Saplanınca Tik asılsın, Işıl gemiyi kayadan uzağa sürsün. Kol inerken gemi yana kaysın, kol boşa insin. Gerilim dolunca zincir kopar.', 'Deniz çekildi, dev kuma oturdu. Artık saldırmıyor. Işıl kolların ışıklı ucunda parlasın, Tik altından geçip son kilide varsın.', 'Dev avucunu açtı, ikiniz de üstüne çıkın. Yukarıda Tik kolu çeksin, Işıl soluk yumurtaya girsin.'],
    giris: 'Ay yanınca deniz uyandı. Dipte uyuyan da. Kolları ada boyunda, her birine batık gemilerin zinciri dolanmış. “Kuyuya geliyor,” dedi Işıl. “Bebeklerin olduğu yere!”',
    son: 'Meğer bebekler onunmuş. Tik ile Işıl’ı da bunun için çağırmışlar: anneleri zincirlerinden kurtulsun diye. Işıl en soluk yumurtaya dokundu, hepsi birden ışıdı. Dev de yıllar sonra ilk kez gözünü kapatıp uyudu.', sonBas: 'Dev uyudu',
    ipucu: 'Dev, Tik’in ağır adımlarını duyar, Işıl’ı fark etmez. Yerdeki kolun içinden geçilmez, kilide iki yanından da uzanılır. Girdabın ortasına yaklaşmayın.',
    parca: [
      { x: 0, z: 0, m: [' U,.,. ...,.U. ', '.,,...,,....,,.', '..,.....,......', '...K..,,...K..,', ',,......,,.....', '.,,,....,....,,', '.....T..Y...,,.', '.S..,,...,,..U.', ' .,,.... ..,.. '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, K: { t: 'mengene' }, U: { t: 'sus' }, S: { t: 'soket', s: 'm1' } } },
      { x: 11, z: 10, y: .1, m: [' . ', '.S,', ' , '], n: { S: { t: 'soket', s: 'm2' } } },
      { x: 5, z: 9, m: ['.,.,.', ' ... '], kay: { s: 'b1', y: -26, sure: 2.6, dus: 1 } }, { x: -1, z: 2, m: ['.', ',', '.', '.'], kay: { s: 'b1', y: -26, sure: 3, dus: 1 } },
      { x: 15, z: 2, y: -6, m: [' = ', '===', '=D=', '===', '=H=', '===', '==='], n: { D: { t: 'dumen' }, H: { t: 'kanca' } }, yuz: .15, sur: { x: [15, 50], z: [-9, 20], v: 4.6, s: 'b2' }, gemi: 1 },
      { x: 42, z: -2, y: -1.2, m: ['232', '333', '23 '], kaya: 1 }, { x: 23, z: -3, y: -1.2, m: ['323', '333', ' 32'], kaya: 1 },
      { cukur: 1, x: 26, z: -2, y: -6, m: ['    ,,,,,,,,,    ', '  ,,,,,,,,,,,,,  ', ' ,,,,,,,,,,,,,,, ', ' ,,,,,,,,,,,,,,, ', ',,,,,,,,,,,,,,,,,', ',,,,,,,,L,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',o,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,,,', ',,,,,,,,,,,,,,,, ', ' ,,,,,,,,,,,,,,, ', '  ,,,,,,,,,,,,,  '], n: { L: { t: 'kilit' }, o: P } },
      { el: 1, x: 32, z: 2, y: -5.75, m: [' ... ', '.....', '.....', '.....', ' ... '] },
      { x: 30, z: -16, y: 4, kalin: 11, yuvasi: 1, m: ['  ..,..  ', ' .,...,. ', '....Y....', '.,......,', '.....V...', ',..,...,.', ' ..,.... '], n: { Y: { t: 'yuva', s: 'yv', yumurta: 1 }, V: { t: 'kol', s: 'yv' } } },
      { x: -4, z: 7, y: .1, m: ['i,'], n: { i: { t: 'iz', s: 'z1' } } }, { x: -8, z: 8, m: [' ,.. ', '.,G.,', ' ,.. '], n: { G: { t: 'gorunum', g: 'kaptan' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } },
      { x: 3, z: 12, y: .2, m: ['.o'], n: { o: P } }, { x: -5, z: 1, y: .3, m: ['o,'], n: { o: P } }, { x: 16, z: 11, y: .2, m: ['Y.'], n: { Y: { t: 'yurek' } } }
    ]
  },
  // --- üçüncü gezegen: Çiçek Dünyası. bahce: bitkiler ve yetenekler. yet: baştan açık yetenekler, evre: Işıl'ın bölüm başındaki biçimi.
  // tohum: Işıl filizlendirir, sure saniye açık kalır. mantar: açılınca üstündekini git noktasına fırlatır. kabuk: Tik itkiyle kırar. bitki: filizle büyüyen parça.
  {
    ad: 'Pembe Işık', bahce: 1, evre: 0, ozet: 'Çiçekteki ışık Işıl’ı bekliyor. Tik’in payı da kuzeydeki eski istasyonda.', gok: 'cicek',
    giris: 'Güve ikisini yumuşacık bir yere bıraktı. Toprak pembe, hava bal gibi kokuyor. Batıdaki çiçeğin içinde bir ışık kıpırdıyor. “Tik,” dedi Işıl, “o ışık benim adımı biliyor.”',
    son: '“Sen az önce uçtun mu?” dedi Işıl. “Atladım,” dedi Tik. “Uçtun!” “Hızlı atladım.” Işıl yeni kanatlarını çırptı. İkisinin de içinde bir şey değişmişti ve ikisi de bundan biraz korkuyordu. Ama güzel bir korkuydu bu.',
    ipucu: 'Işıl batıdaki çiçeğe uçsun. Filiz, yakındaki tohumları büyütür, kimi yapraklar bir süre sonra solar. Tik itkiyle iki karelik boşluğu aşar, kuru kabukları da kırar. Karşıya yetişeceği yerde halka belirir.',
    parca: [
      { x: 0, z: 10, m: ['  ...  ', ' .,f,. ', '.,,T,,.', '.,,,Y,.', ' .,.,. ', '  .g.  '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, f: { t: 'tohum', s: 'f1', kalici: 1 }, g: { t: 'tohum', s: 'f0', sure: 8 } } },
      { x: -6, z: 10, y: .2, m: [' , ', ',q,', ' , '], n: { q: { t: 'yetenek', kim: 'isil' } } },
      { x: 2, z: 6, m: [',,,', ',,,', ',,,', ',,,'], kay: { s: 'f1', y: 0, sure: .9, gizli: 1 }, bitki: 1 },
      { x: -1, z: -1, m: [' .,,,,.  ', '.,,,,,,. ', '.,U,,,,,.', 'h,,,,,,,.', ' ,,,,,,. ', '  .,,,.  ', '   ,,,   '], n: { U: { t: 'yetenek', kim: 'tik' }, h: { t: 'tohum', s: 'f3', sure: 6 } } },
      { x: 10, z: 0, m: ['.,,.,', ',,,,.', ',,,f,', '.,,..'], n: { f: { t: 'tohum', s: 'f2', sure: 7 } } },
      { x: 15, z: 1, m: [',,,', ',,,'], kay: { s: 'f2', y: 0, sure: .6, gizli: 1 }, bitki: 1 },
      { x: 20, z: -1, m: ['#,,,#', '.,,,.', '.,,,.', '.,,,.', ' ,., '] },
      { x: 20, z: -7, m: ['.,,,.', '.,X,.', '.,,,.', '#,,,#', '##K##', '#,,,#'], n: { X: { t: 'cikis' }, K: { t: 'kabuk', s: 'k1' } } },
      { x: 8, z: 7, y: .3, m: ['.o', ',.'], n: { o: P } }, { x: 27, z: 0, y: .1, m: [',o', '.,'], n: { o: P } },
      { x: -3, z: 1, m: [',,', ',,'], kay: { s: 'f3', y: 0, sure: .6, gizli: 1 }, bitki: 1 }, { x: -7, z: 1, m: ['o,', ',.'], n: { o: P } },
      { x: 2, z: 16, m: [',,,', ',,,'], kay: { s: 'f0', y: 0, sure: .6, gizli: 1 }, bitki: 1 }, { x: 2, z: 20, m: ['.,.', ',H,'], n: { H: { t: 'yurek' } } }
    ]
  },
  {
    ad: 'Dev Sap', bahce: 1, evre: 1, yet: { tik: 1, isil: 1 }, kule: 1, ozet: 'Mantarı Işıl açsın, Tik üstüne çıkıp yukarı fırlasın. Tepedeki çiçeğe kadar tırmanın.', gok: 'cicek',
    giris: 'Fener kulesi kadar kalın bir sap. Tepesinde, bulutların üstünde koca bir çiçek. “Bir daha tırmanıyoruz demek,” dedi Işıl. Tik itkilerini ısıttı. “Bu kez ben de zıplıyorum.”',
    son: 'Tepeye varınca ikisi de çiçeğin ortasına uzandı. Aşağıda bütün orman nefes alıp veriyordu. “Tik,” dedi Işıl, “ben büyüyorum galiba.” Tik ona baktı. “Fark ettim,” dedi. “Yakışıyor.”', sonBas: 'Bulutların üstünde',
    ipucu: 'Mantar açıkken üstüne çıkan fırlar. Yapraklar solmadan Tik ucuna koşup itkiyle karşıya geçsin. Üst katta Işıl önce tohumu açsın, sonra hemen dışarıdaki yuvaya girsin, ortadaki taş o zaman yükselir.',
    parca: [
      { x: -2, z: 5, m: [' .,,,, ', ',,,,,M,', '.,T,Y,.', ' .,,,. '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, M: { t: 'mantar', sure: 7, git: [6, 1, 2.4] } } },
      { x: -3, z: -3, y: 9.6, kalin: 12, m: [' ..... ', '.,,,,,.', '.,,,,,.', '.,,X,,.', '.,,,,,.', '.,,,,,.', ' ..... '], n: { X: { t: 'cikis' } }, sap: 1 },
      { x: 5, z: -1, y: 2.4, m: [',,,.', ',s,,', ',,,,', '.,,.'], n: { s: { t: 'tohum', s: 'a1', sure: 6 } } },
      { x: 5, z: -5, y: 2.4, m: [',,,', ',,,', ',,,', ',,,'], kay: { s: 'a1', y: 0, sure: .6, gizli: 1 }, bitki: 1 },
      { x: -2, z: -7, y: 2.4, m: [' ,K,.', ',M#,,', ',,K,,', ' ,K,,'], n: { K: { t: 'kabuk', s: 'k1' }, M: { t: 'mantar', sure: 7, git: [-6, -1, 4.8] } } },
      { x: -8, z: -2, y: 4.8, m: ['.,,.', ',,,,', ',s,,', ',,,.'], n: { s: { t: 'tohum', s: 'a2', sure: 6.5 } } },
      { x: -8, z: 2, y: 4.8, m: [',,,', ',,,'], kay: { s: 'a2', y: 0, sure: .6, gizli: 1 }, bitki: 1 }, { x: -7, z: 4, y: 4.8, m: [',,,', ',,,'], kay: { s: 'a3', y: 0, sure: .6, gizli: 1 }, bitki: 1 },
      { x: -10, z: 5, y: 4.8, m: ['s'], n: { s: { t: 'tohum', s: 'a3', sure: 6 } } },
      { x: -2, z: 4, y: 4.8, m: ['.,,,.', ',,,M,', ',,,,,', ' ,,, '], n: { M: { t: 'mantar', sure: 7, git: [6, 0, 7.2] } } },
      { x: 5, z: -2, y: 7.2, m: [',,,.', ',,s,', ',,,,', ',,,,', ' ,,.'], n: { s: { t: 'tohum', s: 'a4', sure: 9 } } },
      { x: 5, z: -5, y: 7.2, m: [',,,', ',,,', ',,,'], kay: { s: 'a4', y: 0, sure: .6, gizli: 1 }, bitki: 1 },
      { x: 10, z: -4, y: 7.2, m: ['S,'], n: { S: { t: 'soket', s: 'r' } } }, { x: 1, z: -5, y: 4.6, m: ['..', '..'], kay: { s: 'r', y: 2.6, sure: .9, gizli: 1 } },
      { x: -5, z: -7, y: 7.2, m: [' ,,,', ',M,,', ',,,,', '.,,.'], n: { M: { t: 'mantar', sure: 7, git: [-2, 0, 9.6] } } },
      { x: 11, z: 0, y: 2.4, m: ['o,', ',.'], n: { o: P } }, { x: -12, z: -1, y: 4.8, m: [',o', '.,'], n: { o: P } }, { x: 0, z: 11, m: ['o,', ',.'], n: { o: P } }, { x: -1, z: 10, y: 4.8, m: [',,', 'C,'], n: { C: { t: 'gorunum', g: 'gul' } } }
    ]
  },
  {
    ad: 'Tırtıl', bahce: 1, evre: 1, yet: { tik: 1, isil: 1 }, buyut: 2, ozet: 'Tırtıl açık çiçeğe yürür. Işıl çiçekleri açıp onu yönlendirsin, Tik sırtından inmesin.', gok: 'cicekaksam',
    giris: 'Yolun kenarında otobüs kadar bir tırtıl uyukluyor. Karnı gurulduyor, sesi ta buradan duyuluyor. “Çiçek kokusu alırsa yürür,” dedi Işıl. “Sen bin, ben mutfağa bakıyorum.”',
    son: 'Tırtıl son çiçeği de yedi, bir güzel geğirdi, sonra kendine ipekten bir yatak örmeye başladı. “Uyanınca bizi tanır mı?” diye sordu Işıl. “Tanır,” dedi Tik. “Kanatları olacak ama yine o olacak.”', sonBas: 'İyi uykular',
    ipucu: 'Tırtıl ancak Tik sırtındayken yürür. Yolu kapatan kuru kabuğa Tik tırtılın başından itkiyle çarpsın. Kökten kapı için yandaki adaya atlayıp kolu çekin. Kavşakta hangi çiçek açıksa oraya döner.',
    parca: [
      { x: -1, z: -1, m: ['.,,,.', ',,,,,', ',,,,,', ',T,Y,', ',,,,,', ' .,. '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 4, z: 0, m: [',,,', ',,,', ',,,', ',,,', ',,,'], id: 'tir', tirtil: { v: 2.2, yol: [[5, 2], [5, -8], [5, -17], [15, -8], [5, -28], [10, -28], [21, -28]], git: { 0: [{ s: 'c1', n: 1 }], 1: [{ s: 'c2', n: 2 }, { s: 'c3', n: 3 }], 3: [{ s: 'c1', n: 1 }], 2: [{ s: 'k1+c4', n: 4 }], 4: [{ s: 'c5', n: 5 }], 5: [{ s: 'k2+g1+c6', n: 6 }] } } },
      { x: 8, z: -5, m: ['s,', ',,'], n: { s: { t: 'tohum', s: 'c1', sure: 9, yem: 1 } } }, { x: 0, z: -14, m: [',,', ',s'], n: { s: { t: 'tohum', s: 'c2', sure: 9, yem: 1 } } }, { x: 11, z: -4, m: ['s,'], n: { s: { t: 'tohum', s: 'c3', sure: 9, yem: 1 } } },
      { x: 13, z: -13, m: ['.C,.', ',,,o'], n: { C: { t: 'gorunum', g: 'bahar' }, o: P } }, { x: 9, z: -15, m: [',o', ',,'], n: { o: P } }, { x: -5, z: 1, m: ['o,', ',.'], n: { o: P } },
      { x: 4, z: -22, m: ['KKK'], n: { K: { t: 'kabuk', s: 'k1' } }, kay: { s: 'k1', y: -4, sure: .8 }, kok: 1 }, { x: 8, z: -21, m: ['s,'], n: { s: { t: 'tohum', s: 'c4', sure: 9, yem: 1 } } },
      { x: -1, z: -29, m: ['.,.', ',H,', ' , '], n: { H: { t: 'yurek' } } }, { x: 11, z: -25, m: ['s,'], n: { s: { t: 'tohum', s: 'c5', sure: 9, yem: 1 } } },
      { x: 9, z: -34, m: [' , ', ',L,', ',,,'], n: { L: { t: 'kol', s: 'g1' } } }, { x: 15, z: -29, m: ['K', 'K', 'K'], n: { K: { t: 'kabuk', s: 'k2' } }, kay: { s: 'k2', y: -4, sure: .8 }, kok: 1 }, { x: 17, z: -29, m: ['#', '#', '#'], kay: { s: 'g1', y: -4, sure: .9 }, kok: 2 },
      { x: 18, z: -25, m: ['s,'], n: { s: { t: 'tohum', s: 'c6', sure: 9, yem: 1 } } }, { x: 24, z: -31, m: [' .,,. ', '.,,,,.', ',,,,,,', ',,,X,,', ',,,,,,', '.,,,,.', ' .,,. '], n: { X: { t: 'cikis' } } }
    ]
  },
  {
    ad: 'Ağlayan Söğüt', bahce: 1, evre: 1, yet: { tik: 1, isil: 1 }, ozet: 'Karanlık arkadan geliyor, sağa koşun! Işıl yaprak köprüleri açsın, Tik boşlukları itkiyle geçsin.', gok: 'solgun',
    boss: { sogut: 1, ev: { x: -9, z: -11 }, on: -13, dur: 44, kok: { x: 53, z: -20.5 }, kolboy: 6.6, yol: { x: 53, z: [-15.5, -7] }, ezgi: [[0, 1, 2], [3, 0, 5, 4]] },
    asama: ['Karanlık arkadan geliyor, sağa koşun! Işıl yaprak köprüleri açsın, Tik boşlukları itkiyle geçsin, kabukları kırsın.', 'Söğüt bir ninni mırıldanıyor. Hangi çiçekler parlıyorsa aynı sırayla siz de çalın. Mavi çanlar Tik’in, pembe çiçekler Işıl’ın.', 'Hıçkırığı rüzgâr olup esiyor. Tik önden yürüsün, Işıl tam arkasında kalsın. Rüzgâr dinince ilerleyin, diken toplarından yana kaçın.', 'Kabuk kırıldı, kalbi göründü. Tik ona sarılsın, Işıl kalbine girsin.'],
    giris: 'Kararan çiçeklerin ortasında koca bir söğüt duruyor. Ağlıyor. Her gözyaşında bir çiçek daha soluyor. “Bize kızgın mı?” dedi Tik. “Hayır,” dedi Işıl. “Çok uzun zaman yalnız kalmış. Ama bizi görmeden önce… koş!”',
    son: 'Fener söndüğünden beri kimse gelmez sanmış. Çiçekleri tek tek dikmiş, belki biri görür de uğrar diye. Işıl’ı çağıran pembe ışık da oymuş. “Bir daha haber ver,” dedi Tik. “Geliriz.” Söğüt güldü. Bütün orman çiçek açtı.', sonBas: 'Söğüt güldü',
    ipucu: 'Söğüde vurulmaz, o avutulur. Ninnide takılırsanız biraz bekleyin, sıradaki çiçek kendini belli eder. Dönen kökün üstünden Tik itkiyle geçer.',
    parca: [
      { x: -4, z: -3, m: [' .,,,. ', '.,,,,,,', '.,,T,,,', ',,,,Y,f', '.,,,,,,', ' ,,.,. '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, f: { t: 'tohum', s: 'f1', sure: 7 } } },
      { x: 3, z: -1, m: [',,,,', ',,,,'], kay: { s: 'f1', y: 0, sure: .5, gizli: 1 }, bitki: 1 },
      { x: 7, z: -3, m: [',,,#. ', ',,,#,.', ',,,K,,', ',,,K,,', ',,,#,.', ' ,,#. '], n: { K: { t: 'kabuk', s: 'k1' } } },
      { x: 15, z: -5, m: [' .,,,.', '.,,,,,', ',,,,,,', ',,,,,s', ',,,,,,', ',,,,. ', '.,,.  '], n: { s: { t: 'tohum', s: 'f2', sure: 7 } } },
      { x: 21, z: -3, m: [',,,,', ',,,,'], kay: { s: 'f2', y: 0, sure: .5, gizli: 1 }, bitki: 1 },
      { x: 25, z: -5, m: [' .,,,', '.,,,,', ',,,,,', ',,,,,', '.,,,.'] },
      { x: 32, z: -4, m: ['.,.', ',,,', ',,,', '.,.'] },
      { x: 37, z: -4, m: [' ,,#.', ',,,#,', ',,,K,', ',,,K,', '.,,#s'], n: { K: { t: 'kabuk', s: 'k2' }, s: { t: 'tohum', s: 'f3', sure: 8 } } },
      { x: 42, z: -2, m: [',,,,', ',,,,'], kay: { s: 'f3', y: 0, sure: .5, gizli: 1 }, bitki: 1 },
      { x: 46, z: -7, meydan: 1, m: ['     .,,,.     ', '   .,,,,,,,.   ', '  ,,,,,,,,,,,  ', ' .,,,e,,,d,,,. ', ' ,,,,,,,,,,,,, ', '.,,,,,,,,,,,,,.', ',,,,,,,,,,,,,,,', ',,c,,,,#,,,,b,,', ',,,,,,,,,,,,,,,', '.,,,,,,,,,,,,,.', ' ,,,,,,,,,,,,, ', ' .,,,f,,,a,,,. ', '  ,,,,,,,,,,,  ', '   .,,,,,,,.   ', '     .,,,.     '], n: { a: { t: 'nota', kim: 'tik', no: 0 }, b: { t: 'nota', kim: 'isil', no: 1 }, d: { t: 'nota', kim: 'tik', no: 2 }, e: { t: 'nota', kim: 'isil', no: 3 }, c: { t: 'nota', kim: 'tik', no: 4 }, f: { t: 'nota', kim: 'isil', no: 5 } } },
      { x: 51, z: -15, m: [',,,,,', ',,,,,', ',,,,,', ',,,,,', ',,,,,', ',,,,,', ',,,,,', ',,,,,'], kay: { s: 'r1', y: 0, sure: 2.4, gizli: 1 } },
      { x: 50, z: -19, m: ['  ,H,  ', ' ,,,,, ', '##KKK##', '.,,,,,.'], n: { K: { t: 'kabuk', s: 'kk' }, H: { t: 'yuva', s: 'kv', kalp: 1 } } },
      { x: 17, z: 4, y: .1, m: ['o,', ',.'], n: { o: P } }, { x: 62, z: 4, y: .1, m: [',o', '.,'], n: { o: P } }, { x: 47, z: -12, y: .1, m: ['o,', ',.'], n: { o: P } },
      { x: 43, z: 7, y: .1, m: [',i'], n: { i: { t: 'iz', s: 'z1' } } }, { x: 40, z: 9, m: [' ,, ', ',H,,', ' ,, '], n: { H: { t: 'yurek' } }, kay: { s: 'z1', y: 0, sure: 1, gizli: 1 } }
    ]
  },
  // --- dördüncü gezegen: Buzul. '~' buz: üstünde Tik ve kar topu kayar. kar: Tik'in ittiği kar topu, karda büyür. oyuk: tam boyda topla dolan çukur.
  // oluk: kos sinyali açıkken topu git noktasına yuvarlar, boy yeterse s sinyalini açar. boy: 1 küçük, 2 orta, 3 büyük.
  {
    ad: 'Kartopu', buzul: 1, evre: 2, ozet: 'Tik kar topunu yuvarlasın, Işıl parlayıp boyunu ayarlasın. Çukur tam boyda topla dolar.', gok: 'buzul',
    giris: 'Mavi ışıklar buzun altından geliyormuş. Tik eğilip kulağını yere dayadı. “Beni çağıran burada,” dedi. “Ama uyuyor galiba.” Işıl yerden bir avuç kar aldı. “Uyandırmadan önce,” dedi, “kapıyı bir açalım. Kartopu oynamayı bilir misin?”',
    son: 'Buzun içinde biri vardı. Tik’e benziyordu, ekranı soluk mavi yanıyordu. “Eritip çıkaralım!” dedi Işıl. Tik elini tuttu. “Yavaş,” dedi. “Buzu acele eritirsek burası çöker. O da bunu bildiği için burada kalmış galiba.”', sonBas: 'Buzun içindeki',
    ipucu: 'Top karda yuvarlandıkça büyür, buzda ve sert zeminde büyümez. Fazla büyürse Işıl yanında parlasın. Buzda kayan topu durduracak engeli Işıl yuvaya girip kaldırır. Top sıkışırsa Işıl onu iyice eritsin, yenisi gelir.',
    parca: [
      { x: 0, z: 3, m: ['###O###', ',,,,,,,', ',,,,,,,', ',,k,,,,', ',,,,,,,', '.,T,,Y.', ' .,,,. '], n: { T: { t: 'tik' }, Y: { t: 'isil' }, k: { t: 'kar' }, O: { t: 'oyuk', s: 'o1', boy: 1 } } },
      { x: -4, z: -6, m: ['     #.P.#     ', '     #~~~#     ', '######~~~######', ',,,,,~~~~~~,,,,', ',,,,,~~~~~~,,,,', ',,k,,~~~~~~,,,,', ',,,,,~~~~~~,,,,', ',,,,,,,,,,,,,,.', '######:::######'], n: { P: { t: 'plaka', s: 'p1', boy: 3 }, k: { t: 'kar' } } },
      { x: 4, z: -3, y: -1.7, m: ['#', '#', '#', '#'], kay: { s: 'd1', y: 1.7, sure: .5 }, buzduvar: 1 },
      { x: 12, z: -7, y: .3, m: ['.,', 'S.'], n: { S: { t: 'soket', s: 'd1' } } },
      { x: 11, z: 0, y: 0, m: ['~~', '~~'], kay: { s: 'p1', y: 0, sure: .9, gizli: 1 } },
      { x: 13, z: -4, m: ['#,,L,,#', ',,,,,,,', ',,,,,,,', ',,,,,,,', ',,,,,,,', ',,,k,,,', ' .,,,. '], n: { L: { t: 'oluk', s: 'k1', kos: 'd2', boy: 3, git: [16, -10.6, 0] }, k: { t: 'kar' } } },
      { x: 22, z: -6, y: .4, m: [',.', '.S'], n: { S: { t: 'soket', s: 'd2' } } },
      { x: 13, z: -11, m: ['#######'], kay: { s: 'k1', y: -3.5, sure: .7 }, buzduvar: 1 },
      { x: 15, z: -11, m: ['~~~', '~~~', '~~~', '~~~', '~~~', '~~~', '~~~'], kay: { s: 'k1', y: 0, sure: 1.1, gizli: 1 } },
      { x: 13, z: -15, m: [' .,,,. ', '.,,,,,.', ',,,X,,,', '.,,,,,.'], n: { X: { t: 'cikis' } } },
      { x: -3, z: 9, y: .3, m: ['.o', ',.'], n: { o: P } }, { x: -7, z: -8, y: .4, m: ['o,', ',.'], n: { o: P } }, { x: 22, z: 1, y: .2, m: [',o', '.,'], n: { o: P } }
    ]
  },
  // 'w' su: Tik üfleyince 9 saniye buz olur. selale: donmamışken Tik, donmuşken Işıl geçer. gay: gayzer; Tik dondurur, Işıl ısıtınca o kadar yükselir.
  {
    ad: 'Gayzer', buzul: 1, dondur: 1, evre: 2, ozet: 'Tik üfleyip suyu dondurur, Işıl parlayıp buzu çözer. Birinin yaptığını öteki bozar, yol da oradan çıkar.', gok: 'buzulaksam',
    giris: 'Tik’in göğsündeki soğutucu kendi kendine çalıştı. “Buranın havası bana iyi geldi,” dedi, göle doğru üfledi. Su çıt diye dondu. Işıl bir adım attı, buz ayağının altında yumuşadı. İkisi birbirine baktı. “Anlaşıldı,” dedi Işıl. “Önden sen.”',
    son: 'Gölün dibinde sıra sıra makineler yatıyordu. Hepsi buzu kesmek için yapılmış. Hepsi bir gün durmuş. “Neden durdular?” dedi Işıl. Tik aşağı baktı. “Suyun yükseldiğini görmüşler,” dedi. “Bir tanesi bile yeter dememiş, hepsi birden bırakmış.”', sonBas: 'Gölün dibi',
    ipucu: 'Şelaleden Tik suyken, Işıl donunca geçer. Gayzeri Tik dondurur, üstüne çıkarsınız, Işıl parlayınca buhar sizi kaldırır. Tik yukarıdayken bir daha üflerse gayzer orada kalır.',
    parca: [
      { x: 0, z: 8, m: [' ,,,,, ', ',,.,,,,', ',.T.Y,,', ' ,,,,, '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 0, z: 1, y: -.02, m: ['wwwwwww', 'wwwwwww', 'wwwwwww', 'wwwwwww', 'wwwwwww', 'wwwwwww', 'wwwwwww'] },
      { x: 0, z: -4, m: ['###S###', ',,,,,,,', ',,.K.,,', ' ,,,,, ', '  ...  '], n: { S: { t: 'selale' }, K: { t: 'kayit' } } },
      { x: 0, z: -9, m: [' .,,. .', ',,.,,,,', ',,,,.,,', ',,.,,,,', ',,,.,,,'] },
      { x: 2, z: -11, m: ['gg', 'gg'], gay: 1.7 },
      { x: 0, z: -15, y: 1.7, m: ['.,,,,,.', ',,,K,,,', ',.,,,,,', ' ,,,,, '], n: { K: { t: 'kayit' } } },
      { x: 7, z: -14, m: ['gg', 'gg'], gay: 1.7 },
      { x: 9, z: -15, y: 1.7, m: ['.,,,,', ',,.,,', ',,,,,', '.,,,.'] },
      { x: 9, z: -20, y: 1.68, m: ['wwwww', 'wwwww', 'wwwww', 'wwwww', 'wwwww'] },
      { x: 8, z: -21, y: 1.7, m: ['###S###'], n: { S: { t: 'selale' } } },
      { x: 8, z: -25, y: 1.7, m: [' .,,,. ', ',,,X,,,', '.,,,,,.', ' ,,,,, '], n: { X: { t: 'cikis' } } },
      { x: -4, z: 4, y: .2, m: ['o,', ',.'], n: { o: P } }, { x: -4, z: -14, y: 1.6, m: [',o', '.,'], n: { o: P } }, { x: 16, z: -18, y: 1.5, m: ['.o', ',,'], n: { o: P } }
    ]
  },
  // kizak: x,z,y pistin başı; boy uzunluk, egim birim başına düşüş, gen yarı genişlik. tas [s,x], perde [s], yarik [s,uzunluk], isik [s,x]
  {
    ad: 'Kızak', buzul: 1, evre: 2, ozet: 'Buzuldan aşağı kızakla inin. Tik yön versin ve zıplasın, Işıl buz perdelerini eritip uyuyan ışıkları uyandırsın.', gok: 'kutup',
    kizak: { x: 3, z: -3.5, y: 0, boy: 330, egim: .2, gen: 3.1, kayit: [1, 62, 120, 178, 236, 290],
      tas: [[26, -1.4], [34, 1.6], [48, 0], [72, 2], [76, -2], [90, 0], [100, -1.6], [108, 1.5], [132, 0], [140, 2.2], [146, -2.2], [160, .8], [186, -1], [192, 2], [204, 0], [214, -2.2], [220, 1], [246, 1.8], [250, -.6], [262, -2], [268, 1], [298, 0], [304, -2], [308, 2]],
      perde: [58, 116, 172, 230, 284], yarik: [[41, 3], [84, 3.4], [126, 3.6], [153, 3.2], [198, 3.8], [240, 3.6], [256, 3.4], [292, 3.8], [315, 4]],
      isik: [[20, 1.5], [30, -2], [52, 2], [66, -1], [95, 2.2], [104, 0], [136, -2], [150, 1.5], [165, -1.5], [182, 2], [210, 1.2], [224, -2.2], [248, -2.4], [274, 2], [312, -.5]] },
    giris: 'Yukarıdan bakınca buzulun dibi görünmüyordu. Sadece ışıklar vardı, ta aşağıda, onlarca. Tik sırtından iki demir ray çıkardı, ayaklarının altına taktı. “Kızak mı o?” dedi Işıl. “Yıllardır taşıyorum,” dedi Tik. “Bir gün lazım olur diye.”',
    son: 'Dipte durdular, ikisi de nefes nefese. Arkalarında uyanan ışıklar tek tek göz kırpıyordu. Sonra yer titredi. Çok uzakta, buzun içinde bir şey hâlâ çalışıyordu. Durmayan bir tane kalmıştı demek.', sonBas: 'Uyanan ışıklar',
    ipucu: 'Tik sağa sola kaydırır, eylem tuşuyla yarıkların üstünden atlar. Işıl eylem tuşuna basınca öndeki buz perdesi erir. Geri basınca kızak yavaşlar.',
    parca: [
      { x: 0, z: -3, m: ['...Z...', ',,,,,,,', ',,,,,,,', ',,T.Y,,', ',,,,,,,', ' ,,,,, '], n: { Z: { t: 'kizak' }, T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: -2, z: -345, y: -66, varis: 1, m: ['  .,,X,,.  ', ' ,,,,,,,,, ', ',,,,,,,,,,,', ',,,,,,,,,,,', ',,,,,,,,,,,', ',,,,,,,,,,,', ',,,,,,,,,,,', ',,,,,,,,,,,', ',,,,,,,,,,,', ',,,,,,,,,,,', ' ,,,,,,,,, ', '  ,,,,,,,  '], n: { X: { t: 'cikis' } } },
      { x: -5, z: 0, y: .3, m: ['.o', ',.'], n: { o: P } }, { x: 10, z: -2, y: .4, m: ['o,', ',.'], n: { o: P } }, { x: 12, z: -340, y: -65.8, m: [',o', '.,'], n: { o: P } }
    ]
  },
  // Buz Kıran. ev: buzdan çıktığı yer, rota: göldeki dönüş noktaları, dur: buzul duvarının önündeki yeri, dalga: [şerit, 1 su | -1 buz tıkacı], uc: çatlağın uçları (Tik*10+Işıl)
  {
    ad: 'Buz Kıran', buzul: 1, evre: 2, gok: 'kutup', ozet: 'Durmayan son makine gölü kesiyor. Işıl paletin önünde buzu eritsin, palet suya girince Tik dondursun.',
    boss: { kiran: 1, ev: [0, -4], rota: [[0, 4], [-4.6, -2.6], [4.6, -1.4], [-2.6, 4.4], [.6, -5], [5, 2], [-5, 1.2]], dur: [0, -14.5],
      dalga: [{ ara: 2.7, d: [[2, 1], [0, -1], [4, 1], [1, 1], [3, -1], [0, 1], [4, -1]] }, { ara: 1.9, d: [[1, 1], [3, -1], [0, 1], [4, -1], [2, 1], [1, -1], [4, 1], [0, -1], [3, 1], [2, -1], [1, 1]] }], uc: [13, 40, 2, 31] },
    asama: ['Yerdeki iki ışık çizgisi paletlerin yolu. Işıl çizginin üstünde buzu eritsin, palet suya batınca Tik üflesin. İki palet de donmalı.', 'Üç silindirin de ibresi yeşilde kalsın. Kırmızıyı Tik soğutur, maviyi Işıl ısıtır. Yerdeki halkalara tokmak iner.', 'Buzul çatlıyor! Tik su fışkıran deliğin hizasında dondursun, Işıl buz tıkacının hizasında eritsin. Basınç dolmasın.', 'Büyük çatlak! Tik mavi uca, Işıl sarı uca geçsin, kapanana kadar yerinizde kalın.'],
    giris: 'Göle vardıklarında ses kesildi. Sonra buz ortadan yarıldı. İçinden ev kadar bir makine çıktı, testeresi dönüyordu. Onlara bakmadı bile. “Bize kızmadı,” dedi Işıl. “Hayır,” dedi Tik. “İşi var. Kaç yıldır işi var, kimse ona paydos dememiş.”',
    son: 'Testere yavaşladı, yavaşladı, durdu. Göl ilk kez sessizdi. Makinenin ekranında tek satır yanıp sönüyordu: “İş bitti mi?” Tik elini gövdesine koydu. “Bitti,” dedi. “Çok iyi çalıştın. Artık dinlen.”', sonBas: 'Paydos',
    ipucu: 'Erken üflerseniz birikinti boşuna donar, paletin suya girmesini bekleyin. Bir palet donunca makine zorlanır, o sürede öteki paletin yanını eritip dondurun.',
    parca: [
      { id: 'gol', x: -10, z: -10, m: Array.from({ length: 21 }, (_, j) => Array.from({ length: 21 }, (_, i) => { const r = Math.hypot(i - 10, j - 10); return r > 10.4 ? ' ' : j === 17 && i === 8 ? 'T' : j === 17 && i === 12 ? 'Y' : r < 7 && (i * 3 + j * 5) % 11 < 3 ? '~' : ','; }).join('')), n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { id: 'mk', x: 53, z: -3.5, y: -60, makine: 1, m: ['..##..###..##..', '..##..###..##..', '...............', '...............', '...............', '...............', '...............', '...............'] },
      { id: 'gv', x: -5, z: -16, y: 5.2, makine: 2, m: ['...........', '...........', '...........'] },
      { x: -14, z: 4, y: .3, m: ['o,', ',.'], n: { o: P } }, { x: 13, z: 5, y: .3, m: [',o', '.,'], n: { o: P } }, { x: 13, z: -7, y: .4, m: ['.o', ',,'], n: { o: P } }
    ]
  },
  // Yer Kabuğu. kaz: 't' toprak, 'q' içinden kök geçen toprak (Işıl parlayınca görünür). kapan: kazılan yer bu kadar saniyede geri dolar. gom: toprağa gömülü nesne, zemini çizilmez.
  {
    ad: 'Kökler', yeralti: 1, kaz: 1, evre: 2, gok: 'kabuk', ozet: 'Tik kazar, Işıl parlayınca topraktaki kökler görünür. Kökü kesmeden yol açın.',
    giris: 'Buzdaki çatlaktan indiler, indiler. Burada gökyüzü yoktu, onun yerine kökler vardı. Tik kepçesini çıkardı. “Dur,” dedi Işıl. “Yukarıdakiler de böyle başlamış, sormadan.” Tik düşündü. “O zaman sen sor,” dedi. “Ben beklerim.”',
    son: 'Arkalarında tek bir kesik kök yoktu. Işıl avucunu duvara koydu, kökler onun parmaklarına doğru azıcık ışıldadı. “Yukarıda bir söğüt var ya,” dedi. “Bunlar onun ayakları.” Tik toprağa baktı. “İyi ki sormuşuz,” dedi.', sonBas: 'Söğüdün ayakları',
    ipucu: 'Işıl’ın ışığı kökleri altı saniye kadar gösterir. Tik baktığı kareyi kazar. Kök kesilirse tünel kapanır. Gevşek toprak bir süre sonra kendiliğinden dolar, orada oyalanmayın.',
    parca: [
      { x: 0, z: 0, m: [',,,,,,,', ',.,,,.,', ',,T,Y,,', ',,,,,,,', ' ,.,., '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: -1, z: -6, m: ['#ttqtttt#', '#tqqtqqt#', '#ttttqtt#', '#qqtqqtq#', '#tttttqt#', '#tqtqttt#'], top: 1 },
      { x: -1, z: -11, m: [',,,,.,,,,', ',,,,,,,,,', ',.,,,,,,,', ',,,,K,,.,', '.,,,,,,,,'], n: { K: { t: 'kayit' } } },
      { x: -9, z: -12, m: ['########', '#,,qttqt', '#,itttqt', '#,,qqttt', '#######t', '########'], n: { i: { t: 'iz', s: 'z1' } }, top: 1 },
      { x: 2, z: -16, y: -3.2, m: ['===', '===', '===', '===', '==='], kay: { s: 'z1', y: 3.2, sure: 1.6, gizli: 1 }, kokkopru: 1 },
      { x: -1, z: -20, m: [',,,.,,,,,', ',,,,K,,.,', ',.,,,,,,,', ',,,,,,,,,'], n: { K: { t: 'kayit' } } },
      { x: -2, z: -28, m: ['#tttqttqtt#', '#qqtttqttq#', '#tttqqqtqt#', '#tqttttqtt#', '#tqqqqttqt#', '#ttttqtqtt#', '#qtqttttqt#', '#ttqtqqttt#'], top: 1, kapan: 11 },
      { x: -1, z: -33, m: [' ,,,.,,, ', ',,,,,,,,,', ',,.,X,.,,', ',,,,,,,,,', ',,,,,,,,,'], n: { X: { t: 'cikis' } } },
      { x: 6, z: -2, m: ['o'], n: { o: P }, gom: 1 }, { x: 7, z: -24, m: ['o'], n: { o: P }, gom: 1 }, { x: 11, z: -15, y: .4, m: ['.,', ',o'], n: { o: P } }
    ]
  },
  // Magma. lav: lavın yüksekliği. asma: Işıl'ın girip ip sarkıttığı kristal; ray: Işıl içindeyken kristali sürer. batar: Tik üstündeyken batan taş. fis: [x, z, süre, evre] lav fıskiyesi
  {
    ad: 'Işıktan İp', yeralti: 1, ip: 1, lav: -4.2, evre: 2, gok: 'magma', ozet: 'Işıl tavandaki kristale girip ip sarkıtsın. Tik tutunsun, sallansın, tam yerinde bıraksın.',
    fis: [[7.4, -26, 3.6, 0], [2.6, -26, 3.6, .45], [-2.4, -26, 3.6, .9]],
    giris: 'Toprak bitti, altı kıpkırmızıydı. Tik aşağı baktı, sonra hemen yukarı baktı. “Uçamam,” dedi. “Biliyorum,” dedi Işıl. Tavandaki kristale girdi, içinden ışıktan bir ip sarktı. “Tutun. Bırakmam.” “Ya bırakırsan?” “O zaman ben de düşerim.”',
    son: 'Tik son taşa indiğinde elleri hâlâ ipi tutuyormuş gibiydi. “Bir daha yapalım mı?” dedi Işıl. “Hayır,” dedi Tik. Üç adım yürüdü, durdu. “Belki dönüşte.”', sonBas: 'Bırakmadı',
    ipucu: 'Sallanırken gittiğin yöne basarsan hızlanırsın. İpi en öne varmadan az önce bırak. Raylı kristali Işıl sürer; fıskiye kabarınca bekleyin, sönünce geçin.',
    parca: [
      { x: 0, z: 0, m: [',.,,,.,', ',,,,,,,', ',,T,Y,,', '.,,,,,,', ' ,,.,, '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: 3, z: -5, m: ['A'], n: { A: { t: 'asma', h: 5.6 } }, asma: 1 },
      { x: 0, z: -13, m: [',,,.,,,', '.,,,,,,', ',,,K,,.', ',,,,,,,'], n: { K: { t: 'kayit' } } },
      { x: 11, z: -12, m: ['A'], n: { A: { t: 'asma', h: 5.6 } }, asma: 1 },
      { x: 15, z: -13, m: [',,,,', ',.,,', ',,,,'], batar: .55 },
      { x: 17, z: -18, m: ['A'], n: { A: { t: 'asma', h: 5.6 } }, asma: 1 },
      { x: 14, z: -27, m: [',,,,.,,', ',,,,,,,', '.,,K,,,', ',,,,,.,', ',,,,,,,'], n: { K: { t: 'kayit' } } },
      { x: 11, z: -26, m: ['A'], n: { A: { t: 'asma', h: 5.6 } }, asma: 1, ray: { x: [-8, 11] } },
      { x: -13, z: -29, m: [' ,,,,,, ', ',,,.,,,,', ',,X,,,,,', ',,,,,,.,', ',.,,,,,,', ',,,,,,, '], n: { X: { t: 'cikis' } } },
      { x: -5, z: -8, y: .3, m: ['o,', ',.'], n: { o: P } }, { x: 20, z: -18, y: .4, m: ['.o', ',,'], n: { o: P } }, { x: -10, z: -34, y: .3, m: [',o', '.,'], n: { o: P } }
    ]
  },
  // Dünyanın Kalbi. mat: kalbe saplanmış matkaplar, yer: ritim tutulan iki yer (Tik, Işıl)
  {
    ad: 'Dünyanın Kalbi', yeralti: 1, evre: 2, gok: 'cekirdek', ozet: 'Kalbe saplanan matkapları vuruş aralarında sökün, sonra ritmi ikiniz tutun.',
    boss: { kalp: 1, mat: [[-3.6, 4.1], [4.9, 2.4], [-.9, 5.4]], yer: [[-4.2, 6.6], [4.2, 6.6]] },
    asama: ['Tik matkabı tutup çubuğu çevirsin, kalp atarken dursun. Işıl tam vuruşta parlayıp acısını alsın.', 'Halka daralıp yerine oturunca basın. Önce Tik, hemen ardından Işıl. Güm güm.', 'Kalp sustu. İkiniz aynı anda basın.'],
    giris: 'Dünyanın ortası sandıkları gibi değildi. Ateş yoktu, gürültü yoktu. Bir oda vardı, odada bir kalp. Üstüne üç matkap saplanmıştı. Işıl’ın sesi çıkmadı. Tik yavaşça yaklaştı. “Merhaba,” dedi. “Biz geldik. Nasılsın?” Dünyaya bunu daha önce kimse sormamıştı.',
    son: 'Kalp bir kez attı. Sonra bir daha. Sıcaklık duvarlardan yukarı tırmandı; köklere, buza, denize, ta fenere kadar. “Nasılsın diye sorduk,” dedi Işıl. “Galiba iyiyim dedi.” Tik elini göğsüne koydu. Kendi motoru da aynı ritimde atıyordu.', sonBas: 'İyiyim dedi',
    ipucu: 'Çubuğu daire gibi çevirin, klavyede sağ sol yapmak da olur. Kalp parladığı an bırakın, sonra devam edin. Acı dolarsa kalp kasılır. Ritimde halkayı izleyin, sese kulak verin.',
    parca: [
      { id: 'oda', x: -12, z: -12, m: Array.from({ length: 25 }, (_, j) => Array.from({ length: 25 }, (_, i) => { const r = Math.hypot(i - 12, j - 12); return r > 11.3 || r < 4.3 ? ' ' : j === 21 && i === 10 ? 'T' : j === 21 && i === 14 ? 'Y' : (i * 5 + j * 3) % 13 < 2 ? '.' : ','; }).join('')), n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { x: -17, z: 2, y: .4, m: ['o,', ',.'], n: { o: P } }, { x: 15, z: 1, y: .4, m: [',o', '.,'], n: { o: P } }, { x: 0, z: -16, y: .5, m: ['.o', ',,'], n: { o: P } }
    ]
  },
  // Bekçi: kalbin kapısında uyuyan taş dev. b1-b5 attığı taşlardan dizilen basamaklar, omuz göğsünün önündeki çıkıntı
  {
    ad: 'Bekçi', yeralti: 1, evre: 2, gok: 'cekirdek', ozet: 'Dev taş atıyor. Tik taşları yakalayıp merdiven dizsin, Işıl parlayıp yerine kaynatsın.',
    boss: { bekci: 1 },
    asama: ['Tik gölgenin altında dursun, taş inerken yakalasın, parlayan yere koysun. Işıl konan taşın yanında parlasın. Kızgın taş Işıl’ı kovalar, onu merdivenden uzağa çeksin.', 'Kulakları tozla dolu, bizi duymuyor. Tik Işıl’ı alıp kulağına fırlatsın, Işıl yanına varınca parlasın.', 'Gözü kapalıyken ona yürüyün. Açılınca donup kalın, hiç kıpırdamayın.', 'Tik aletini yere bıraksın. Sonra ne olursa olsun kıpırdamayın.'],
    giris: 'Kalbin kapısında biri oturuyordu. Dağ kadardı, sırtına eski matkaplar saplanmıştı. Tik’i görünce homurdandı. “Bana mı kızdı?” dedi Tik. Işıl matkaplara baktı, sonra Tik’in kepçesine. “Sana değil,” dedi. “Sana benzeyenlere.”',
    son: 'Dev parmağını uzattı, Tik’in başına değdirdi. Çok hafif, kuş konar gibi. “Demek herkes aynı değilmiş,” dedi. Sesi yerin kendisinden geliyordu. Sonra kenara çekildi. Arkasında bir kapı vardı, içeriden kırmızı bir ışık vuruyordu.', sonBas: 'Kapıdaki dev',
    ipucu: 'Taş inerken halka daralır, kapanınca yakalayın. Işıl’ı fırlatırken çubuk yönü ve yüksekliği ayarlar; dev eliyle kapatmışsa bekleyin. Gözü açıkken tek adım bile atmayın.',
    parca: [
      { id: 'alan', x: -9, z: -5, m: ['   ,,,,,.,,,,.,,,,,', ' ,.,,,,,,,.,,,,.,,,', ',,,,.,,,,,,,.,,,,.,', ',.,,,,.,,,,,,,.,,,,', ',,,.,,,,.,,,,,,,.,,', ',,,,,.,,,,.,,,,,,,.', ',,,,,,,.,,,,.,,,,,,', ',.,,,,,,,.,,,,.,,,,', ',,,.,,,,,,,.,,,,.,,', '.,,,,.,,,,,,,.,,,,.', ',,.,,,,T,,,Y,,,.,,,', ' ,,,.,,,,.,,,,,,,. ', ' ,,,,,.,,,,.,,,,,, ', '  ,,,,,,.,,,,.,,,  ', '   ,,,,,,,.,,,,.   '], n: { T: { t: 'tik' }, Y: { t: 'isil' } } },
      { id: 'b1', x: 7, z: -3, y: -2.1, m: [',,', ',,'], kay: { s: 't1', y: 2.4, sure: .35, gizli: 1 }, basamak: 1 },
      { id: 'b2', x: 7, z: -5, y: -1.8, m: [',,', ',,'], kay: { s: 't2', y: 2.4, sure: .35, gizli: 1 }, basamak: 2 },
      { id: 'b3', x: 7, z: -7, y: -1.5, m: [',,', ',,'], kay: { s: 't3', y: 2.4, sure: .35, gizli: 1 }, basamak: 3 },
      { id: 'b4', x: 7, z: -9, y: -1.2, m: [',,', ',,'], kay: { s: 't4', y: 2.4, sure: .35, gizli: 1 }, basamak: 4 },
      { id: 'b5', x: 5, z: -9, y: -0.9, m: [',,', ',,'], kay: { s: 't5', y: 2.4, sure: .35, gizli: 1 }, basamak: 5 },
      { id: 'omuz', x: -4, z: -9, y: 1.8, m: [',,,.,,,.,', ',,,,,,,,,', ',.,,,,,,,'], omuz: 1 },
      { x: -13, z: 1, y: .3, m: ['o,', ',.'], n: { o: P } }, { x: 12, z: 3, y: .3, m: [',o', '.,'], n: { o: P } }, { x: -9, z: -9, y: .8, m: ['.o', ',,'], n: { o: P } }
    ]
  }
];
// Gezegenler: b sırayla oynanan bölümler, gizli ise üç anahtarla açılan bölüm. Sıra numaraları kayıtta kullanılır, değişmemeli.
const DUNYA = [{ ad: 'Fener Adaları', b: [0, 1, 2, 3, 4, 5], gizli: 10 }, { ad: 'Gelgit', b: [6, 7, 8, 9, 12], gizli: 11 }, { ad: 'Çiçek Dünyası', b: [13, 14, 15, 16] }, { ad: 'Buzul', b: [17, 18, 19, 20] }, { ad: 'Yerin Altı', b: [21, 22, 24, 23] }];
if (typeof module !== 'undefined') module.exports = { BOLUM, DUNYA };
