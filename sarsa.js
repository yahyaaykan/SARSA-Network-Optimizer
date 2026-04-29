class SARSAAgent {
    constructor(alpha = 0.1, gamma = 0.9, epsilon = 0.2) {
        this.qTable = {}; // State-Action -> Value
        this.alpha = alpha;
        this.gamma = gamma;
        this.epsilon = epsilon;
        this.totalReward = 0;
        this.packetCount = 0;
    }

    // State oluşturucu: "RouterID_YoğunlukSeviyesi"
    getStateKey(nodeId, congestion) {
        return `${nodeId}_${congestion}`;
    }

    getQValue(state, action) {
        if (!this.qTable[state]) this.qTable[state] = {};
        if (this.qTable[state][action] === undefined) this.qTable[state][action] = 0;
        return this.qTable[state][action];
    }

    // Epsilon-Greedy Politikası
    chooseAction(state, possibleActions) {
        if (Math.random() < this.epsilon) {
            // Explore: Rastgele seçim
            return possibleActions[Math.floor(Math.random() * possibleActions.length)];
        } else {
            // Exploit: En yüksek Q değerine sahip aksiyonu seç
            let maxQ = -Infinity;
            let bestAction = possibleActions[0];

            possibleActions.forEach(action => {
                const q = this.getQValue(state, action);
                if (q > maxQ) {
                    maxQ = q;
                    bestAction = action;
                }
            });
            return bestAction;
        }
    }

    // SARSA Güncelleme Formülü
    update(s, a, r, s_prime, a_prime) {
        const q_sa = this.getQValue(s, a);
        const q_s_prime_a_prime = this.getQValue(s_prime, a_prime);

        // SARSA: Q(s,a) = Q(s,a) + alpha * [r + gamma * Q(s',a') - Q(s,a)]
        const newQ = q_sa + this.alpha * (r + this.gamma * q_s_prime_a_prime - q_sa);
        
        this.qTable[s][a] = newQ;
        this.totalReward += r;
        return newQ;
    }

    // Ödül Hesaplama (Senin istediğin kriterlere göre)
    calculateReward(edge) {
        const c = edge.congestion;
        if (c < 0.2) return 10;   // Hızlı iletim
        if (c < 0.5) return 0;    // Normal
        if (c < 0.8) return -5;   // Gecikme
        return -20;               // Paket Kaybı Riski / Yüksek Yoğunluk
    }
}
