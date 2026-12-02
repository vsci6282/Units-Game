// module aliases
console.log("pea");
Matter.use('matter-collision-events');
let keyState = {w:false, a:false, s:false, d:false, leftClick:false}
let ScreenCords = {
    'height':600,
    'width':1500
}
let cameraPos = {
    x:800,
    y:300
}
let Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    Composite = Matter.Composite,
    Vector = Matter.Vector;
// create an engine
let engine = Engine.create();

// create a renderer
let render = Render.create({
    element: document.body,
    engine: engine,
    options: {
        width: ScreenCords['width'],  // Set your width in pixels
        height: ScreenCords['height'],
        wireframes: false // Set your height in pixels
    }
});
engine.gravity.y = 0.0;
const mouse = Matter.Mouse.create(render.canvas);
render.mouse = mouse;

let frame = 0;

class unit {

    speed = 40;
    fireRate = 10000;
    constructor(team) {
        this.body = Bodies.circle(400, 200, 30, {
        restitution: 0,
        frictionAir: 0.05,
        density: 0.01,
        render: {
            fillStyle: '#212121',      // Fill color (hex, name, or rgb)
            strokeStyle: '#616161',    // Border/outline color
            lineWidth: 3               // Border thickness in pixels
        },
        collisionFilter: {
            group: -team
        }});
        this.body.frictionAir = 0.05;
        Composite.add(engine.world, [this.body]);
        this.team = team;
    }

    move() {
        
    }

    fire() {
        if (frame % Math.ceil(120/this.fireRate) == 0) {
            let b = new bullet(this.body.position, Vector.mult(Vector.normalise({x:(mouse.position.x-this.body.position.x), y:(mouse.position.y-this.body.position.y)}), 20), this.team);
        }
    }
}

class bullet {
    lifetime = 10;
    constructor(position, velocity, team) {
        this.body = Bodies.circle(400, 200, 5, {
        restitution: 0,
        frictionAir: 0.05,
        density: 0.01,
        collisionFilter: {
            group: -team
        },
        render: {
            fillStyle: '#ffde83',      // Fill color (hex, name, or rgb)
            strokeStyle: '#616161',    // Border/outline color
            lineWidth: 0             // Border thickness in pixels
        },
        isSensor: true});
        this.body.label = "bullet";
        this.body.frictionAir = 0;
        Matter.Body.setPosition(this.body, position)
        Composite.add(engine.world, [this.body]);
        Matter.Body.setVelocity(this.body, velocity);
        setTimeout(() => this.deleteBullet(), this.lifetime*1000);
    }

    deleteBullet() {
        Composite.remove(engine.world, this.body);
    }
}

function playerMovement() {
    if (keyState.w == true) {
        Matter.Body.applyForce(player.body, player.body.position, {x:0, y:-this.speed*0.001})
    }
    if (keyState.s == true) {
        Matter.Body.applyForce(player.body, player.body.position, {x:0, y:this.speed*0.001})
    }
    if (keyState.a == true) {
        Matter.Body.applyForce(player.body, player.body.position, {y:0, x:-this.speed*0.001})
    }
    if (keyState.d == true) {
        Matter.Body.applyForce(player.body, player.body.position, {y:0, x:this.speed*0.001})
    }
    UpdateCameraPos();
}

// create two boxes and a ground
console.log("pea");
const player = new unit(1);
player.move = playerMovement;

const enemy = new unit(2);

let ground = Bodies.rectangle(400, 610, 810, 60, { isStatic: true });
let box = Bodies.rectangle(400, 300, 60, 60, { isStatic: false,
 });
console.log("pea");

// add all of the bodies to the world
Composite.add(engine.world, [ground,box]);

// run the renderer
Render.run(render);

function UpdateCameraPos()
{
    Matter.Render.lookAt(render, {
        min: { x: cameraPos.x-(ScreenCords['width']/2), y: cameraPos.y-(ScreenCords['height']/2)},
        max: { x: cameraPos.x+(ScreenCords['width']/2), y: cameraPos.y+(ScreenCords['height']/2) }
    });
}

// create runner
let runner = Runner.create({
    delta: 1000 / 120, // Target 120 updates per second
});

// run the engine
Runner.run(runner, engine);

Matter.Events.on(engine, 'beforeUpdate', () => {
    player.move()
    if (keyState.leftClick == true) {
        player.fire();
    }

    cameraPos.x = (cameraPos.x+player.body.position.x)/2
    cameraPos.y = (cameraPos.y+player.body.position.y)/2
    UpdateCameraPos();

    frame += 1;
});

Matter.Events.on(engine, 'collisionStart', function (event) {
  var pairs = event.pairs;

  for (var i = 0; i < pairs.length; i++) {
    var pair = pairs[i];
    var bodyA = pair.bodyA;
    var bodyB = pair.bodyB;

    // Check custom labels to identify objects
    if (bodyA.label === 'bullet') {
      Composite.remove(engine.world, bodyA);
    } else if (bodyB.label === 'bullet') {
      Composite.remove(engine.world, bodyB);
    }
  }
});

Matter.Events.on(render, 'afterRender', function() {
    var context = render.context;
    
    // Your native HTML5 Canvas drawing commands go here
    context.beginPath();
    context.Circle(WorldToScreenCoords(player.body.position).x, WorldToScreenCoords(player.body.position).y, 150, 100);
    context.fillStyle = "rgba(255, 0, 0, 0.5)";
    context.fill();
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'w') {
        keyState.w = true;
    }
    if (event.key === 'a') {
        keyState.a = true;
    }
    if (event.key === 's') {
        keyState.s = true;
    }
    if (event.key === 'd') {
        keyState.d = true;
    }
});

document.addEventListener('keyup', (event) => {
    if (event.key === 'w') {
        keyState.w = false;
    }
    if (event.key === 's') {
        keyState.s = false;
    }
    if (event.key === 'a') {
        keyState.a = false;
    }
    if (event.key === 'd') {
        keyState.d = false;
    }
});

window.addEventListener('mousedown', (event) => {
  if (event.button === 0) { // 0 specifies the main/left button
    keyState.leftClick = true;
  }
});

window.addEventListener('mouseup', (event) => {
  if (event.button === 0) { // 0 specifies the main/left button
    keyState.leftClick = false;
  }
});

function WorldToScreenCoords(WorldCoords) {
    return {x: WorldCoords.x - cameraPos.x + (ScreenCords.width/2), y: WorldCoords.y - cameraPos.y + (ScreenCords.height/2)}
}

