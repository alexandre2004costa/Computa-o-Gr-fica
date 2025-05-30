import { CGFscene, CGFcamera, CGFaxis, CGFappearance, CGFtexture, CGFshader } from "../lib/CGF.js";
import { MyPlane } from "./figures/MyPlane.js";
import { MyPanoram } from "./objects/MyPanoram.js";
import { MyBuilding } from "./objects/MyBuilding.js";
import { MyForest } from "./objects/MyForest.js";
import { MyTerrain } from "./objects/MyTerrain.js";
import { MyHeli } from "./objects/MyHeli.js";
import { CinematicController } from "./CinematicController.js";

/**
 * Main scene class for helicopter fire rescue simulation
 * Manages terrain, buildings, forest, helicopter, and user interactions
 */
export class MyScene extends CGFscene {
    constructor() {
      super();
    }
    init(application) {
        super.init(application);

        this.initCameras();
        this.initLights();
        this.initWebGLSettings();
        this.initTextures();
        this.initSceneObjects();
        this.initPositions();
        this.initControlVariables();
        
        this.lastTime = 0;
        this.setUpdatePeriod(50);
    }

    // === INITIALIZATION METHODS ===

    initCameras() {
        this.camera = new CGFcamera(
            1.3, // FOV
            0.1, // Near
            1000, // Far
            vec3.fromValues(0, 20, 10), // Position
            vec3.fromValues(0, 15, 0)     // Target
        );
    }

    initLights() {
        this.lights[0].setPosition(200, 200, 200, 1);
        this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
        this.lights[0].enable();
        this.lights[0].update();
    }

    initWebGLSettings() {
        this.gl.clearColor(0, 0, 0, 1.0);
        this.gl.clearDepth(100.0);
        this.gl.enable(this.gl.DEPTH_TEST);
        this.gl.enable(this.gl.CULL_FACE);
        this.gl.depthFunc(this.gl.LEQUAL);
        this.enableTextures(true);
    }

    initTextures() {
        // Basic appearances
        this.appearance = new CGFappearance(this);
        this.texture = new CGFtexture(this, "textures/earth.jpg");
        this.appearance.setTexture(this.texture);
        this.appearance.setTextureWrap('REPEAT', 'REPEAT');
        
        this.appearance2 = new CGFappearance(this);

        // Panorama
        this.panoramaTexture = new CGFtexture(this, "images/panoramic1.jpg");

        // Building textures
        this.windowTexture = new CGFtexture(this, "images/window.png");
        this.doorTexture = new CGFtexture(this, "images/door.png");
        this.signTexture = new CGFtexture(this, "images/sign.png");
        this.heliportTexture = new CGFtexture(this, "images/heliportH.png");
        this.heliportUPTexture = new CGFtexture(this, "images/heliportUP.png");
        this.heliportDownTexture = new CGFtexture(this, "images/heliportDown.png");
        this.buildingTexture = new CGFtexture(this, "images/bricks.jpg");
    }

    initSceneObjects() {
        this.axis = new CGFaxis(this, 20, 1);
        this.plane = new MyPlane(this, 64);
        
        // Panorama
        this.panoram = new MyPanoram(this, this.panoramaTexture);
        
        // Terrain with water effects
        this.waveStrength = 0.02;
        this.waveSpeed = 1.0;
        this.waterScale = 8.0;
        this.normalStrength = 0.5;
        this.terrain = new MyTerrain(this);
        
        // Fire station
        this.buildingStyle = 'Copper';
        this.buildingColors = {
            'Copper': [0.72, 0.55, 0.30],
            'Salmon Pink': [0.93, 0.24, 0.24]
        };
        this.numFloors = 4;
        this.windowsPerFloor = 2;
        
        this.fireStation = new MyBuilding(
            this,
            12, // width
            this.numFloors,
            this.windowsPerFloor,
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
            5,    // lines
            4,    // columns
            0.2   // fire
        );
        
        // Initialize cinematic controller
        this.cinematicController = new CinematicController(this);
    }

    initPositions() {
        this.forestPosition = { x: 30, y: -0.5, z: -5 };
        this.forestScale = 3;
        this.fireStationPosition = { x: -10, y: 0, z: -10 };
        this.heliPortPosition = {
            x: this.fireStationPosition.x,
            y: 2 * (1.7 + this.numFloors - 1) + 3.8,
            z: this.fireStationPosition.z
        };
        // helicopter
        this.heli = new MyHeli(this, this.heliPortPosition, 0, 0, 0, 1, 1, 1);
    }

    initControlVariables() {
        // Display toggles
        this.showForest = true;
        this.showGrass = true;
        this.showAxis = false;
        this.showFireStation = true;
        this.showHeli = true;
        
        // Heli parameters
        this.maxBucketHeight = 3;
        this.numBucketConnectors = 6;
        this.numHeliBlades = 5;
        this.heightAboveBuilding = 20;
        // Heli speed parameters
        this.speedFactor = 2.0;
        this.maxSpeed = 0.01;
        this.rotationSpeed = 0.001;
        this.descentSpeed = 0.003;
        this.turnSpeed = 0.05;
        
        // Cinematic mode
        this.cinematicMode = false;
        this.keypressC = false;
    }

    // === INPUT HANDLING ===

    /**
     * Handle keyboard input for helicopter control
     */
    checkKeys(t) {
        // Movement controls
        if (this.gui.isKeyPressed("KeyW")) {
            this.heli.accelerate(0.002 * this.speedFactor);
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
        
        // Special actions
        if (this.gui.isKeyPressed("KeyR")) {
            this.heli.reset();
        }
        if (this.gui.isKeyPressed("KeyP")) {
            this.heli.takeOff();
        }
        if (this.gui.isKeyPressed("KeyL")) {
            this.heli.land();
        }
        
        // Water dropping (only when over forest)
        if (this.gui.isKeyPressed("KeyO") && 
            this.forest.isHeliInForest(this.heli.position.x, this.heli.position.z, 
                                     this.forestPosition, this.forestScale)) {
            this.heli.throwWater();
            // Auto-extinguish fire after 3 seconds
            setTimeout(() => {
                this.forest.fireOn = false;
            }, 3000);
        }
        
        // Add cinematic control keys
        if (this.gui.isKeyPressed("KeyC") && !this.keypressC) {
            this.keypressC = true;
            if (this.cinematicController.isPlaying) {
                this.cinematicController.stop();
            } else {
                this.cinematicController.start();
            }
        }
        
        if (!this.gui.isKeyPressed("KeyC")) {
            this.keypressC = false;
        }
    }

    // === UPDATE LOOP ===

    update(t) {
        // Calculate delta time for frame-independent updates
        const deltaTime = this.lastTime !== 0 ? t - this.lastTime : 0;
        
        // Update cinematic controller if active
        if (this.cinematicController) {
            this.cinematicController.update(deltaTime);
        }
        
        // Only process keyboard if not in cinematic mode
        if (!this.cinematicController.isPlaying) {
            this.checkKeys(t);
        }
        
        this.updateSceneObjects(deltaTime);
        
        this.lastTime = t;
        
        this.heli.updateHeliStatus(
          this.maxBucketHeight,
          this.numBucketConnectors,
          this.numHeliBlades,
          this.heightAboveBuilding,
          this.maxSpeed,
          this.rotationSpeed,
          this.descentSpeed,
          this.turnSpeed
        );

        // Only constrain camera if not in cinematic mode
        if (!this.cinematicController.isPlaying) {
            this.constrainCamera();
        }
    }

    updateSceneObjects(deltaTime) {
        this.terrain.update(deltaTime);
        this.forest.update(deltaTime);
        this.heli.update(deltaTime, this.speedFactor);
    }

    // === BUILDING CUSTOMIZATION ===

    updateBuildingStyle() {
        if (this.buildingStyle === 'Bricks') {
            this.fireStation.buildingTexture = this.buildingTexture;
            this.fireStation.buildingAppearance.setDiffuse(1, 1, 1, 1);
            this.fireStation.buildingAppearance.setTexture(this.buildingTexture);
        } else {
            this.fireStation.buildingTexture = null;
            this.fireStation.buildingAppearance.setDiffuse(
                ...this.buildingColors[this.buildingStyle], 1
            );
            this.fireStation.buildingAppearance.setTexture(null);
        }
    }

    updateBuildingFloors(floors) {
        if (this.gui && this.gui.buildingParams) {
            this.gui.buildingParams.floors = floors;
            this.gui.updateBuildingDimensions();
        }
    }

    // === RENDERING ===

    setDefaultAppearance() {
        this.setAmbient(0.5, 0.5, 0.5, 1.0);
        this.setDiffuse(0.5, 0.5, 0.5, 1.0);
        this.setSpecular(0.5, 0.5, 0.5, 1.0);
        this.setShininess(10.0);
    }

    display() {
        this.setupFrame();
        this.renderBackground();
        this.renderTerrain();
        this.renderFireStation();
        this.renderForest();
        this.renderHelicopter();
    }

    setupFrame() {
        this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
        this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        this.updateProjectionMatrix();
        this.loadIdentity();
        this.applyViewMatrix();
    }

    renderBackground() {
        if (this.showAxis) {
            this.axis.display();
        }
        
        this.appearance.apply();
        this.panoram.display(this);
    }

    renderTerrain() {
        this.pushMatrix();
        this.translate(-10, 0, 5);
        this.terrain.display();
        this.popMatrix();
    }

    renderFireStation() {
        if (!this.showFireStation) return;
        
        this.pushMatrix();
        this.translate(this.fireStationPosition.x, this.fireStationPosition.y, this.fireStationPosition.z);
        
        // Check if heliport lights should be active
        const isHeliAtPort = (this.heli.currentState === 'landing' || this.heli.currentState === 'taking_off') &&
                           (this.heli.velocity.x == 0 && this.heli.velocity.z == 0) &&
                           (this.heli.position.x == this.heliPortPosition.x) && 
                           (this.heli.position.z == this.heliPortPosition.z);
        
        this.fireStation.display(this.lastTime, isHeliAtPort, this.heli.currentState);
        this.popMatrix();
    }

    renderForest() {
        if (!this.showForest) return;
        
        this.pushMatrix();
        this.translate(this.forestPosition.x, this.forestPosition.y, this.forestPosition.z);
        this.forest.display();
        this.popMatrix();
    }

    renderHelicopter() {
        if (!this.showHeli) return;
        
        this.pushMatrix();
        this.heli.display(this.lastTime);
        this.popMatrix();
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