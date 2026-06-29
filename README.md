# 🎤 Ses Stili Dönüşüm Uygulaması

Sesinizi analiz edin ve farklı ses karakterlerine gerçek zamanlı olarak dönüştürün!

## 🌟 Özellikler

### ✨ Temel Özellikler
- 🎙️ **Gerçek Zamanlı Mikrofon Girişi**: Web Audio API ile doğrudan mikrofon kaydı
- 🧠 **Akıllı Ses Analizi**: TensorFlow.js ile pitch, tempo, enerji ve formant deteksiyonu
- 🎭 **5 Farklı Ses Stili**: Sesinizi tamamen dönüştürün
- 📊 **Görsel Geri Bildirim**: Dalga formu ve spektrum analiz görselleri
- ⚙️ **Detaylı Kontrol Paneli**: Tüm parametreleri özelleştirin

### 🎭 Ses Stili Seçenekleri

| Stil | İkon | Açıklama | Parametreler |
|------|------|----------|--------------|
| **Derin Ses** | 🔵 | Ağır ve kalın ses | Pitch ↓ / Hız ↓ / Bass ↑ |
| **İnce Ses** | 🟣 | Yüksek ve keskin ses | Pitch ↑ / Hız ↑ |
| **Yumuşak Ses** | 🟢 | Dengeli ve yumuşak | Dengeli Hacim / Gürültü Azaltma |
| **Robotik Ses** | 🔴 | Yapay ve mekanik | Auto-tune + Distortion |
| **Enerjik Ses** | 🟡 | Hızlı ve enerji dolu | Hız ↑↑ / Enerji ↑ |

## 🛠️ Teknik Mimarisi

### Kullanılan Teknolojiler
- **[TensorFlow.js](https://www.tensorflow.org/js)** - Ses özelliği çıkarma ve analiz
- **[Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)** - Ses işleme ve işleme
- **[Tone.js](https://tonejs.org/)** - Ses sentezi ve playback
- **HTML5 Canvas** - Gerçek zamanlı görselleştirme

### Proje Yapısı
```
tenserflow/
├── index.html                 # Ana UI
├── css/
│   └── style.css             # Stiller (TailwindCSS benzeri)
├── js/
│   ├── app.js                # Ana uygulama mantığı
│   ├── audioProcessor.js     # Web Audio API wrapper
│   ├── voiceAnalyzer.js      # TensorFlow.js ses analizi
│   ├── voiceTransformer.js   # Ses dönüştürme motoru
│   └── stylePresets.js       # Ses stili konfigürasyonları
├── package.json              # Proje bağımlılıkları
└── README.md                 # Bu dosya
```

## 🚀 Başlangıç

### Gereksinimler
- Modern web tarayıcı (Chrome, Firefox, Edge, Safari)
- Mikrofon erişim izni
- Node.js 14+ (yerel geliştirme için)

### Kurulum

1. **Depo'yu klonlayın**:
```bash
git clone https://github.com/yourusername/voice-transformation-app.git
cd voice-transformation-app
```

2. **Bağımlılıkları yükleyin**:
```bash
npm install
```

3. **Yerel sunucuyu çalıştırın**:
```bash
npm start
```

Daha sonra tarayıcınızda `http://localhost:8080` adresini açın.

## 📖 Kullanım

### Adım 1: Kaydı Başlat
1. "🎙️ Kayıt Başlat" düğmesini tıklayın
2. Mikrofon izni ver
3. Konuş!

### Adım 2: Ses Stilini Seç
5 stili karttan birini tıkla:
- 🔵 **Derin Ses** - Ağır, bas-dolu ses
- 🟣 **İnce Ses** - Yüksek, keskin ses
- 🟢 **Yumuşak Ses** - Yumuşak, dengeli ses
- 🔴 **Robotik Ses** - Yapay, mekanik ses
- 🟡 **Enerjik Ses** - Hızlı, enerji dolu ses

### Adım 3: Parametreleri Ayarla
**Kontrol Paneli** ile fine-tune yap:
- **Pitch Kaydırma**: -2400 ila +2400 cent
- **Tempo**: 0.5x ila 2.0x
- **Hacim**: 0% ila 200%
- **Gürültü Kapısı**: -80 ila 0 dB

### Adım 4: Dinle ve İndir
- ▶️ "Dinle" - Dönüştürülmüş sesi çal
- ⬇️ "İndir" - WAV formatında indir

## 🧠 Ses Analizi Nasıl Çalışır?

### 1. **Pitch Deteksiyonu**
- YIN algoritması kullanıyor
- Autocorrelation temelinde
- 50-500 Hz aralığında detekte eder
- Gerçek zamanlı Hz ve nota adı gösterir

### 2. **Tempo Analizi**
- Enerji pulse'ını izler
- Pik deteksiyonu yapıyor
- BPM cinsinden hesaplar

### 3. **Enerji Ölçümü**
- RMS (Root Mean Square) hesapla
- dB cinsinde dönüştür
- -100 ila 0 dB aralığında

### 4. **Formant Deteksiyonu**
- Frekans alanında pik araması
- 500-2000 Hz aralığı
- Ses rengini belirler

## 🎵 Ses Dönüştürme Teknikleri

### Pitch Shifting
- Resampling temelli algoritma
- Ses hızını değiştirmeden tonu değiştirir
- Cent cinsinden kontrol (100 cent = 1 semitone)

### Time Stretching
- Tonu değiştirmeden hızı değiştirir
- Linear interpolation
- 0.5x ila 2.0x destekler

### Audio Effects
- **Distortion**: Soft clipping ile yumuşak distorsiyon
- **Reverb**: Gecikme temelli reverberasyon
- **Bass Boost**: Low-frequency peaking filter
- **Compression**: Dinamik kontrol ve mastering

## 🔧 Özel Parametreler

### stylePresets.js
Her stil için özel parametreler tanımlı:

```javascript
{
    pitchShift: -1200,      // Cent cinsinden
    tempoMultiplier: 0.8,   // Hız çarpanı
    bassBoost: 12,          // dB cinsinden
    volumeBoost: -3,        // dB cinsinden
    distortion: 0.1,        // 0-1 aralığında
    reverb: 0.3,            // 0-1 aralığında
    compression: 0.8        // 0-1 aralığında
}
```

### Kendi Presetini Oluştur

`js/stylePresets.js` dosyasında yeni bir stil ekle:

```javascript
myCustomStyle: {
    name: 'Benim Stilim',
    icon: '🎨',
    description: 'Açıklama',
    pitchShift: -600,
    tempoMultiplier: 1.2,
    // ... diğer parametreler
}
```

## 🎯 Özel Kullanım Senaryoları

### 📞 VoIP Uygulamalarında
```
Robotik Ses → Ses tanıma uygulamalarını test et
Derin Ses → Bass-dolu konuşma simulasyonu
```

### 🎙️ Podcast Üretiminde
```
Yumuşak Ses → Profesyonel podcast tonu
Enerjik Ses → Enerjik host sahne tasarımı
```

### 🎮 Oyun Geliştirmede
```
Robotik Ses → Yapay zeka karakterleri
Enerjik Ses → Aksiyon sahnesi ses efektleri
```

### 🎬 Video Prodüksiyonunda
```
Derin Ses → Dram yapımı voice-over
İnce Ses → Karakter ses efektleri
```

## 📊 Gerçek Zamanlı Görselleri

### Waveform Canvas
- Zaman alanında ses dalgasını gösterir
- Mavi çizgi, ses genliğini temsil eder

### Spectrum Canvas
- Frekans alanında analizi gösterir
- Renkli barlar, farklı frekansları temsil eder
- Spektral içeriği görselleştirir

### Analiz Paneli
- **Pitch**: Mevcut temel frekans (Hz)
- **Tempo**: Algılanan BPM
- **Enerji**: Ses yoğunluğu (dB)
- **Formant**: Ses rengi frekansı (Hz)

## 🐛 Sorun Giderme

### Mikrofon Erişim İzni Yok
- Tarayıcı izin ayarlarını kontrol et
- HTTPS kullanan siteden çalışması gerekir

### Pitch Deteksiyonu Çalışmıyor
- Yeterince yüksek sesle konuş
- Gürültü ortamında çalışması zorlaşıyor

### Performans Sorunları
- Canvas çözünürlüğünü azalt
- FFT boyutunu azalt (2048 → 1024)

### Chrome'da Kayıt Hatası
```
NotAllowedError: Permission denied
```
Çözüm: HTTPS veya localhost kullan

## 📝 Kodu Özelleştir

### Yeni Ses Efekti Ekle

`voiceTransformer.js` içinde:

```javascript
applyMyEffect(data, amount) {
    const result = new Float32Array(data.length);
    
    // Kendi mantığını ekle
    for (let i = 0; i < data.length; i++) {
        result[i] = data[i] * amount;
    }
    
    return result;
}
```

### Mikrofon Hassasiyetini Ayarla

`audioProcessor.js` içinde:

```javascript
this.gainNode.gain.value = 1.5; // Sessiz ses için 1.5
```

### Canvas Görünümü Değiştir

`app.js` içinde drawWaveform() fonksiyonunu düzenle:

```javascript
waveformCtx.lineWidth = 3;      // Çizgi kalınlığı
waveformCtx.strokeStyle = 'red'; // Rengini değiştir
```

## 🚀 İleri Özellikler

### Planlı Geliştirmeler
- [ ] Gerçek-zaman auto-tune için ML modeli
- [ ] Çoklu efekt zincirlemesi
- [ ] Ses kaydı işleme kütüphanesi (Librosa uyumlu)
- [ ] Ses modifiye etme (voiceover) önceden ayarları
- [ ] Cloud destekli işleme
- [ ] WebGL tabanlı spektrogram analiz
- [ ] Canlı streaming desteği
- [ ] iOS/Android uygulaması

## 🤝 Katkıda Bulun

Katkılar çok hoştur! Lütfen:

1. Depo'yu fork et
2. Özellik dalını oluştur (`git checkout -b feature/AmazingFeature`)
3. Değişikliklerini commit et (`git commit -m 'Add some AmazingFeature'`)
4. Dalı push et (`git push origin feature/AmazingFeature`)
5. Pull Request aç

## 📄 Lisans

MIT Lisansı altında - [LICENSE](LICENSE) dosyasını görmek için.

## 👤 Yapımcı

**[Adınız]**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🙏 Teşekkürler

- [TensorFlow.js](https://www.tensorflow.org/js)
- [Tone.js](https://tonejs.org/)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- Tüm katkıda bulunanlara

## 📞 İletişim

Sorularınız veya önerileriniz için:
- Issue aç
- Email gönder
- Twitter'da bul

---

**Yapılan sürüm**: v1.0.0  
**Son güncelleme**: 2024  
**Durum**: 🟢 Aktif Geliştirme
