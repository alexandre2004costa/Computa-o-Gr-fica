import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyQuad } from '../figures/MyQuad.js';
import { MyWindow } from './MyWindow.js';
import { MyCircle } from '../figures/MyCircle.js';
import { MySphere } from '../figures/MySphere.js';

export class MyBuilding extends CGFobject {
    constructor(scene, totalWidth, numFloors, windowsPerFloor, windowTexture, color, signTexture, 
    doorTexture, heliportTexture, heliportTextureUP, heliportTextureDown, buildingTexture) {
        super(scene);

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

        this.heliportCircle = new MyCircle(scene, 40);
        this.window = new MyWindow(scene, windowTexture);
        this.quad = new MyQuad(scene);

        this.centralWidth = totalWidth / 3;
        this.sideWidth = this.centralWidth * 0.75;
        this.depth = this.centralWidth;
        this.sideDepth = this.depth * 0.8;
        this.floorHeight = 1;
        this.groundFloorHeight = 1.7;
        this.blinkInterval = 250; 

        this.heliportLights = new MySphere(scene, { radius: 0.2, slices: 16, stacks: 16 });
  

        this.buildingAppearance = new CGFappearance(scene);
        this.buildingAppearance.setAmbient(0.3, 0.3, 0.3, 1);
        this.buildingAppearance.setDiffuse(...color, 1);
        this.buildingAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.buildingAppearance.setShininess(10.0);

        this.lightMaterial = new CGFappearance(scene);
        this.lightMaterial.setAmbient(0.8, 0.0, 0.0, 1); 
        this.lightMaterial.setDiffuse(1.0, 0.0, 0.0, 1);
        this.lightMaterial.setSpecular(0.5, 0.5, 0.5, 1);
        this.lightMaterial.setShininess(50);

        if (this.buildingTexture) {
            this.buildingAppearance.setTexture(this.buildingTexture);
            this.buildingAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    displayBox(x, y, z, sx, sy, sz, omitFaces = {}) {
        this.buildingAppearance.apply();

        // Front
        if (!omitFaces.front) {
            this.scene.pushMatrix();
            this.scene.translate(x, y, z + sz / 2);
            this.scene.scale(sx, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Back
        if (!omitFaces.back) {
            this.scene.pushMatrix();
            this.scene.translate(x, y, z - sz / 2);
            this.scene.rotate(Math.PI, 0, 1, 0);
            this.scene.scale(sx, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Left
        if (!omitFaces.left) {
            this.scene.pushMatrix();
            this.scene.translate(x - sx / 2, y, z);
            this.scene.rotate(-Math.PI / 2, 0, 1, 0);
            this.scene.scale(sz, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Right
        if (!omitFaces.right) {
            this.scene.pushMatrix();
            this.scene.translate(x + sx / 2, y, z);
            this.scene.rotate(Math.PI / 2, 0, 1, 0);
            this.scene.scale(sz, sy, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Top
        if (!omitFaces.top) {
            this.scene.pushMatrix();
            this.scene.translate(x, y + sy / 2, z);
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            this.scene.scale(sx, sz, 1);
            this.quad.display();
            this.scene.popMatrix();
        }

        // Bottom
        if (!omitFaces.bottom) {
            this.scene.pushMatrix();
            this.scene.translate(x, y - sy / 2, z);
            this.scene.rotate(Math.PI / 2, 1, 0, 0);
            this.scene.scale(sx, sz, 1);
            this.quad.display();
            this.scene.popMatrix();
        }
    }

    displayModule(x, floors, width, depth, omitFaces = {}) {
        const height = floors * this.floorHeight;
        const depthDiff = this.depth - depth;
        const zOffset = -depthDiff / 2;

        this.displayBox(x, height / 2, zOffset, width, height, depth, omitFaces);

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

    displayCentralModule(t, activeLights, heliState) {
        const centralHeight = this.groundFloorHeight + 0.3 + this.numFloors * this.floorHeight;
        const centerY = centralHeight / 2;

        this.displayBox(0, centerY, 0, this.centralWidth, centralHeight, this.depth);

        // Door 
        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, this.depth / 2 + 0.01);
        this.scene.scale(1, 1.5, 1);
        this.doorTexture?.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Sign
        this.scene.pushMatrix();
        this.scene.translate(0, this.groundFloorHeight + 0.1, this.depth / 2 + 0.02);
        this.scene.scale(1.5, 0.5, 1);
        this.signTexture?.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Windows 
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

        // Heliport
        this.scene.pushMatrix();
        this.scene.translate(0, centralHeight, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(this.centralWidth / 1.5, this.centralWidth / 1.5, 1);
        this.scene.gl.enable(this.scene.gl.POLYGON_OFFSET_FILL);
        this.scene.gl.polygonOffset(-1.0, -1.0);

        const isBlinkOn = Math.floor(t / this.blinkInterval) % 2 === 0;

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

        const lightPositions = [
            { x: -this.centralWidth / 8, y: -this.centralWidth / 8, z: 0 },
            { x: this.centralWidth / 8, y: -this.centralWidth / 8, z: 0 },
            { x: -this.centralWidth / 8, y: this.centralWidth / 8, z: 0 },
            { x: this.centralWidth / 8, y: this.centralWidth / 8, z: 0 }
        ];

        for (let i = 0; i < 4; i++) {
            this.scene.pushMatrix();
            const pos = lightPositions[i];
            this.scene.translate(pos.x, pos.y, pos.z);
            this.scene.scale(0.5,0.5,1);

            var emissiveIntensity = 0;
            if (activeLights) emissiveIntensity = 0.1 - 0.5 * Math.sin(t * 0.009);

            this.lightMaterial.setEmission(emissiveIntensity, emissiveIntensity, emissiveIntensity, 1);
            this.lightMaterial.apply();
    

            this.heliportLights.display();
            this.scene.popMatrix();
        }

        this.scene.popMatrix();
        this.scene.popMatrix();
    }

    display(t, active, heliState) {
        this.scene.pushMatrix();
        this.scene.scale(2, 2, 2);

        const halfGap = (this.centralWidth + this.sideWidth) / 2;

        // Left module 
        this.displayModule(-halfGap, this.numFloors, this.sideWidth, this.sideDepth, { right: true });

        // Right module 
        this.displayModule(+halfGap, this.numFloors, this.sideWidth, this.sideDepth, { left: true });

        // Central module
        this.displayCentralModule(t, active, heliState);

        this.scene.popMatrix();
    }
}
