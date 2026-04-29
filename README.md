# SARSA Network Optimizer & Analyzer 📡🤖

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![RL](https://img.shields.io/badge/AI-Reinforcement%20Learning-orange)

Bu proje, **SARSA (State-Action-Reward-State-Action)** Pekiştirmeli Öğrenme algoritmasını kullanarak dinamik ağ topolojilerinde akıllı trafik yönlendirme simülasyonu gerçekleştirir.

## 🌟 Öne Çıkan Özellikler
- **Gerçek Zamanlı Öğrenme:** Paketler, ağdaki tıkanıklıkları (congestion) deneyimleyerek en hızlı yolu kendi başlarına öğrenir.
- **Dinamik Trafik Simülasyonu:** Link kapasiteleri ve yoğunlukları zamanla değişir, algoritma bu değişimlere anlık adapte olur.
- **Interaktif Dashboard:** Alpha, Gamma ve Epsilon gibi RL parametrelerini canlı olarak simülasyon sırasında test edebilirsiniz.
- **Görsel Analiz:** Q-Table tablosu üzerinden ajanın "beynindeki" karar mekanizmasını anlık takip edebilirsiniz.

## 🧠 Algoritma Detayları
Proje, klasik SARSA güncelleme kuralını temel alır:
`Q(s, a) ← Q(s, a) + α [r + γ Q(s', a') - Q(s, a)]`

### Ödül Fonksiyonu (Reward System)
- **Düşük Yoğunluk:** +10 (Hızlı İletim)
- **Orta Yoğunluk:** 0 (Normal)
- **Yüksek Yoğunluk:** -5 (Gecikme)
- **Aşırı Yoğunluk:** -20 (Paket Kaybı Riski)

## 🛠 Kurulum ve Çalıştırma
Herhangi bir bağımlılık (dependency) gerektirmez. Sadece bir tarayıcıda açmanız yeterlidir.

1. Projeyi klonlayın: `git clone https://github.com/kullaniciadi/sarsa-network-analysis.git`
2. `index.html` dosyasını tarayıcıda açın veya bir local server üzerinden çalıştırın.

## 🎨 Teknoloji Yığını
- **Frontend:** HTML5, Vanilla CSS (Glassmorphism), JavaScript
- **Visualization:** HTML5 Canvas API
- **AI Logic:** Custom SARSA Reinforcement Learning Implementation

---
Bu proje, BMU dersleri kapsamında geliştirilmiş olup akademik ve hobi amaçlı kullanıma uygundur.
