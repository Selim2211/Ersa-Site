import io,re,html,urllib.parse as up
s=io.open('index.html',encoding='utf-8').read()
P=[('cleanball','lacivert','Cleanball Masaj Kremi','200 ml','Yoğun geçen günün sonunda ferah bir mola. Sürdüğünüz yerde serin bir his bırakır.',
 [('Mentol','Cilde sürüldüğünde serinletir, ferahlık hissi verir.'),('Papatya özü','Cildin nem kazanmasına yardımcı olur.'),('İki boy','200 ml evde, 100 ml çantada.')],'İstediğiniz bölgeye dairesel hareketlerle, hafifçe masaj yaparak sürün.'),
('genel','sis','Genel Temizlik','1000 ml','Parke ve kalebodur gibi sert zeminleri temizler, arkasında kalıcı ve hoş bir koku bırakır.',
 [('35-40 litre','Bir şişeden çıkan temizlik suyu. Konsantre olduğu için uzun süre gider.'),('Ritha özü','Sabun ağacının meyvesi, formülün bitkisel temizlik gücü.'),('Fosfatsız','İçeriğinde fosfat (STTP) bulunmaz.')],'1 litre suya kirin durumuna göre 1 veya 2 kapak ekleyin. Silip kurularsanız sonuç daha da güzel olur.'),
('gunes','yesil','Güneş Kremi','50 faktör, 100 ml','Hassas ciltler için yüksek koruma. Kolay sürülür, yapış yapış bırakmaz.',
 [('50 faktör','Güneş ışınlarının zararlı etkilerini azaltmaya yardımcı olur.'),('Aloe vera ve panthenol','Güneş altındaki cilde bakım desteği.'),('30 dakika önce','Güneşe çıkmadan sürün, etkisini baştan alın.')],'Tüm vücuda eşit yayın. Denize her giriş çıkıştan sonra yenileyin.'),
('sprey','lacivert','Oda Spreyi Anti Sigara','500 ml','Sigara kokusu sinen odalar, iş yerleri ve arabalar için kalıcı, hoş bir koku.',
 [('1 püskürtme','Konsantre formülde küçük bir oda için çoğu zaman yeterli.'),('Ev, ofis, araba','Kapalı her alanda kullanabilirsiniz.'),('Başka kokular','Bahar Esintisi ve Özel çeşitleri de var.')],'Ortamın büyüklüğüne göre bir kez püskürtün, isterseniz artırın.'),
('macun','sis','Diş Macunu','100 ml','Aloe vera ve propolisli formül. Dişleri çizmeden beyazlatmaya yardımcı olur.',
 [('Aloe vera ve propolis','Günlük ağız bakımınızı destekler.'),('Misvak özü','Yüzyıllardır bilinen diş temizliği bitkisi, tüpün içinde.'),('2 dakika','Günde iki kez, bezelye tanesi kadarı yeter.')],'Sabah ve akşam iki dakika fırçalayın. Fırçanızı en az 3 ayda bir değiştirin.'),
('damla','yesil','Damla Konsantre','1000 ml','Tek şişeyle cam, araba, mobilya ve ahşap. Adını kullanım miktarından alır.',
 [('2 damla','1 litre suya bu kadarı yeter.'),('Dört ayrı iş','Araç, cam, mobilya ve ahşap temizliği.'),('Lekelere de','Kumaş ve halı lekesine doğrudan uygulanabilir.')],'1 litre suya 2 damla ekleyin. Lekede önce ılık su, sonra ürünü döküp silin.'),
('banyo','lacivert','Banyo ve WC Temizleyici','1000 ml','Kireç ve sabun izlerini kolayca çözer, arkasında temiz bir koku bırakır.',
 [('Bitki asitleri','Kireç ve sabun kalıntısını çözen güç.'),('Tek ürün, tüm banyo','Duşakabin, küvet, lavabo, batarya ve fayans.'),('Sulandırılabilir','1 litre suya 3 kapak ile püskürterek de kullanılır.')],'Püskürtün, ovalayın, durulayın. Kuru bezle kurularsanız parlaklık daha uzun kalır. Başka temizlik ürünleriyle karıştırmayın.'),
('kalsiyum','sis','Kalsiyum, Magnezyum, Çinko, D Vitamini','90 kapsül','Dört vitamin ve mineral tek kapsülde. Bitkisel kapsül, dolgu ve katkı maddesi yok.',
 [('515 mg kalsiyum','2 kapsülde, günlük referans değerin %64’ü.'),('250 mg magnezyum','Günlük referans değerin %67’si.'),('15 mg çinko, 10 mcg D vitamini','Tek kutuda bir arada.')],'Takviye edici gıdadır, ilaç değildir. Hastalıkların önlenmesi veya tedavisi için kullanılmaz. Önerilen günlük dozu aşmayın. Hamilelik, emzirme, hastalık veya ilaç kullanımında doktorunuza danışın.'),
('sampuan','yesil','Bio Şampuan','300 ml','Yıpranmış, bakım isteyen saçlar için. Saçın yumuşak, parlak ve canlı görünmesine yardımcı olur.',
 [('Bal özü','Bitki özleriyle birlikte formülün kalbinde.'),('Ginseng ve at kestanesi','Yoğun bakım isteyen saçlar için seçilen bitki özleri.'),('Haftada 2-3 kez','Düzenli kullanım için önerilen sıklık. 1000 ml boyu da var.')],'Islak saça hafifçe masaj yaparak uygulayın, bol suyla durulayın.'),
('kantaron','lacivert','Kantaron Özlü Krem','100 ml','Kuruyan cilde nem ve bakım. Hafif dokunuşlarla sabah akşam kullanılır.',
 [('Kantaron özü','Sarı kantaronun özü, günlük cilt bakımında.'),('E vitamini ve provitamin B5','Cildin daha sıkı görünmesine yardımcı olur.'),('Pirinç yağı','Kuru cilde ihtiyacı olan nemi verir.')],'Parmak uçlarınıza alın, sabah ve akşam cildinize hafif dokunuşlarla uygulayın.')]
def parfum(k,n,t): return (k,'lacivert',n,'100 ml',f'Hoş kokusuyla sizi saran, canlandırıcı bir {t} parfümü.',[('Zengin notalar','Canlandırıcı enerjisini zengin notalardan alır.'),('Cam şişe','100 ml sprey şişede.')],'Temiz cilde uygulayın, isterseniz gün içinde tekrarlayın.')
SEQ={p[0] for p in P}   # penceresinde 3B ürün animasyonu olanlar; ötekilerin penceresinde sahne filmi oynar
KADIN,ERKEK=['lilyum','krizantem','frezya','gardenya','amira','venus'],['okyanus','kuzey','poyraz','amir','ayaz','valens']
AD={'lilyum':'Lilyum','krizantem':'Krizantem','frezya':'Frezya','gardenya':'Gardenya','amira':'Amira','venus':'Venüs','okyanus':'Okyanus','kuzey':'Kuzey','poyraz':'Poyraz','amir':'Amir','ayaz':'Ayaz','valens':'Valens'}
P+=[parfum(k,AD[k],'kadın') for k in KADIN]+[parfum(k,AD[k],'erkek') for k in ERKEK]
UY=' Takviye edici gıdadır, ilaç değildir. Hastalıkların önlenmesi veya tedavisi için kullanılmaz. Önerilen günlük dozu aşmayın, çocukların ulaşamayacağı yerde saklayın. Hamilelik, emzirme, hastalık veya ilaç kullanımında doktorunuza danışın.'
P+=[
('argan','yesil','Argan Yağlı Şampuan','300 ml','Saçınızı temizlerken düzenli kullanımda bakımını da destekler.',[('Argan yağı','Formülünde argan yağı ve panthenol var.'),('Boyalı saça uygun','Boyalı saçlarda da rahatlıkla kullanılır.'),('1000 ml boyu da var','Kalabalık evler için büyük şişe.')],'Avucunuza bir miktar alıp ıslak saça uygulayın, isterseniz tekrarlayın.'),
('papatya','sis','Papatya Özlü Duş Jeli','500 ml','Cildi kurutmadan nazikçe temizlemeye yardımcı olur, duştan sonra ferah hissettirir.',[('Papatya özü','Hoş kokulu formülün bitkisel tarafı.'),('Ritha özü','Sabun ağacının meyvesinden gelen temizlik.'),('1000 ml boyu da var','Pompalı büyük şişesi de bulunuyor.')],'Lifinize ya da banyo süngerinize dökün, köpürterek kullanın.'),
('ellosyonu','lacivert','El Losyonu','200 ml','Gün boyu yıkanan, kuruyan eller için nem desteği.',[('Aloe vera','Formülünde aloe vera özü var.'),('Panthenol ve E vitamini','Ellerinizi nemlendirmeye yardımcı olur.'),('İki boy','200 ml evde, 100 ml çantada.')],'Ellerinize yeterli miktarda alın, masaj yaparak yedirin.'),
('kolonya','yesil','Mandalina Kokulu Kolonya','400 ml','Misafire de kendinize de: mandalina kokulu ferahlık.',[('Mandalina kokusu','Alışılmış limonun yanına taze bir seçenek.'),('400 ml','Evin, iş yerinin ortak şişesi.'),('Pompalı hali de var','Aparatlı şişesiyle tek elle kullanılır.')],'Haricen kullanılır. Yanıcıdır; ateşten, güneşten ve çocuklardan uzak tutun.'),
('cserum','lacivert','Vitamin C Serumu','30 ml','Akşam bakımınıza eklenen birkaç damla. Cildin yenilenme sürecini desteklemeye yardımcı olur.',[('C vitamini','Antioksidan etkisiyle bilinir.'),('Niacinamide','Cilt bakımının sevilen içeriklerinden.'),('Greyfurt ve gotu kola','Formülü tamamlayan bitki özleri.')],'Akşam, temizlenmiş yüz ve boyna dairesel hareketlerle uygulayın. Kuruduktan sonra kreminizi sürebilirsiniz.'),
('altin','yesil','Altın Maske','150 ml','Soyularak çıkan maske. Cildi nemlendirir, ölü hücrelerin temizlenmesine yardımcı olur.',[('Soyulabilir','Kuruyunca soyarak çıkarırsınız.'),('15-20 dakika','Sürün, kurumasını bekleyin.'),('Haftada 1 kez','Önerilen kullanım sıklığı.')],'Göz ve dudak çevresi hariç, yüz ve boyna ince bir kat sürün. Kuruyunca soyup suyla durulayın.'),
('bebek','sis','Bebek Şampuanı','300 ml','Bebeğinizin narin tenini ve yumuşak saçını nazikçe temizler, nemlendirir.',[('Cilt dostu pH','pH değeri bebeğinizin cildiyle uyumludur.'),('Papatya özü','Formülünde papatya özü var.'),('Yumuşak ve parlak','Saça yumuşaklık ve parlaklık kazandırır.')],'Saçı ılık suyla ıslatın, avucunuza bir miktar alıp hafif masajla uygulayın, durulayın.'),
('yuzjeli','lacivert','Yüz Temizleme Jeli','200 ml','Makyaj kalıntısını, yağı ve kiri arındırmaya yardımcı olur.',[('Her cilt tipine','Tüm cilt tiplerine uygun geliştirildi.'),('Aloe vera ve panthenol','Temizlerken bakım desteği.'),('Sabah ve akşam','Düzenli kullanımda cildin yumuşak görünmesine destek olur.')],'Islak yüze az miktarda alıp hafif masajla köpürtün, bol suyla durulayın.'),
('elma','sis','Bulaşık Sıvısı','Elma kokulu, 1000 ml','Elde bulaşık için birkaç damlası yeten, elma kokulu temizlik.',[('Birkaç damla','Ilık suya damlatmanız yeter.'),('Ritha özü','Sabun ağacının meyvesi.'),('Musluk ve mutfağa da','Musluk başlıklarında, mutfak temizliğinde de kullanılır.')],'Ilık suya birkaç damla damlatıp bulaşıklarınızı yıkayın.'),
('yagcozucu','yesil','Yağ Çözücü','1000 ml','Zorlu mutfak yağları için konsantre temizlik.',[('Konsantre','İlk kullanımda sade, sonra 1’e 1 ya da 1’e 3 sulandırılır.'),('Ritha özü','Sabun ağacının meyvesi.'),('Sıcak suyla','Sıcak suyla kullanmanız önerilir.')],'Yağlı yüzeye püskürtün, biraz bekleyin, durulayın.'),
('jel','lacivert','Bulaşıkmatik Jel','1000 ml','Bulaşık makineniz için jel temizleyici.',[('Enzimli formül','Ritha özü, enzim ve sitrik asit bir arada.'),('Kolay ölçü','Haznenin minimum çizgisine kadar yeter.'),('1000 ml','Mutfak dolabına sığan büyük boy.')],'Makinenin haznesine minimum çizgisi dolacak kadar koyun. Kimyasal parlatıcıyla birlikte kullanmayın.'),
('kirec','yesil','Bio Kireç Çözücü','1000 ml','Çaydanlık, su ısıtıcısı, musluk ve duşakabindeki kireç için.',[('Sitrik ve laktik asit','Kireci çözen asitler.'),('Çaydanlıkta','500 ml suya yarım çay bardağı ekleyip kaynatın.'),('Muslukta','500 ml sıcak suya 1 çay bardağı, sprey şişesiyle uygulayın.')],'Sonrasında bol suyla durulayın. Alüminyum, mermer, ahşap gibi aside dayanıksız yüzeylerde kullanmayın.'),
('renkliler','lacivert','Çamaşır Yıkama Sıvısı','Renkliler için, 1000 ml','Renklileriniz için özel formül. Soğuk suda da etkili temizlik.',[('Soğuk suda da','Düşük sıcaklıkta kullanabilirsiniz.'),('Kumaş bakımı','Kumaşın bakımını desteklemeye yardımcı olur.'),('Beyazlara ayrı','Beyazlar ve siyahlar için de çeşitleri var.')],'Yumuşak suda az kirliye 1,5, çok kirliye 2 kapak; sert suda 2 ve 3 kapak. 1 kapak 15 ml.'),
('tul','yesil','Tül ve Perde Yıkama Tozu','500 gr','Tül ve perdeleriniz için özel temizlik ve bakım.',[('30-40 gr','Bir yıkamaya bu kadarı yeter.'),('Konsantre','Az kullanılır, uzun gider.'),('Fosfatsız','İçeriğinde fosfat (STTP) bulunmaz.')],'Makinenin deterjan gözüne 2 ölçek koyup çalıştırın.'),
('hali','lacivert','Halı Şampuanı','1000 ml','Halı, kanepe ve döşemelik kumaşlar için konsantre temizlik.',[('2 kapak','1 litre suya bu kadarı yeter.'),('Durulama yok','Silmeniz yeterli, ayrıca durulamanız gerekmez.'),('Koltuklara da','Döşemelik kumaşlarda da kullanılır.')],'1 litre suya 2 kapak ekleyip silin. Lekeye doğrudan döküp birkaç dakika bekletebilirsiniz.'),
('kremyuzey','yesil','Krem Yüzey Temizleyici','500 ml','Mutfak, lavabo, banyo ve tuvaletteki leke ve kirler için.',[('Tek ürün, çok yüzey','Mutfaktan banyoya aynı şişe.'),('500 ml','Lavabonun yanında kolayca durur.'),('Kolay kullanım','Nemli beze dökün, ovalayın, durulayın.')],'Önce çalkalayın. Çok hassas yüzeylerde kullanmayın.'),
('cvitamini','lacivert','C Vitamini','60 kapsül','Turunç ve kuşburnu ekstreleri ilaveli C vitamini. Dolgu ve katkı maddesi yok.',[('780 mg C vitamini','1 kapsülde.'),('Turunç ekstresi','1 kapsülde 40 mg.'),('Kuşburnu ekstresi','1 kapsülde 40 mg.')],'Yetişkinler için günde 1 kapsül, bol suyla.'+UY),
('d3k2','sis','Vitamin D3 ve K2','Damla, 30 ml','Naturel sızma zeytinyağı içinde D3 ve K2 vitamini.',[('12,5 mcg D3 vitamini','1 damlada.'),('5,6 mcg K2 vitamini','1 damlada, menakuinon-7 formunda.'),('Sade içerik','Koruyucu, tatlandırıcı, şeker, gluten içermez.')],'11 yaş ve üzeri için yemekle birlikte günde 1-2 damla.'+UY),
('omega','lacivert','Omega 3','80 jel kapsül','Trigliserid formda balık yağı.',[('2000 mg balık yağı','2 jel kapsülde, trigliserid formda.'),('600 mg EPA','2 jel kapsülde.'),('EPA %30, DHA %20','Kutunun üzerinde yazan oran.')],'Yetişkinler için sabah ve akşam birer kapsül, bol suyla.'+UY),
('magnezyum','sis','Magnezyum Sitrat','60 kapsül','Sitrat formunda magnezyum. Bitkisel kapsül, dolgu ve katkı maddesi yok.',[('250 mg magnezyum','3 kapsülde.'),('%67','Günlük referans değerin karşılanan kısmı.'),('Bitkisel kapsül','Kapsülün kendisi de bitkisel bazlı.')],'11 yaş ve üzeri için günde 3 defa 1 kapsül, bol suyla.'+UY),
('kollajen','lacivert','Tip 1-2-3 Kollajen ve C Vitamini','Toz, 200 gr','Üç tip hidrolize kollajen ve C vitamini tek ölçekte.',[('7500 mg tip 1 kollajen','1 ölçekte.'),('1800 mg tip 3, 100 mg tip 2','Aynı ölçekte bir arada.'),('570 mg C vitamini','1 ölçekte.')],'Günde bir kez 1 ölçeği (10 g) bir bardak sıcak suya karıştırıp için.'+UY),
('propolis','yesil','Sıvı Propolis','30 ml','Damlalıklı şişede, su bazlı propolis.',[('66 mg propolis','5 damlada.'),('Su bazlı','İçinde su, propolis ve asitlik düzenleyici var.'),('Damlalıklı şişe','Ölçmesi kolay.')],'Çalkalayın, yarım bardak suya 5 damla damlatıp günde iki kez için.'+UY),
('kahve','lacivert','4’ü 1 Arada Kahve','350 gr','Reishi mantarı ve moringalı, kremalı kahve.',[('Reishi mantarı','Karışımın %2’si.'),('Moringa','Karışımın %1,75’i.'),('Fincana göre','Küçük fincana 1, büyük fincana 2 kaşık.')],'Üzerine sıcak su ekleyip karıştırın. Süt ürünü içerir; eser miktarda soya ve buğday bulunabilir.'),
('moringa','yesil','Moringa Çayı','20 süzen poşet','Tek bitki, sade bir fincan: moringa yaprağı.',[('Yalnızca moringa','İçeriğinde başka bir şey yok.'),('3-5 dakika','Taze kaynamış suda demleyin.'),('Fincana 1 poşet','Demlikte de fincanda da olur.')],'Hamileler kullanmamalıdır. Kuru ve serin yerde saklayın.'),
]
D={p[0]:p for p in P}
PARFUM={k:'Kadın parfümü, 100 ml' for k in KADIN}|{k:'Erkek parfümü, 100 ml' for k in ERKEK}
ALT={'krem':'Cleanball Masaj Kremi, sabah ışığında taşın üstünde; yanında krem, nane ve papatya','masaj':'Ahşap masada oturan bir kadın koluna krem sürüyor, önünde Cleanball Masaj Kremi duruyor',
'gunes':'Güneş Kremi, sahilde kumun üstünde, hasır şapkanın yanında','macun':'Diş Macunu, banyo rafında aloe vera ve petek balın yanında','sampuan':'Bio Şampuan, koyu yeşil mermerin üstünde, yanında bal','kantaron':'Kantaron Özlü Krem, gün batımında sarı kantaron çiçeklerinin arasında',
'lilyum':'Lilyum parfümü, suyun kenarında beyaz zambakların arasında','krizantem':'Krizantem parfümü, mürdüm ipek üstünde krizantem çiçeklerinin arasında','okyanus':'Okyanus parfümü, dalgaların vurduğu koyu bir kayanın üstünde',
'genel':'Genel Temizlik, yeni silinmiş ahşap zeminde, yanında bez ve pembe çiçekler','damla':'Damla Konsantre, tertemiz bir pencerenin önünde, yanında su kâsesi','banyo':'Banyo ve WC Temizleyici, parlak lavabonun kenarında','sprey':'Oda Spreyi, ceviz sehpanın üstünde süsen çiçeklerinin önünde','kalsiyum':'Kalsiyum, Magnezyum, Çinko, D Vitamini kutusu, kahvaltı masasında'}
ALT|={'argan':'Argan Yağlı Şampuan, taş tezgâhta argan yağı kâsesi ve zeytin dalının yanında','papatya':'Papatya Özlü Duş Jeli, papatya tarlasında taşın üstünde, yanında köpük','ellosyonu':'El Losyonu, mermerde pamuk dalları ve beyaz ipeğin arasında','kolonya':'Mandalina kokulu kolonya, deniz manzaralı terasta mandalinaların yanında','cserum':'Vitamin C Serumu, cam tablada greyfurt ve yeşil yaprakların yanında','altin':'Altın Maske, siyah mermerde altın rengi maske dokusunun yanında','bebek':'Bebek Şampuanı, küvet kenarında köpükler ve sarı ördeğin yanında','yuzjeli':'Yüz Temizleme Jeli, sıçrayan suyun önünde, yanında salatalık dilimleri',
'frezya':'Frezya parfümü, pembe ipek üstünde frezyaların yanında','gardenya':'Gardenya parfümü, gün batımında taşın üstünde, yanında gardenyalar','amira':'Amira parfümü, oymalı mermerde beyaz şakayık ve saten kurdelenin yanında','venus':'Venüs parfümü, deniz kıyısında istiridye kabuğunun içinde, yanında inciler','kuzey':'Kuzey parfümü, buz kütlesinin üstünde karlı çam dalının yanında','poyraz':'Poyraz parfümü, sisli ormanda yosunlu taşın üstünde','amir':'Amir parfümü, siyah taşın üstünde, arkasında kor ve duman','ayaz':'Ayaz parfümü, şömine başında tarçın ve kızıl yaprağın yanında','valens':'Valens parfümü, akşam ışıklarında şehir manzaralı terasta',
'elma':'Elma kokulu bulaşık sıvısı, mutfak tezgâhında kadeh ve yeşil elmanın yanında','yagcozucu':'Yağ Çözücü, ocağın önünde, yanında yarım limon','jel':'Bulaşıkmatik Jel, tabakların yanında, arkasında sıçrayan su','kirec':'Bio Kireç Çözücü, akan musluğun yanında','renkliler':'Renkliler için çamaşır yıkama sıvısı, ipteki çamaşırların önünde, yanında lavanta','tul':'Tül ve Perde Yıkama Tozu, uçuşan tül perdenin önünde','hali':'Halı Şampuanı, desenli halının üstünde fırça ve köpüğün yanında','kremyuzey':'Krem Yüzey Temizleyici, mutfak tezgâhında mor bez ve gardenyanın yanında',
'cvitamini':'C Vitamini kutusu, portakal bahçesinde portakal ve kuşburnunun yanında','d3k2':'Vitamin D3 ve K2 damla, güneşli pencerede zeytinyağı ve zeytin dalının yanında','omega':'Omega 3 kutusu, deniz kenarında kapsül kâsesi ve limonun yanında','magnezyum':'Magnezyum Sitrat kutusu, badem, ıspanak ve bitter çikolatanın yanında','kollajen':'Kollajen ve C Vitamini kutusu, portakal ve portakal çiçeğinin yanında','propolis':'Sıvı Propolis, arı kovanlarının önünde bal peteğinin yanında','kahve':'4’ü 1 Arada Kahve, dumanı tüten fincan ve kahve çekirdeklerinin yanında','moringa':'Moringa Çayı, çay bahçesinde dumanı tüten bardağın yanında'}
RENK={'krem':'#2f4a3c','lilyum':'#a9bdb6','krizantem':'#3a1526','okyanus':'#27456f'}
V='?v=15'
def img(k,sizes,lazy=True): return f'<img src="images/sahne/{k}.webp{V}" srcset="images/sahne/{k}-s.webp{V} 720w, images/sahne/{k}.webp{V} 1200w" sizes="{sizes}" alt="{ALT[k]}" width="1200" height="1600"'+(' loading="lazy"' if lazy else '')+'>'
def foto(k,sizes): return f'<div class="foto" data-sahne="{k}"'+(f' style="background:{RENK[k]}"' if k in RENK else '')+f'>{img(k,sizes)}</div>'
def kart(k,n):
    p=D[k]; return f'        <li><a class="kart" href="#{k}">{foto(k,f"(max-width: 620px) 46vw, (max-width: 900px) 31vw, {round(100/n)}vw")}<div class="kart-isim"><h3>{p[2]}</h3><p>{PARFUM.get(k,p[3])}</p><u>İncele</u></div></a></li>\n'
def raf(ks,n=4): return f'      <ul class="raf" style="--n:{n}">\n'+''.join(kart(k,n) for k in ks)+'      </ul>\n'
def bas(h,p): return f'      <div class="kat-bas">\n        <h2>{h}</h2>\n        <p>{p}</p>\n      </div>\n'
def one(k,urun,h,yazi,alt): return f'      <div class="one">\n        {foto(k,"(max-width: 900px) 100vw, 50vw")}\n        <div class="one-yazi">\n          <h3>{h}</h3>\n          {yazi}\n          {alt}\n        </div>\n      </div>\n'
wa=lambda t:'https://wa.me/905057858574?text='+up.quote(t)
head=s[:s.index('<main id="icerik">')]
T,DS='Ersağ ürünleri: kişisel bakım, parfüm, temizlik, takviye','Ersağ ürünleri kategori kategori: ne işe yarar, içinde ne var, nasıl kullanılır. Sorularınız için Esra Akıncı.'
head=re.sub(r'<title>.*?</title>',f'<title>{T} | Esra Akıncı</title>',head)
head=re.sub(r'(<meta name="description" content=")[^"]*','\\1'+DS,head)
head=re.sub(r'(og:title" content=")[^"]*','\\1'+T,head); head=re.sub(r'(og:description" content=")[^"]*','\\1Ne işe yarar, içinde ne var, nasıl kullanılır.',head)
head=head.replace('href="#top" class="brand"','href="index.html" class="brand"')
head=re.sub(r'href="#(hakkimda|ersag|katalog|firsat|iletisim)"',r'href="index.html#\1"',head)
head=re.sub(r'(<link rel="stylesheet" href="styles\.css\?v=\d+">)',r'\1\n  <link rel="stylesheet" href="urunler.css'+V+'">',head)
head=head.replace('href="urunler.html#','href="#')
BAKIM=['gunes','macun','sampuan','kantaron','argan','papatya','cserum','altin','yuzjeli','ellosyonu','bebek','kolonya']
TEMIZLIK=['genel','damla','banyo','sprey','elma','yagcozucu','jel','kirec','renkliler','tul','hali','kremyuzey']
TAKVIYE=['cvitamini','d3k2','omega','magnezyum','kollajen','propolis','kahve','moringa']
assert sorted(BAKIM+TEMIZLIK+TAKVIYE+KADIN+ERKEK+['cleanball','kalsiyum'])==sorted(D)
KAPI=[('kisisel-bakim','Kişisel bakım','kantaron',f'{len(BAKIM)+1} ürün'),('parfum','Parfüm','lilyum',f'{len(KADIN+ERKEK)} ürün'),('temizlik','Temizlik','genel',f'{len(TEMIZLIK)} ürün'),('takviye','Takviye','kalsiyum',f'{len(TAKVIYE)+1} ürün')]
o=[head+f"""<main id="icerik">
    <!-- Bu sayfayı tools/urun3b/sayfa.py üretir; elle değiştirmeyin -->
    <section class="giris" id="top">
      <div class="giris-yazi">
        <h1>Ürünlerimiz</h1>
        <p>Bir kategori seçin, beğendiğiniz ürüne dokunun. İçinde ne var, nasıl kullanılır, hepsi açılır.</p>
      </div>
      <nav class="kapilar" aria-label="Ürün kategorileri">
"""+''.join(f'        <a href="#{i}">{img(k,"(max-width: 900px) 45vw, 24vw",False).replace(ALT[k],"")}<b>{n}</b><span>{c}</span></a>\n' for i,n,k,c in KAPI)+"""      </nav>
    </section>

"""]
o.append('    <section class="kat yesil" id="kisisel-bakim">\n'+bas('Kişisel bakım','Cildiniz, saçınız ve gülüşünüz için her gün elinizin altında duracak ürünler.')
 +one('krem','cleanball','Günün yorgunluğuna ferah bir mola','<p>Cleanball Masaj Kremi, mentolün serinliğini papatya özüyle buluşturur. İstediğiniz bölgeye sürün, hafifçe masaj yapın.</p>',
  f'<div class="one-alt">{img("masaj","(max-width: 900px) 42vw, 20vw")}<div><p><b>200 ml</b> evde, <b>100 ml</b> çantada.</p><a class="link" href="#cleanball">Masaj kremini incele</a></div></div>')
 +raf(BAKIM)+'    </section>\n\n')
o.append('    <section class="kat lacivert" id="parfum">\n'+bas('Parfüm','Sizi anlatan kokuyu bulun. Hangisi size yakışır, birlikte seçelim.')+'      <h3 class="alt-bas">Kadın</h3>\n'+raf(KADIN,3)+'      <h3 class="alt-bas">Erkek</h3>\n'+raf(ERKEK,3)+'    </section>\n\n')
o.append('    <section class="kat sis" id="temizlik">\n'+bas('Temizlik','Çoğu konsantre: az kullanılır, uzun gider. Zeminden cama, banyodan odanın kokusuna.')+raf(TEMIZLIK)+'    </section>\n\n')
k=D['kalsiyum']
o.append('    <section class="kat yesil" id="takviye">\n'+bas('Takviye','Beslenmenize destek olan takviye edici gıdalar, yanında kahve ve çay.')
 +one('kalsiyum','kalsiyum',k[2],f'<p>{k[4]}</p>\n          <p class="uyari">Takviye edici gıdadır, ilaç değildir. Hastalıkların önlenmesi veya tedavisi için kullanılmaz.</p>','<a class="link" href="#kalsiyum">İçeriğini incele</a>')+raf(TAKVIYE)+'    </section>\n\n')
o.append(f"""    <section class="son">
      <h2>Hangisi size uygun, birlikte seçelim</h2>
      <p>Evinizi, cildinizi, bütçenizi anlatın. Size uyanı ve güncel fiyatını yazayım.</p>
      <div class="hero-act">
        <a class="btn" href="{wa("Merhaba Esra Hanım, bana uygun Ersağ ürünlerini birlikte seçebilir miyiz?")}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#ico-wa"/></svg>WhatsApp'tan yazın</a>
        <a class="link" href="index.html#katalog">Tüm kataloğa bak</a>
      </div>
      <p class="not">Ürün bilgileri Ersağ'ın resmî sitesinden alındı. Ürün görselleri bilgisayarda hazırlanmıştır; sahnelerdeki çiçek, su ve kişi gibi ögeler temsilidir.</p>
    </section>
  </main>

  <!-- Ürün pencereleri (pencere.js açar). 3B animasyon: images/urun/<ad>-l.mp4 bilgisayar, -s.mp4 telefon (urunler.js) -->
""")
for (k,r,n,ml,lead,facts,use) in P:
    f=''.join(f'\n            <li><b>{a}</b><span>{b}</span></li>' for a,b in facts)
    shot=f'<div class="urun-shot sahneli" data-sahne="{k}">{img(k,"(max-width: 900px) 80vw, 520px")}</div>' if k not in SEQ else f'<div class="urun-shot"><img src="images/urun/{k}.webp?v=10" alt="Ersağ {n}, {ml}" width="1204" height="1400" loading="lazy"></div>'
    o.append(f"""  <dialog class="urun {r}" id="{k}"{'' if k not in SEQ else f' data-seq="{k}"'} aria-labelledby="{k}-ad">
    <button class="kapat" type="button" aria-label="Kapat"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
    <div class="urun-pin">
      {shot}
      <div class="urun-copy">
        <h2 id="{k}-ad">{n}</h2>
        <p class="boy">{PARFUM.get(k,ml)}</p>
        <p class="lead">{lead}</p>
        <ul class="facts">{f}
        </ul>
        <p class="use">{use}</p>
      </div>
    </div>
  </dialog>
""")
tail=s[s.index('<dialog class="invite"'):s.index('  <script src="main.js')]
o.append('\n  '+tail.strip()+f'\n\n  <script src="main.js?v=7" defer></script>\n  <script src="pencere.js{V}" defer></script>\n  <script src="sahne.js{V}" defer></script>\n  <script type="module" src="perfume.js?v=7"></script>\n  <script type="module" src="urunler.js{V}"></script>\n</body>\n</html>\n')
io.open('urunler.html','w',encoding='utf-8',newline='\n').write(''.join(o))
