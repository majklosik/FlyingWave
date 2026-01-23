class EndWall {
    constructor(x) {
        this.x = x;
        this.width = 30;
    }

    update() {
        this.x -= levelSettings.speed;
    }

    draw() {
        ctx.fillStyle = "lime";
        ctx.fillRect(this.x, 0, this.width, canvas.height);
    }

    check(player) {
        if (player.x + player.size > this.x) win();
    }

}

