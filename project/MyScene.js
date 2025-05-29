import { CGFscene, CGFcamera, CGFaxis , CGFappearance, CGFtexture, CGFshader} from "../lib/CGF.js";
import { MyPlane } from "./figures/MyPlane.js";
import { MyPanoram } from "./objects/MyPanoram.js";
import { MyBuilding } from "./objects/MyBuilding.js";
import { MyForest } from "./objects/MyForest.js";
import { MyTerrain } from "./objects/MyTerrain.js";
import { MyHeli } from "./objects/MyHeli.js";

/**
 * MyScene
 * @constructor
 */
export class MyScene extends CGFscene {
  constructor() {
    super();
  }
  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();
    this.lastTime = 0;

    this.appearance = new CGFappearance(this);
    this.texture = new CGFtexture(this, "textures/earth.jpg");
		this.appearance.setTexture(this.texture);
		this.appearance.setTextureWrap('REPEAT', 'REPEAT');

    
    this.appearance2 = new CGFappearance(this);
		

    /*

    this.texture2 = new CGFtexture(this, "textures/gra.jpg");
		this.appearance2.setTexture(this.texture2);
		this.appearance2.setTextureWrap('REPEAT', 'REPEAT'); */

8
    this.panoramaTexture = new CGFtexture(this, "images/panoramic1.jpg");
    this.panoram = new MyPanoram(this, this.panoramaTexture);

    this.waveStrength = 0.02;
    this.waveSpeed = 1.0;
    this.waterScale = 8.0;
    this.normalStrength = 0.5;
    this.terrain = new MyTerrain(this);


    // Fire Station

    this.windowTexture = new CGFtexture(this, "images/window.png");
    this.doorTexture = new CGFtexture(this, "images/door.png");
    this.signTexture = new CGFtexture(this, "images/sign.png");
    this.heliportTexture = new CGFtexture(this, "images/heliportH.png");
    this.heliportUPTexture = new CGFtexture(this, "images/heliportUP.png");
    this.heliportDownTexture = new CGFtexture(this, "images/heliportDown.png");

    this.buildingStyle = 'Copper'; 
    this.buildingColors = {
      'Copper': [0.72, 0.55, 0.30],
      'Salmon Pink': [0.93, 0.24, 0.24]  
    };
    this.buildingTexture = new CGFtexture(this, "images/bricks.jpg"); 

    this.fireStationTexture = new CGFappearance(this, "images/door.jpg");
    this.numFloors = 10;
    this.windowsPerFloor = 2;
    this.fireStation = new MyBuilding(
        this,
        12, 
        this.numFloors ,  // number of floors
        this.windowsPerFloor,  // windows per floor
        this.windowTexture,
        this.buildingColors['Copper'], 
        this.signTexture,
        this.doorTexture,
        this.heliportTexture,
        this.heliportUPTexture,
        this.heliportDownTexture,
        null 
    );
    
    // Forest
    this.forest = new MyForest(
      this,
      5,    // num of lines
      4,    // num of columns
      0.2, 
   );
    
    this.showForest = true;


    //Background color
    this.showGrass = true;
    this.showAxis = false;
    this.showFireStation = true;
    this.gl.clearColor(0, 0, 0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    this.enableTextures(true);

    this.setUpdatePeriod(50);

    //Initialize scene objects
    this.axis = new CGFaxis(this, 20, 1);
    this.plane = new MyPlane(this, 64);

    this.heliPortPosition = {x: 10, y: 2 * (1.7 +this.numFloors - 1) + 3.8, z: -20};
    this.lakePosition = { x: 0, y: 0.1, z: 0 };  
    this.lakeRadius = 20;    
    this.heli = new MyHeli(this, this.heliPortPosition.x, this.heliPortPosition.y, this.heliPortPosition.z, 0, 0, 0, 1, 1, 1);
    this.speedFactor = 1.0;

    this.showHeli = true;
    this.maxBucketHeight = 5;
  }
  initLights() {
    this.lights[0].setPosition(200, 200, 200, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      1.3, //FOV
      0.1,
      1000,
      vec3.fromValues(10, 10, 10),
      vec3.fromValues(0, 0, 0)
    );
  }

  checkKeys() {
    if (this.gui.isKeyPressed("KeyW")) {
      this.heli.accelerate(0.01 * this.speedFactor);
    }
    if (this.gui.isKeyPressed("KeyS")) {
        this.heli.accelerate(-0.002 * this.speedFactor);
    }
    if (this.gui.isKeyPressed("KeyA")) {
        this.heli.turn(1 * this.speedFactor);
    }
    if (this.gui.isKeyPressed("KeyD")) {
        this.heli.turn(-1 * this.speedFactor);
    }
    if (this.gui.isKeyPressed("KeyR")) {
        this.heli.reset();
    }
    if (this.gui.isKeyPressed("KeyP")) {
        this.heli.takeOff();
    }
    if (this.gui.isKeyPressed("KeyL")) {
        this.heli.land();
    }
    if (this.gui.isKeyPressed("KeyO") && this.forest.isHeliInForest(this.heli.position.x, this.heli.position.z)) {
        this.heli.throwWater();
        setInterval(() => {
            this.forest.fireOn = false;
        }, 3000); 
    }
  }


  update(t) {
    if (this.lastTime !== 0){
      const delta = t - this.lastTime;
      const fps = 1000 / delta;
      //console.log("FPS: " + fps);
    } 

    this.checkKeys();
    this.terrain.update(t- this.lastTime);
    this.forest.update(t - this.lastTime);
    this.heli.update(t - this.lastTime, this.maxBucketHeight);
    this.lastTime = t;

    this.constrainCamera();

    if (this.updateHeliStatus) {
      this.updateHeliStatus();
    }
  }

  


  updateBuildingStyle() {
    if (this.buildingStyle === 'Bricks') {
        // Just update the texture and color
        this.fireStation.buildingTexture = this.buildingTexture;
        this.fireStation.buildingAppearance.setDiffuse(1, 1, 1, 1);
        this.fireStation.buildingAppearance.setTexture(this.buildingTexture);
    } else {
        // Set color and remove texture
        this.fireStation.buildingTexture = null;
        this.fireStation.buildingAppearance.setDiffuse(
            ...this.buildingColors[this.buildingStyle], 
            1
        );
        this.fireStation.buildingAppearance.setTexture(null);
    }
}

  updateBuildingFloors(floors) {
    // Update GUI parameter and rebuild the building
    if (this.gui && this.gui.buildingParams) {
        this.gui.buildingParams.floors = floors;
        this.gui.updateBuildingDimensions();
    }
}

  setDefaultAppearance() {
    this.setAmbient(0.5, 0.5, 0.5, 1.0);
    this.setDiffuse(0.5, 0.5, 0.5, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
  }
  display() {
    // ---- BEGIN Background, camera and axis setup
    // Clear image and depth buffer everytime we update the scene
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    // Initialize Model-View matrix as identity (no transformation
    this.updateProjectionMatrix();
    this.loadIdentity();
    // Apply transformations corresponding to the camera position relative to the origin
    this.applyViewMatrix();
    
    // Draw axis
    if (this.showAxis) {
      this.axis.display();
    }

    this.appearance.apply();
    this.panoram.display(this);

    this.pushMatrix();
    this.translate(-10, 0, 5);  
    this.terrain.display();
    this.popMatrix();

    
    // Draw the fire station

    if (this.showFireStation) {
        this.pushMatrix();
        this.translate(10, 0, -20);
        
        var activeLights = (this.heli.currentState === 'landing' || this.heli.currentState === 'taking_off') 
        && this.heli.velocity.x == 0 && this.heli.velocity.z == 0

        this.fireStation.display(this.lastTime, activeLights, this.heli.currentState);
        this.popMatrix();
    }
    
    // Forest
    if (this.showForest) {
        this.pushMatrix();
        this.scale(2, 2, 2);
        this.translate(20, -0.5, -5); 
        this.forest.display();
        this.forest.display();
        this.popMatrix();
    }

    if (this.showHeli){
      this.pushMatrix();
      this.heli.display(this.lastTime);
      this.popMatrix();  
    }
    
   
  }

  constrainCamera() {
    const MAX_DISTANCE = 150; // Horizontal limit
    const MIN_HEIGHT = 5;     // Minimum height
    const MAX_HEIGHT = 100;   // Maximum height
    
    const pos = this.camera.position;
    
    // Check maximum height
    if (this.camera.position[1] > MAX_HEIGHT) {
      this.camera.position[1] = MAX_HEIGHT;
      
      if (this.camera.target[1] > MIN_HEIGHT) {
        const dirX = this.camera.target[0] - this.camera.position[0];
        const dirZ = this.camera.target[2] - this.camera.position[2];
        
        this.camera.target[0] = this.camera.position[0] + dirX;
        this.camera.target[1] = 0; // Look at ground
        this.camera.target[2] = this.camera.position[2] + dirZ;
      }
    }
    
    // Check max horizontal distance
    const horizontalDistance = Math.sqrt(pos[0] * pos[0] + pos[2] * pos[2]);
    
    if (horizontalDistance > MAX_DISTANCE) {
      const scale = MAX_DISTANCE / horizontalDistance;
      
      this.camera.position[0] *= scale;
      this.camera.position[2] *= scale;
      
      const dirX = this.camera.target[0] - this.camera.position[0];
      const dirY = this.camera.target[1] - this.camera.position[1];
      const dirZ = this.camera.target[2] - this.camera.position[2];
      
      this.camera.target[0] = this.camera.position[0] + dirX;
      this.camera.target[1] = this.camera.position[1] + dirY;
      this.camera.target[2] = this.camera.position[2] + dirZ;
    }
    
    // Check minimum height
    if (this.camera.position[1] < MIN_HEIGHT) {
      this.camera.position[1] = MIN_HEIGHT;
      
      if (this.camera.target[1] < MIN_HEIGHT) {
        this.camera.target[1] = MIN_HEIGHT;
      }
    }
    
    // Prevent camera from looking straight down at high altitudes
    if (this.camera.position[1] > 100) {
      const dirX = this.camera.target[0] - this.camera.position[0];
      const dirY = this.camera.target[1] - this.camera.position[1];
      const dirZ = this.camera.target[2] - this.camera.position[2];
      
      const horizLength = Math.sqrt(dirX * dirX + dirZ * dirZ);
      const angle = Math.atan2(Math.abs(dirY), horizLength);
      
      // If angle > 70 degrees, adjust view
      if (angle > 1.22) {
        this.camera.far = 2000 + this.camera.position[1] * 5;
        
        const maxAngle = 1.22; 
        const newHorizDistance = Math.abs(dirY) / Math.tan(maxAngle);
        
        const horizNormX = dirX / horizLength;
        const horizNormZ = dirZ / horizLength;
        
        this.camera.target[0] = this.camera.position[0] + horizNormX * newHorizDistance;
        this.camera.target[2] = this.camera.position[2] + horizNormZ * newHorizDistance;
      }
    }
  }
}