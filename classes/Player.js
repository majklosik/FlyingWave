class Player {
    constructor() {
        this.x = 150;
        this.y = canvas.height / 2;
        this.size = 10;

        this.speedY = 4;
        this.dirY = 1;

        this.trail = [];
    }

    update() {
        this.y += this.speedY * this.dirY;

        if (this.y < 0 || this.y > canvas.height) {
            return true;
        }
        this.trail.push({ x: this.x, y: this.y });
        this.trail.forEach(p => p.x -= levelSettings.speed);
        this.trail = this.trail.filter(p => p.x > 0);
        return false;
    }

    draw() {
        ctx.strokeStyle = waveColor;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 2;
        ctx.beginPath();
        this.trail.forEach((p, i) => {
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.fillStyle = waveColor;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.size, this.y - this.size * this.dirY);
        ctx.lineTo(this.x - this.size, this.y + this.size * this.dirY);
        ctx.closePath();
        ctx.fill();
    }
}