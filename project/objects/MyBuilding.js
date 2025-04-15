import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyQuad } from '../figures/MyQuad.js';
import { MyWindow } from './MyWindow.js';
import { MyCircle } from '../figures/MyCircle.js';

export class MyBuilding extends CGFobject {
    constructor(scene, totalWidth, numFloors, windowsPerFloor, windowTexture, color, signTexture, doorTexture, heliportTexture, buildingTexture) {
        super(scene);

        this.scene = scene;
        this.totalWidth = totalWidth;
        this.numFloors = numFloors;
        this.windowsPerFloor = windowsPerFloor;
        this.signTexture = signTexture;
        this.doorTexture = doorTexture;
        this.heliportTexture = heliportTexture;
        this.buildingTexture = buildingTexture; 
        this.heliportCircle = new MyCircle(scene, 40);

        this.centralFloors = numFloors + 2;
        this.centralWidth = totalWidth / 3;
        this.sideWidth = this.centralWidth * 0.75;

        this.depth = this.centralWidth;
        this.sideDepth = this.depth * 0.8;

        this.window = new MyWindow(scene, windowTexture);
        this.quad = new MyQuad(scene);

        this.buildingAppearance = new CGFappearance(scene);
        this.buildingAppearance.setAmbient(0.3, 0.3, 0.3, 1);
        this.buildingAppearance.setDiffuse(...color, 1);
        this.buildingAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.buildingAppearance.setShininess(10.0);
        
        if (this.buildingTexture) {
            this.buildingAppearance.setTexture(this.buildingTexture);
            this.buildingAppearance.setTextureWrap('REPEAT', 'REPEAT');
        }
    }

    displayBox(x, y, z, sx, sy, sz) {
        this.buildingAppearance.apply();

        // Front
        this.scene.pushMatrix();
        this.scene.translate(x, y, z + sz / 2);
        this.scene.scale(sx, sy, 1);
        this.quad.display();
        this.scene.popMatrix();

        // Back
        this.scene.pushMatrix();
        this.scene.translate(x, y, z - sz / 2);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.scene.scale(sx, sy, 1);
        this.quad.display();
        this.scene.popMatrix();

        // Sides
        this.scene.pushMatrix();
        this.scene.translate(x - sx / 2, y, z);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.scene.scale(sz, sy, 1);
        this.quad.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(x + sx / 2, y, z);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
        this.scene.scale(sz, sy, 1);
        this.quad.display();
        this.scene.popMatrix();

        // Top
        this.scene.pushMatrix();
        this.scene.translate(x, y + sy / 2, z);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(sx, sz, 1);
        this.quad.display();
        this.scene.popMatrix();

        // Bottom
        this.scene.pushMatrix();
        this.scene.translate(x, y - sy / 2, z);
        this.scene.rotate(Math.PI / 2, 1, 0, 0);
        this.scene.scale(sx, sz, 1);
        this.quad.display();
        this.scene.popMatrix();
    }

    displayModule(x, floors, width, depth, isLeft) {
        const floorHeight = 1;
        const height = floors * floorHeight;

        const depthDiff = this.depth - depth;
        const zOffset = -depthDiff / 2;

        this.displayBox(x, height / 2, zOffset, width, height, depth);

        for (let i = 0; i < floors; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();

                let y = i + 0.5;
                let z = zOffset + depth / 2 + 0.01;
                let xOffset = ((j + 0.5) - this.windowsPerFloor / 2) * (width / this.windowsPerFloor);
                this.scene.translate(x + xOffset, y, z);
                this.scene.scale(0.5, 0.5, 1);
                this.window.display();

                this.scene.popMatrix();
            }
        }
    }

    displayCentralModule() {
        const groundFloorHeight = 1.7;
        const upperFloors = this.centralFloors - 1;
        const totalHeight = groundFloorHeight + upperFloors - 0.5;

        this.displayBox(0, totalHeight / 2, 0, this.centralWidth, totalHeight, this.depth);

        // Door
        this.scene.pushMatrix();
        this.scene.translate(0, 0.75, this.depth / 2 + 0.01);
        this.scene.scale(1, 1.5, 1);
        this.doorTexture?.bind();
        this.quad.display();
        this.scene.popMatrix();

        // Sign
        this.scene.pushMatrix();
        this.scene.translate(0, groundFloorHeight + 0.2, this.depth / 2 + 0.02);
        this.scene.scale(1.5, 0.5, 1);
        this.signTexture?.bind(); 
        this.quad.display();
        this.scene.popMatrix();

        // Windows
        const numWindowRows = 3;
        for (let i = 0; i < numWindowRows; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();

                let y = groundFloorHeight + 0.5 + i + 0.5;
                let z = this.depth / 2 + 0.01;
                let xOffset = ((j + 0.5) - this.windowsPerFloor / 2) * (this.centralWidth / this.windowsPerFloor);
                this.scene.translate(xOffset, y, z);
                this.scene.scale(0.5, 0.5, 1);
                this.window.display();

                this.scene.popMatrix();
            }
        }

        // Heliport
        this.scene.pushMatrix();
        this.scene.translate(0, totalHeight, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.scale(this.centralWidth/1.5, this.centralWidth/1.5, 1);

        this.scene.gl.enable(this.scene.gl.POLYGON_OFFSET_FILL);
        this.scene.gl.polygonOffset(-1.0, -1.0); 

        this.heliportTexture?.bind(); 
        this.heliportCircle.display();

        this.scene.gl.disable(this.scene.gl.POLYGON_OFFSET_FILL);

        this.scene.popMatrix();

    }

    display() {
        this.scene.pushMatrix();
        this.scene.scale(2,2,2);
        const halfGap = (this.centralWidth + this.sideWidth) / 2;

        this.displayModule(-halfGap, this.numFloors, this.sideWidth, this.sideDepth, true);
        this.displayModule(halfGap, this.numFloors, this.sideWidth, this.sideDepth, false);

        this.displayCentralModule();
        this.scene.popMatrix();
    }
}
