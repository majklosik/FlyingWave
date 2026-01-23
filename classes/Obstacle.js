class Obstacle {
    constructor(x, gapY, gapSize) {
        this.x = x;
        this.width = 100;
        this.gapY = gapY;
        this.gapSize = gapSize;
    }

    update() {
        this.x -= levelSettings.speed;
    }

    draw() {
        ctx.fillStyle = "red";
        ctx.fillRect(this.x, 0, this.width, this.gapY);
        ctx.fillRect(this.x, this.gapY + this.gapSize, this.width, canvas.height);
    }

    collision(player) {
        return (
            player.x + player.size > this.x &&
            player.x < this.x + this.width &&
            (
                player.y - player.size < this.gapY ||
                player.y + player.size > this.gapY + this.gapSize
            )
        );
    }

}


