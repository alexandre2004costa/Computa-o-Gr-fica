import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyQuad } from '../figures/MyQuad.js';
import { MyWindow } from './MyWindow.js';
import { MyCircle } from '../figures/MyCircle.js';
import { MySphere } from '../figures/MySphere.js';

/**
 * MyBuilding - Creates a customizable multi-story building with a helipad
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} totalWidth - Total width of the building
 * @param {Number} numFloors - Number of floors
 * @param {Number} windowsPerFloor - Number of windows on each floor
 * @param {CGFtexture} windowTexture - Texture for windows
 * @param {Array} color - Building color as RGB array
 * @param {CGFtexture} signTexture - Texture for building sign
 * @param {CGFtexture} doorTexture - Texture for door
 * @param {CGFtexture} heliportTexture - Normal heliport texture
 * @param {CGFtexture} heliportTextureUP - Heliport texture for take-off
 * @param {CGFtexture} heliportTextureDown - Heliport texture for landing
 * @param {CGFtexture} buildingTexture - Main building texture
 */
export class MyBuilding extends CGFobject {
    constructor(scene, totalWidth, numFloors, windowsPerFloor, windowTexture, color, signTexture, 
    doorTexture, heliportTexture, heliportTextureUP, heliportTextureDown, buildingTexture) {
        super(scene);

        // Store parameters
        this.scene = scene;
        this.totalWidth = totalWidth;
        this.numFloors = numFloors;
        this.windowsPerFloor = windowsPerFloor;
        this.signTexture = signTexture;
        this.doorTexture = doorTexture;
        this.heliportTexture = heliportTexture;
        this.heliportTextureUP = heliportTextureUP;
        this.heliportTextureDown = heliportTextureDown;
        this.buildingTexture = buildingTexture;

        // Initialize geometric objects
        this.heliportCircle = new MyCircle(scene, 40);
        this.window = new MyWindow(scene, windowTexture);
        this.quad = new MyQuad(scene);

        // Calculate building dimensions
        this.centralWidth = totalWidth / 3;
        this.sideWidth = this.centralWidth * 0.75;
        this.depth = this.centralWidth;
        this.sideDepth = this.depth * 0.8;
        this.floorHeight = 1;
        this.groundFloorHeight = 1.7;
        this.blinkInterval = 250; // Milliseconds between heliport light blinks

        // Create heliport lights
        this.heliportLights = new MySphere(scene, { radius: 0.2, slices: 16, stacks: 16 });
  
        // Initialize building appearance
        this.buildingAppearance = new CGFappearance(scene);
        this.buildingAppearance.setAmbient(0.3, 0.3, 0.3, 1);
        this.buildingAppearance.setDiffuse(...color, 1);
        this.buildingAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.buildingAppearance.setShininess(10.0);

        // Initialize light material for heliport
        this.lightMaterial = new CGFappearance(scene);
        this.lightMaterial.setAmbient(0.8, 0.0, 0.0, 1); 
        this.lightMaterial.setDiffuse(1.0, 0.0, 0.0, 1);
        this.lightMaterial.setSpecular(0.5, 0.5, 0.5, 1);
        this.lightMaterial.setShininess(50);

        // Apply texture if provided
        if (this.buildingTexture) {
            this.buildingAppearance.setTexture(this.buildingTexture);
            this.buildingAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    /**
     * Displays a box with options to omit specific faces
     * @param {Number} x - X position
     * @param {Number} y - Y position
     * @param {Number} z - Z position
     * @param {Number} sx - Width (X scale)
     * @param {Number} sy - Height (Y scale)
     * @param {Number} sz - Depth (Z scale)
     * @param {Object} omitFaces - Faces to omit (front, back, left, right, top, bottom)
     */
    displayBox(x, y, z, sx, sy, sz, omitFaces = {}) {
        this.buildingAppearance.apply();

        // Front face
        if (!omitFaces.front) {
            this.scene.pushMatrix();
            this.scene.translate(x, y, z + sz / 2);
            this.scene.scale(sx, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Back face
        if (!omitFaces.back) {
            this.scene.pushMatrix();
            this.scene.translate(x, y, z - sz / 2);
            this.scene.rotate(Math.PI, 0, 1, 0);
            this.scene.scale(sx, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Left face
        if (!omitFaces.left) {
            this.scene.pushMatrix();
            this.scene.translate(x - sx / 2, y, z);
            this.scene.rotate(-Math.PI / 2, 0, 1, 0);
            this.scene.scale(sz, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Right face
        if (!omitFaces.right) {
            this.scene.pushMatrix();
            this.scene.translate(x + sx / 2, y, z);
            this.scene.rotate(Math.PI / 2, 0, 1, 0);
            this.scene.scale(sz, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Top face
        if (!omitFaces.top) {
            this.scene.pushMatrix();
            this.scene.translate(x, y + sy / 2, z);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            this.scene.scale(sx, sz, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Bottom face
        if (!omitFaces.bottom) {
            this.scene.pushMatrix();
            this.scene.translate(x, y - sy / 2, z);
            this.scene.rotate(Math.PI / 2, 1, 0, 0);
            this.scene.scale(sx, sz, 1);
            this.quad.display();
            this.scene.popMatrix();
        }
    }

    /**
     * Displays a side building module with windows
     * @param {Number} x - X position 
     * @param {Number} floors - Number of floors
     * @param {Number} width - Width of module
     * @param {Number} depth - Depth of module
     * @param {Object} omitFaces - Faces to omit
     */
    displayModule(x, floors, width, depth, omitFaces = {}) {
        const height = floors * this.floorHeight;
        const depthDiff = this.depth - depth;
        const zOffset = -depthDiff / 2;

        // Display the main box
        this.displayBox(x, height / 2, zOffset, width, height, depth, omitFaces);

        // Add windows for each floor
        for (let i = 0; i < floors; i++) {
            const y = i * this.floorHeight + 0.5;

            for (let j = 0; j < this.windowsPerFloor; j++) {
                const xOffset = ((j + 0.5) - this.windowsPerFloor / 2) * (width / this.windowsPerFloor);

                this.scene.pushMatrix();
                this.scene.translate(x + xOffset, y, zOffset + depth / 2 + 0.01);
                this.scene.scale(0.5, 0.5, 1);
                this.window.display();
                this.scene.popMatrix();
            }
        }
    }

    /**
     * Displays the central module with door, sign, windows and heliport
     * @param {Number} t - Current time (for animations)
     * @param {Boolean} activeLights - Whether heliport lights are active
     * @param {String} heliState - Helicopter state ('taking_off', 'landing', etc)
     */
    displayCentralModule(t, activeLights, heliState) {
        const centralHeight = this.groundFloorHeight + 0.3 + this.numFloors * this.floorHeight;
        const centerY = centralHeight / 2;

        // Display main building box
        this.displayBox(0, centerY, 0, this.centralWidth, centralHeight, this.depth);

        // Display door
        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, this.depth / 2 + 0.01);
        this.scene.scale(1, 1.5, 1);
        this.doorTexture?.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Display building sign
        this.scene.pushMatrix();
        this.scene.translate(0, this.groundFloorHeight + 0.1, this.depth / 2 + 0.02);
        this.scene.scale(1.5, 0.5, 1);
        this.signTexture?.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Display windows for each floor
        for (let i = 0; i < this.numFloors; i++) {
            const y = this.groundFloorHeight + 0.3 + i * this.floorHeight + 0.5;

            for (let j = 0; j < this.windowsPerFloor; j++) {
                const xOffset = ((j + 0.5) - this.windowsPerFloor / 2) * (this.centralWidth / this.windowsPerFloor);

                this.scene.pushMatrix();
                this.scene.translate(xOffset, y, this.depth / 2 + 0.01);
                this.scene.scale(0.5, 0.5, 1);
                this.window.display();
                this.scene.popMatrix();
            }
        }

        // Display heliport on top
        this.scene.pushMatrix();
        this.scene.translate(0, centralHeight, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(this.centralWidth / 1.5, this.centralWidth / 1.5, 1);
        this.scene.gl.enable(this.scene.gl.POLYGON_OFFSET_FILL);
        this.scene.gl.polygonOffset(-1.0, -1.0);

        // Select heliport texture based on helicopter state
        const blinkOscillation = Math.sin(t * 0.009); // ou ajusta a frequência como quiseres
        const isBlinkOn = blinkOscillation > 0;

        if (activeLights && heliState === 'taking_off' && isBlinkOn) {
            this.heliportTextureUP?.bind(); 
        } else if (activeLights && heliState === 'landing' && isBlinkOn) {
            this.heliportTextureDown?.bind(); 
        } else {
            this.heliportTexture?.bind();
        }

        this.heliportCircle.display();
        this.scene.gl.disable(this.scene.gl.POLYGON_OFFSET_FILL);

        this.scene.pushMatrix();

        // Position heliport lights at corners
        const lightPositions = [
            { x: -this.centralWidth / 8, y: -this.centralWidth / 8, z: 0 },
            { x: this.centralWidth / 8, y: -this.centralWidth / 8, z: 0 },
            { x: -this.centralWidth / 8, y: this.centralWidth / 8, z: 0 },
            { x: this.centralWidth / 8, y: this.centralWidth / 8, z: 0 }
        ];

        // Display heliport lights
        for (let i = 0; i < 4; i++) {
            this.scene.pushMatrix();
            const pos = lightPositions[i];
            this.scene.translate(pos.x, pos.y, pos.z);
            this.scene.scale(0.5, 0.5, 1);

            // Animate light intensity if active
           let emissiveIntensity = activeLights ? 0.1 - 0.5 * blinkOscillation : 0;

            this.lightMaterial.setEmission(emissiveIntensity, emissiveIntensity, emissiveIntensity, 1);
            this.lightMaterial.apply();
    
            this.heliportLights.display();
            this.scene.popMatrix();
        }

        this.scene.popMatrix();
        this.scene.popMatrix();
    }

    /**
     * Displays the complete building
     * @param {Number} t - Current time (for animations)
     * @param {Boolean} active - Whether heliport lights are active
     * @param {String} heliState - Helicopter state
     */
    display(t, active, heliState) {
        this.scene.pushMatrix();
        this.scene.scale(2, 2, 2);

        const halfGap = (this.centralWidth + this.sideWidth) / 2;

        // Display left side module
        this.displayModule(-halfGap, this.numFloors, this.sideWidth, this.sideDepth, { right: true });

        // Display right side module
        this.displayModule(+halfGap, this.numFloors, this.sideWidth, this.sideDepth, { left: true });

        // Display central module with heliport
        this.displayCentralModule(t, active, heliState);

        this.scene.popMatrix();
    }

    /**
     * Updates the building texture
     * @param {CGFtexture} newTexture - New texture to apply
     */
    updateTexture(newTexture) {
        this.buildingTexture = newTexture;
        if (newTexture) {
            this.buildingAppearance.setTexture(newTexture);
            this.buildingAppearance.setTextureWrap('REPEAT', 'REPEAT');
        } else {
            this.buildingAppearance.setTexture(null);
        }
    }
}
