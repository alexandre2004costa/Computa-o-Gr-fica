import { CGFobject, CGFappearance } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';
import { MyWindow } from './MyWindow.js';

export class MyBuilding extends CGFobject {
    constructor(scene, totalWidth, numFloors, windowsPerFloor, windowTexture, color) {
        super(scene);

        this.scene = scene;
        this.totalWidth = totalWidth;
        this.numFloors = numFloors;
        this.windowsPerFloor = windowsPerFloor;

        this.centralFloors = numFloors + 1;
        this.centralWidth = totalWidth / 3;
        this.sideWidth = this.centralWidth * 0.75;

        this.depth = this.centralWidth;

        this.window = new MyWindow(scene, windowTexture);
        this.quad = new MyQuad(scene);

        this.buildingAppearance = new CGFappearance(scene);
        this.buildingAppearance.setAmbient(0.3, 0.3, 0.3, 1);
        this.buildingAppearance.setDiffuse(...color, 1);
        this.buildingAppearance.setSpecular(0.1, 0.1, 0.1, 1);
        this.buildingAppearance.setShininess(10.0);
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

        // Left
        this.scene.pushMatrix();
        this.scene.translate(x - sx / 2, y, z);
        this.scene.rotate(-Math.PI / 2, 0, 1, 0);
        this.scene.scale(sz, sy, 1);
        this.quad.display();
        this.scene.popMatrix();

        // Right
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

        // Base
        this.scene.pushMatrix();
        this.scene.translate(x, y - sy / 2, z);
        this.scene.rotate(Math.PI / 2, 1, 0, 0);
        this.scene.scale(sx, sz, 1);
        this.quad.display();
        this.scene.popMatrix();
    }

    displayModule(x, floors, width) {
        const floorHeight = 1;
        const height = floors * floorHeight;

        this.displayBox(x, height / 2, 0, width, height, this.depth);

        // Janelas
        for (let i = 0; i < floors; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();

                let y = i + 0.5;
                let z = this.depth / 2 + 0.01;
                let xOffset = ((j + 0.5) - this.windowsPerFloor / 2) * (width / this.windowsPerFloor);
                this.scene.translate(x + xOffset, y, z);
                this.scene.scale(0.5, 0.5, 1);
                this.window.display();

                this.scene.popMatrix();
            }
        }
    }

    displayCentralModule() {
        const floorHeight = 1;
        const floors = this.centralFloors;
        const width = this.centralWidth;
        const height = floors * floorHeight;

        this.displayBox(0, height / 2, 0, width, height, this.depth);

        // Door
        this.scene.pushMatrix();
        this.scene.translate(0, 0.5, this.depth / 2 + 0.01);
        this.scene.scale(1, 1, 1);
        this.scene.setDefaultAppearance();
        this.quad.display(); // Pode ser substituído por textura da porta
        this.scene.popMatrix();

        // Letreiro
        this.scene.pushMatrix();
        this.scene.translate(0, 1.5, this.depth / 2 + 0.01);
        this.scene.scale(1.5, 0.5, 1);
        this.scene.setDefaultAppearance();
        this.quad.display(); // Pode ser substituído por textura do letreiro "BOMBEIROS"
        this.scene.popMatrix();

        // Windows
        for (let i = 1; i < floors; i++) {
            for (let j = 0; j < this.windowsPerFloor; j++) {
                this.scene.pushMatrix();

                let y = i + 0.5;
                let z = this.depth / 2 + 0.01;
                let xOffset = ((j + 0.5) - this.windowsPerFloor / 2) * (width / this.windowsPerFloor);
                this.scene.translate(xOffset, y, z);
                this.scene.scale(0.5, 0.5, 1);
                this.window.display();

                this.scene.popMatrix();
            }
        }

        // Heliporto 
        this.scene.pushMatrix();
        this.scene.translate(0, height, 0);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.scene.setDefaultAppearance();
        this.quad.display(); // Pode ser substituído por textura do heliporto
        this.scene.popMatrix();
    }

    display() {
        // Módulo esquerdo
        this.displayModule(-this.centralWidth, this.numFloors, this.sideWidth);
        // Módulo direito
        this.displayModule(this.centralWidth, this.numFloors, this.sideWidth);
        // Módulo central
        this.displayCentralModule();
    }
}
