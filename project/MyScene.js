import { CGFscene, CGFcamera, CGFaxis , CGFappearance, CGFtexture, CGFshader} from "../lib/CGF.js";
import { MyPlane } from "./figures/MyPlane.js";
import { MyPanoram } from "./objects/MyPanoram.js";
import { MyBuilding } from "./objects/MyBuilding.js";
import { MyForest } from "./objects/MyForest.js";
import { MyHeli } from "./objects/MyHeli.js";
import { MyLake } from "./objects/MyLake.js";
import { MyTerrain } from "./objects/MyTerrain.js";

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
    this.appearance2.setAmbient(0.2, 0.2, 0.2, 1);
    this.appearance2.setDiffuse(0.4, 0.4, 0.4, 1);
    this.appearance2.setSpecular(0.0, 0.0, 0.0, 1);
    this.appearance2.setShininess(10);

    this.texture2 = new CGFtexture(this, "textures/gra.jpg");
		this.appearance2.setTexture(this.texture2);
		this.appearance2.setTextureWrap('REPEAT', 'REPEAT');

    this.terrain = new MyTerrain(
        this,                        
        400,                         
        'textures/gra.jpg',        
        'textures/water.jpg',   
        'images/waterMask.png'       
    );


    this.panoramaTexture = new CGFtexture(this, "images/panoramic1.jpg");
    this.panoram = new MyPanoram(this, this.panoramaTexture);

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

    this.fireStation = new MyBuilding(
        this,
        12, 
        3,  // number of floors
        2,  // windows per floor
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
    /*this.forest = new MyForest(
      this,
      5,    // num of lines
      4,    // num of columns
<<<<<<< HEAD
      0.5   
    );

    
=======
      0 
   );*/
>>>>>>> 86dd8a273f38d8dc7034c7d4f288415ee4960a80
    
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

    this.heliPortPosition = {x: 33, y: 38.2, z: -66};
    this.lakePosition = { x: 0, y: 0.1, z: 0 };  
    this.lakeRadius = 20;    
    this.heli = new MyHeli(this, this.heliPortPosition.x, this.heliPortPosition.y, this.heliPortPosition.z, 0, 0, 0, 1, 1, 1);
    this.speedFactor = 1.0;

    this.lake = new MyLake(this, 400, "images/waterMask.png", "textures/water.jpg");

    this.showLake = true;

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
    if (this.gui.isKeyPressed("KeyO")) {
        this.heli.throwWater();
    }
  }


  update(t) {
    this.checkKeys();
<<<<<<< HEAD
    this.heli.update(t - this.lastTime);
    this.forest.update(t - this.lastTime);
    this.lake.update(t - this.lastTime);
=======
    //this.forest.update(t - this.lastTime);
    this.heli.update(t - this.lastTime, this.maxBucketHeight);
>>>>>>> 86dd8a273f38d8dc7034c7d4f288415ee4960a80
    this.lastTime = t;
  }

  updateBuildingStyle() {
      if (this.buildingStyle === 'Bricks') {
          this.fireStation = new MyBuilding(
              this,
              12, 
              3,
              2,
              this.windowTexture,
              [1, 1, 1], 
              this.signTexture,
              this.doorTexture,
              this.heliportTexture,
              this.buildingTexture
          );
      } else {
          this.fireStation = new MyBuilding(
              this,
              12, 
              3,
              2,
              this.windowTexture,
              this.buildingColors[this.buildingStyle], 
              this.signTexture,
              this.doorTexture,
              this.heliportTexture,
              null 
          );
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

    this.terrain.display();

    // Draw grass

    /*

    this.pushMatrix();
    this.translate(0, 0, 0);
    this.scale(400, 400, 400);
    this.rotate(-Math.PI / 2, 1, 0, 0);

    this.appearance2.apply();

    this.plane.display();
    this.popMatrix();

    */
    
    // Draw the fire station

    if (this.showFireStation) {
        this.pushMatrix();
        this.translate(10, 0, -20);
        
        this.fireStation.display(this.lastTime, this.heli.currentState);
        this.popMatrix();
    }
    
    // Forest
    if (this.showForest) {
        this.pushMatrix();
        this.scale(2, 2, 2);
        this.translate(20, -0.5, -5); 
        //this.forest.display();
        this.popMatrix();
    }

<<<<<<< HEAD
    /*
=======
>>>>>>> 86dd8a273f38d8dc7034c7d4f288415ee4960a80
    if (this.showLake) {
        this.lake.display();
    }
    */

    // Draw the helicopter

    if (this.showHeli){
      this.pushMatrix();
      this.scale(0.3,0.3,0.3);
      //this.translate(-30, -30, 70);
      this.heli.display(this.lastTime);
      this.popMatrix();  
    }
    
   
  }
}