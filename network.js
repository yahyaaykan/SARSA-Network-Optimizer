class Network {
    constructor() {
        this.nodes = [];
        this.edges = [];
        this.init();
    }

    init() {
        // Router pozisyonlarını tanımlayalım (Graf yapısı)
        const layout = [
            { id: 'R1', x: 150, y: 300, name: 'Giriş' },
            { id: 'A', x: 400, y: 150, name: 'Router A' },
            { id: 'B', x: 400, y: 450, name: 'Router B' },
            { id: 'C', x: 650, y: 150, name: 'Router C' },
            { id: 'D', x: 650, y: 450, name: 'Router D' },
            { id: 'R2', x: 900, y: 300, name: 'Çıkış' }
        ];

        this.nodes = layout;

        // Bağlantıları oluştur (Linkler)
        this.addEdge('R1', 'A', 100);
        this.addEdge('R1', 'B', 100);
        this.addEdge('A', 'C', 100);
        this.addEdge('A', 'B', 50);
        this.addEdge('B', 'D', 100);
        this.addEdge('C', 'R2', 100);
        this.addEdge('D', 'R2', 100);
        this.addEdge('C', 'D', 50);
    }

    addEdge(u, v, capacity) {
        this.edges.push({
            from: u,
            to: v,
            capacity: capacity,
            congestion: Math.random() * 0.3, // Başlangıç yoğunluğu
            lastPacketTime: 0
        });
    }

    updateCongestion() {
        // Dinamik trafik simülasyonu
        this.edges.forEach(edge => {
            // Rastgele trafik dalgalanması
            edge.congestion += (Math.random() - 0.5) * 0.1;
            edge.congestion = Math.max(0.1, Math.min(0.9, edge.congestion));
        });
    }

    getNeighbors(nodeId) {
        return this.edges
            .filter(e => e.from === nodeId)
            .map(e => ({ id: e.to, edge: e }));
    }

    getEdge(u, v) {
        return this.edges.find(e => e.from === u && e.to === v);
    }

    // State tanımı: [Mevcut Düğüm, Komşu Yoğunluğu Kategorisi]
    // Basitleştirmek için yoğunluğu 3 seviyeye ayıralım: 0 (Düşük), 1 (Orta), 2 (Yüksek)
    getCongestionLevel(val) {
        if (val < 0.3) return 0;
        if (val < 0.7) return 1;
        return 2;
    }
}
