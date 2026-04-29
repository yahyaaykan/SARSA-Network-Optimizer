const canvas = document.getElementById('networkCanvas');
const ctx = canvas.getContext('2d');
const qTableBody = document.getElementById('q-table-body');
const qTableHeader = document.getElementById('q-table-header');

// Initialize objects
const net = new Network();
const agent = new SARSAAgent();

let packets = [];
let isDynamicTraffic = true;
let frameCount = 0;

// UI Elements
const alphaInput = document.getElementById('alpha');
const gammaInput = document.getElementById('gamma');
const epsilonInput = document.getElementById('epsilon');

// Resize canvas
function resize() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resize);
resize();

class Packet {
    constructor(sourceId, targetId) {
        this.currentId = sourceId;
        this.destinationId = targetId;
        this.progress = 0;
        this.speed = 0.02;
        this.path = [sourceId];
        this.isFinished = false;
        
        // SARSA state tracking
        this.s = null;
        this.a = null;
        this.prepareNextStep();
    }

    prepareNextStep() {
        const currentNode = net.nodes.find(n => n.id === this.currentId);
        const neighbors = net.getNeighbors(this.currentId);
        
        if (this.currentId === this.destinationId || neighbors.length === 0) {
            this.isFinished = true;
            return;
        }

        const avgCongestion = neighbors.reduce((acc, n) => acc + n.edge.congestion, 0) / neighbors.length;
        const stateKey = agent.getStateKey(this.currentId, net.getCongestionLevel(avgCongestion));
        
        const possibleActions = neighbors.map(n => n.id);
        const action = agent.chooseAction(stateKey, possibleActions);

        this.s = stateKey;
        this.a = action;
        this.nextId = action;
    }

    move() {
        if (this.isFinished) return;

        this.progress += this.speed;

        if (this.progress >= 1) {
            // Arrived at next node
            const edge = net.getEdge(this.currentId, this.nextId);
            const reward = agent.calculateReward(edge);
            
            const prevS = this.s;
            const prevA = this.a;

            this.currentId = this.nextId;
            this.path.push(this.currentId);
            this.progress = 0;

            if (this.currentId === this.destinationId) {
                // Final destination reached
                // Update SARSA one last time with dummy s_prime, a_prime
                agent.update(prevS, prevA, reward + 20, "DONE", "NONE"); // Bonus for reaching destination
                this.isFinished = true;
                agent.packetCount++;
                updateStats();
                updateQTableUI();
            } else {
                // Prepare next step and update SARSA
                this.prepareNextStep();
                agent.update(prevS, prevA, reward, this.s, this.a);
            }
        }
    }
}

// Drawing Functions
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Edges (Links)
    net.edges.forEach(edge => {
        const from = net.nodes.find(n => n.id === edge.from);
        const to = net.nodes.find(n => n.id === edge.to);

        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        
        // Renk yoğunluğa göre değişsin
        const hue = 120 - (edge.congestion * 120); // 120 (Yeşil) -> 0 (Kırmızı)
        ctx.strokeStyle = `hsla(${hue}, 100%, 50%, 0.3)`;
        ctx.lineWidth = 2 + (edge.congestion * 5);
        ctx.stroke();

        // Label congestion
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.font = '10px JetBrains Mono';
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;
        ctx.fillText(`${(edge.congestion * 100).toFixed(0)}%`, midX, midY - 5);
    });

    // Draw Nodes (Routers)
    net.nodes.forEach(node => {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#1a1c25';
        ctx.fill();
        ctx.strokeStyle = varColor('--accent-primary');
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = 'white';
        ctx.font = '12px Outfit';
        ctx.textAlign = 'center';
        ctx.fillText(node.id, node.x, node.y + 5);
        ctx.fillText(node.name, node.x, node.y + 35);
    });

    // Draw Packets
    packets.forEach(p => {
        if (p.isFinished) return;
        const from = net.nodes.find(n => n.id === p.currentId);
        const to = net.nodes.find(n => n.id === p.nextId);
        
        const x = from.x + (to.x - from.x) * p.progress;
        const y = from.y + (to.y - from.y) * p.progress;

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, Math.PI * 2);
        ctx.fillStyle = varColor('--neon-green');
        ctx.shadowBlur = 10;
        ctx.shadowColor = varColor('--neon-green');
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}

function varColor(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function updateStats() {
    document.getElementById('total-packets').innerText = agent.packetCount;
    document.getElementById('avg-reward').innerText = (agent.totalReward / (agent.packetCount || 1)).toFixed(2);
}

function updateQTableUI() {
    // Collect all possible actions (nodes)
    const allActions = Array.from(new Set(net.edges.map(e => e.to)));
    
    // Header
    qTableHeader.innerHTML = '<th>Durum (Router_Trafik)</th>' + 
        allActions.map(a => `<th>${a}</th>`).join('');

    // Body
    qTableBody.innerHTML = '';
    Object.keys(agent.qTable).sort().forEach(state => {
        const row = document.createElement('tr');
        row.innerHTML = `<td>${state}</td>` + 
            allActions.map(action => {
                const val = agent.qTable[state][action];
                const displayVal = val !== undefined ? val.toFixed(2) : '-';
                return `<td class="q-value">${displayVal}</td>`;
            }).join('');
        qTableBody.appendChild(row);
    });
}

// Animation Loop
function loop() {
    frameCount++;
    if (isDynamicTraffic && frameCount % 60 === 0) {
        net.updateCongestion();
    }

    packets.forEach(p => p.move());
    packets = packets.filter(p => !p.isFinished);

    // Auto-send packets if few exist
    if (packets.length < 5) {
        packets.push(new Packet('R1', 'R2'));
    }

    draw();
    requestAnimationFrame(loop);
}

// UI Listeners
alphaInput.oninput = () => { agent.alpha = parseFloat(alphaInput.value); document.getElementById('alpha-val').innerText = alphaInput.value; };
gammaInput.oninput = () => { agent.gamma = parseFloat(gammaInput.value); document.getElementById('gamma-val').innerText = gammaInput.value; };
epsilonInput.oninput = () => { agent.epsilon = parseFloat(epsilonInput.value); document.getElementById('epsilon-val').innerText = epsilonInput.value; };

document.getElementById('add-packet').onclick = () => packets.push(new Packet('R1', 'R2'));
document.getElementById('reset-q').onclick = () => { agent.qTable = {}; updateQTableUI(); };
document.getElementById('toggle-traffic').onclick = () => {
    isDynamicTraffic = !isDynamicTraffic;
    document.getElementById('traffic-status').innerText = isDynamicTraffic ? 'AÇIK' : 'KAPALI';
};

// Start
loop();
updateQTableUI();
