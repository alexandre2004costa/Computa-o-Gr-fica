import { CGFappearance, CGFobject } from '../../lib/CGF.js';
import { MySphere } from '../figures/MySphere.js';

export class MyPanoram extends CGFobject {
    constructor(scene, texture) {
        super(scene);
        
        this.sphere = new MySphere(scene, {
            radius: 200,
            slices: 50, 
            stacks: 50,
            inside: true
        });

        this.material = new CGFappearance(scene);
        this.material.setEmission(1, 1, 1, 1);
        this.material.setTexture(texture);
    }

    display() {
        this.scene.pushMatrix();
        this.material.apply();
        const pos = this.scene.camera.position;
        this.scene.translate(pos[0], pos[1], pos[2]);
        this.sphere.display();
        this.scene.popMatrix();
    }
}   