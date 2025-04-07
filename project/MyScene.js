import { CGFscene, CGFcamera, CGFaxis , CGFappearance, CGFtexture, CGFshader} from "../lib/CGF.js";
import { MyPlane } from "./MyPlane.js";
import { MySphere } from "./MySphere.js";
import { MyPanoram } from "./MyPanoram.js";
import { MyBuilding } from "./MyBuilding.js";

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

    this.appearance = new CGFappearance(this);
		this.appearance.setAmbient(0.3, 0.3, 0.3, 1);
		this.appearance.setDiffuse(0.7, 0.7, 0.7, 1);
		this.appearance.setSpecular(0.0, 0.0, 0.0, 1);
		this.appearance.setShininess(120);

    this.texture = new CGFtexture(this, "textures/earth.jpg");
		this.appearance.setTexture(this.texture);
		this.appearance.setTextureWrap('REPEAT', 'REPEAT');

    // Panoram
    this.panoramaTexture = new CGFtexture(this, "images/panoramic.jpg");
    this.panoram = new MyPanoram(this, this.panoramaTexture);

    // Fire Station

    this.windowTexture = new CGFtexture(this, "images/window.png");
    this.doorTexture = new CGFtexture(this, "images/door.png");
    this.signTexture = new CGFtexture(this, "images/sign.png");
    this.heliportTexture = new CGFtexture(this, "images/heliport.png");

    this.fireStationTexture = new CGFappearance(this, "images/door.jpg");

    this.fireStation = new MyBuilding(
      this,
      12, 
      3,  // number of floors
      2,  // windows per floor
      this.windowTexture,
      [0.72, 0.55, 0.30],
      this.signTexture,
      this.doorTexture,
      this.heliportTexture
    );

    this.selectedTexture = -1;        
    this.wrapS = 0;
    this.wrapT = 0;

    this.textures = [ this.fireStationTexture, this.windowTexture];
    this.texCoords = [0.0, 1.0, 1.0, 1.0, 0.0, 0.0, 1.0, 0.0];
    this.wrappingMethods = ['REPEAT', 'CLAMP_TO_EDGE', 'MIRRORED_REPEAT'];
    this.wrapS = 0;
    this.wrapT = 0;
    this.selectedTexture = -1;
    
    this.textureIds = { 'Default': 0, 'Brick': 1 };
    this.wrappingS = { 'Repeat': 0, 'Clamp to edge': 1, 'Mirrored repeat': 2 };
    this.wrappingT = { 'Repeat': 0, 'Clamp to edge': 1, 'Mirrored repeat': 2 };

    //Background color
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
  }
  initLights() {
    this.lights[0].setPosition(200, 200, 200, 1);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }
  initCameras() {
    this.camera = new CGFcamera(
      1, //FOV
      0.1,
      1000,
      vec3.fromValues(200, 200, 200),
      vec3.fromValues(0, 0, 0)
    );
  }
  checkKeys() {
    var text = "Keys pressed: ";
    var keysPressed = false;

    // Check for key codes e.g. in https://keycode.info/
    if (this.gui.isKeyPressed("KeyW")) {
      text += " W ";
      keysPressed = true;
    }

    if (this.gui.isKeyPressed("KeyS")) {
      text += " S ";
      keysPressed = true;
    }
    if (keysPressed)
      console.log(text);
  }

  updateAppliedTexture() {
    this.fireStationTexture.setTexture(this.textures[this.selectedTexture]);
}

  updateTextureWrapping() {
      this.fireStationTexture.setTextureWrap(this.wrappingMethods[this.wrapS], this.wrappingMethods[this.wrapT]);
  }

  update(t) {
    this.checkKeys();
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
    this.axis.display();

    this.setDefaultAppearance();
    this.appearance.apply();

    //this.scale(400, 1, 400);
    //this.rotate(-Math.PI / 2, 1, 0, 0);
    
    //this.plane.display();
    //this.panoram.display(this);
    this.fireStation.display(this);
  }
}
