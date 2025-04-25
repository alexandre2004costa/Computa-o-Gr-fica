import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MySphere } from '../figures/MySphere.js';

export class MyCabin extends CGFobject {
    constructor(scene, width) {
        super(scene);
        this.width = width;

        // Cabin using cubes
        this.cabin = new MyUnitCubeQuad(scene);

        this.front = new MySphere(scene, {
            radius: this.width/3,
            slices: 16,
            stacks: 16
        });


        // Body material
        this.bodyMaterial = new CGFappearance(scene);
        this.bodyMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.bodyMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.bodyMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.bodyMaterial.setShininess(10);
    }

    setTexture(texture) {
        this.texture = texture;
    }

    display() {


        // Top
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.scale(5, 2, 3.5);
        this.scene.rotate(-Math.PI/16, 0, 0, 1);
        this.texture?.bind();
        this.cabin.display();
        this.scene.popMatrix();

        // 2top
        this.scene.pushMatrix();
        this.scene.translate(this.width/1.6, -this.width/5, 0);
        this.scene.scale(5, 2, 3.5);
        this.scene.rotate(-Math.PI/3, 0, 0, 1);
        this.texture?.bind();
        this.cabin.display();
        this.scene.popMatrix();

        // 2bottom 
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(this.width/1.15, -this.width/1.6, 0);
        this.scene.scale(5, 2, 3.5);
        this.texture?.bind();
        this.cabin.display();
        this.scene.popMatrix();

        // Bottom 
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(this.width/1.1, -this.width/1.05, 0);
        this.scene.rotate(Math.PI/16, 0, 0, 1);
        this.scene.scale(5, 1, 3.5);
        this.texture?.bind();
        this.cabin.display();
        this.scene.popMatrix();

        // Front

        this.scene.pushMatrix();
        this.scene.translate(this.width*1.5, -this.width/1.5, 0);
        this.scene.scale(2.5, 1, 1.7);
        this.front.display();
        this.scene.popMatrix();
    }
}