# Bilişim Sınıfı — Kurulum Rehberi

Bu klasör dört uygulamayı (Fare Macerası, Kod Macerası, Robot Atölyesi, Dino Taşıma) tek bir öğrenci girişi ve bir öğretmen paneli altında toplar. Kayıtlar ücretsiz Firebase hesabında tutulur, site GitHub Pages'te çalışır. Kurulum bir kez yapılır, yaklaşık 20 dakika sürer.

> Firebase ayarı yapılmadan da site açılır, ama **yerel modda** çalışır. Bu modda kayıtlar yalnızca o bilgisayarın tarayıcısında kalır. Denemek için uygundur.

## Klasördeki dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Öğrenci girişi. Sınıf kodu bağlanır, çocuk adına tıklar, uygulamayı seçer |
| `ogretmen.html` | Öğretmen paneli |
| `uygulamalar/` | Dört uygulama |
| `ortak/firebase-ayar.js` | **Firebase bilgilerinizi buraya yapıştıracaksınız** |
| `ortak/kayit.js` | Kayıt modülü (dokunmanıza gerek yok) |
| `ortak/uygulamalar.js` | Uygulama ve seviye listesi |
| `ortak/rozetler.js` | Rozetler ve kazanma koşulları |
| `firestore.rules` | Veritabanı güvenlik kuralları (Firebase'e yapıştırılacak) |

## 1. GitHub Pages'i açın

Dosyalar `omerfarukcetin/robotik2027` deposunda hazır. Depo herkese açık (public) olmalı.

1. Deponun **Settings → Pages** bölümünde Source olarak `Deploy from a branch`, Branch olarak `main` ve `/ (root)` seçin, sonra kaydedin.
2. Bir iki dakika sonra site şu adreste açılır: `https://omerfarukcetin.github.io/robotik2027/`

## 2. Firebase projesi açın

1. <https://console.firebase.google.com> adresine Google hesabınızla girin.
2. **Proje ekle** deyin, bir ad verin (ör. `bilisim-sinif`). Google Analytics gerekmez, kapatabilirsiniz.

## 3. Giriş yöntemlerini açın

1. Sol menüden **Authentication → Başlayın** deyin.
2. **Sign-in method** sekmesinde iki yöntemi açın:
   - **E-posta/Şifre**: öğretmen girişi için.
   - **Anonim**: öğrenciler şifresiz girebilsin diye.
3. **Settings → Authorized domains (Yetkili alan adları)** bölümüne `omerfarukcetin.github.io` adresini ekleyin.

## 4. Veritabanını açın ve kuralları yükleyin

1. Sol menüden **Firestore Database → Veritabanı oluştur** deyin.
2. Konum olarak Avrupa'yı seçin (ör. `eur3` ya da `europe-west`). **Üretim modu**nu seçin.
3. **Kurallar (Rules)** sekmesini açın. Oradaki her şeyi silip `firestore.rules` dosyasının içeriğini yapıştırın, sonra **Yayınla** deyin.

## 5. Firebase bilgilerini siteye ekleyin

1. **Proje ayarları** (sol üstteki dişli) → **Genel** sekmesinin altında **Uygulamalarınız** bölümünden web simgesine (`</>`) tıklayın. Bir takma ad verip kaydedin. Hosting kurmanıza gerek yok.
2. Ekranda çıkan `firebaseConfig` değerlerini (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId) GitHub'daki `ortak/firebase-ayar.js` dosyasına yapıştırın ve kaydedin (commit).

Bu değerlerin sitede görünmesi normaldir. Firebase web projelerinde bu bilgiler gizli değildir. Asıl korumayı 4. adımdaki kurallar sağlar.

## 6. Sınıfınızı hazırlayın

1. `https://omerfarukcetin.github.io/robotik2027/ogretmen.html` adresini açın.
2. **Yeni hesap oluştur** deyip e-posta ve şifrenizi belirleyin.
3. Sol taraftan sınıf oluşturun (ör. `1-A`).
4. **Öğrenciler** sekmesinde adları her satıra bir tane olacak şekilde yapıştırın. Her çocuğa farklı bir hayvan resmi verilir. Gizlilik için yalnızca ad ya da ad ve soyadının baş harfi yeterli (ör. "Ayşe K.").
5. **Sınıf kodu** sekmesindeki 6 haneli kodu not edin.

## 7. Laboratuvar bilgisayarları

1. Öğretmen panelinin **Sınıf kodu** sekmesindeki **sınıf bağlantısını** kopyalayın (ör. `https://omerfarukcetin.github.io/robotik2027/index.html?sinif=ABC123`) ve her bilgisayarda bir kez açın. Bilgisayar sınıfa bağlanır ve bunu hatırlar; kimsenin kod yazmasına gerek kalmaz. Bağlantıyı masaüstüne kısayol olarak da ekleyebilirsiniz. İsterseniz siteyi açıp kodu elle de yazabilirsiniz.
2. Adresi tarayıcıya yer imi ya da masaüstüne kısayol olarak ekleyin.
3. Ders başında çocuk kendi hayvan resmine tıklar, ✓ ile onaylar, uygulamayı seçer.
4. Uygulamaların sol altında çocuğun adı ve resmi görünür. Ona tıklayınca uygulama menüsüne döner. Menüdeki kapı düğmesi oturumu kapatır. Tarayıcı kapatılınca da oturum kendiliğinden kapanır.
5. Farklı sınıflar aynı laboratuvarı kullanıyorsa öğrenci ekranının altındaki **Sınıfı değiştir** ile diğer sınıfın kodu yazılır.

## Öğretmen panelinde neler var

- **İlerleme**: her öğrencinin uygulama başına yıldızı, bitirdiği seviye sayısı, toplam süresi ve son girişi. Bir öğrenciye tıklayınca seviye seviye yıldız, deneme ve ipucu sayıları açılır. Ders sırasında tablo 30 saniyede bir kendiliğinden yenilenir. Tablo CSV olarak indirilip Excel'de açılabilir.
- **Öğrenci gözünden gör**: tabloda öğrenci adının yanındaki göz simgesi (ya da öğrenci ayrıntısındaki düğme) yeni bir sekmede o öğrencinin ekranını açar. Öğrencinin yıldızları ve robotu görünür, uygulamalar denenebilir. Bu modda hiçbir şey kaydedilmez, ekranın sol altında "Önizleme · kaydedilmez" yazar.
- **Ders modu**: hangi uygulamaların açık olacağını ve Kod Macerası, Robot Atölyesi ve Dino Taşıma'da çocukların hangi seviyeye kadar gidebileceğini seçersiniz (ör. "6. seviyeye kadar · Tıkla sonu"). Kilitli seviyeler çocukların ekranında gri ve kilitli görünür. Kapalı bir uygulamayı açan çocuk bir kilit ve menüye dönüş düğmesi görür. **Herkesi beklet** düğmesi bütün uygulamaları kapatır; ders başında açıklama yaparken işe yarar. Değişiklik açık ekranlara en geç 30 saniyede yansır.
- **Rozetler**: çocuklar 18 rozeti ilerledikçe kendiliğinden kazanır (ilk seviye, bölüm bitirme, robotunu tamamlama, yıldız sayısı, çalışma süresi gibi). Yeni rozet kazanılınca ekranda madalya kutlaması çıkar, öğrenci menüsünde rozet duvarı vardır. Panelde her öğrencinin rozet sayısı ve ayrıntıda rozetleri görünür.
- **Takıldığı yerler**: sınıfın en çok zorlandığı seviyeler ve öğrenci öğrenci takıldığı yerler.
- **Robot galerisi**: öğrencilerin Robot Atölyesi'nde yaptığı robotlar.
- **Öğrenciler**: öğrenci ekleme, ad düzeltme, resim değiştirme, silme.
- **Sınıf kodu**: kodu tahtaya yansıtmak için büyük gösterir, kod yazmadan bağlanmayı sağlayan sınıf bağlantısını verir. Sınıf adını değiştirme ve sınıfı silme de burada.

## Ücretsiz kota

Firebase'in ücretsiz Spark planı bu kullanım için yeterlidir. Kayıtlar toplu gönderilir: süre 2 dakikada bir, seviye bilgisi birkaç saniyede bir yazılır. 30 kişilik bir sınıf bir derste yaklaşık 1.500 yazma yapar. Günlük sınır 20.000 yazma olduğundan günde 10'dan fazla ders rahatça sığar. Kredi kartı girmenize gerek yoktur.

## Sık sorulanlar

- **"Bu kodla bir sınıf bulunamadı" çıkıyor:** Kodu doğru yazdığınızdan, 4. adımdaki kuralların yayınlandığından ve 3. adımda Anonim girişin açık olduğundan emin olun.
- **Öğretmen panelinde "Yetki hatası" çıkıyor:** Kurallar yüklenmemiş ya da eksik yapıştırılmış olabilir (4. adım).
- **İnternet kısa süre giderse:** Kayıtlar sayfada bekler, bağlantı gelince tekrar gönderilir.
