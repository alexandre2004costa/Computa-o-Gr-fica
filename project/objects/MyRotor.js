import { CGFobject, CGFappearance } from '../../lib/CGF.js';
import { MyQuad } from '../figures/MyQuad.js';
import { MySphere } from '../figures/MySphere.js';

export class MyRotor extends CGFobject {
    constructor(scene, size, numBlades = 4) {
        super(scene);
        
        this.size = size;
        this.numBlades = numBlades;
        
        this.hub = new MySphere(scene, {
            radius: size * 0.03,
            slices: 16,
            stacks: 16
        });
        
        this.blade = new MyQuad(scene);
        
        this.material = new CGFappearance(scene);
        this.material.setAmbient(0.1, 0.1, 0.1, 1);
        this.material.setDiffuse(0.2, 0.2, 0.2, 1);
        this.material.setSpecular(0.3, 0.3, 0.3, 1);
        this.material.setShininess(30);
        
        this.angle = 0;
    }

    display() {
        this.material.apply();
        
        this.hub.display();
        
        this.scene.pushMatrix();
        this.scene.rotate(this.angle, 0, 1, 0);
        
        for(let i = 0; i < this.numBlades; i++) {
            this.scene.pushMatrix();
            this.scene.rotate(i * 2*Math.PI/this.numBlades, 0, 1, 0);
            this.scene.translate(this.size/2, 0, 0);
            
            this.scene.rotate(Math.PI/2, 1, 0, 0);
            this.scene.scale(this.size , this.size*0.1, this.size);
            
            // Front
            this.blade.display();
            
            // Back
            this.scene.pushMatrix();
            this.scene.rotate(Math.PI, 0, 1, 0);
            this.blade.display();
            this.scene.popMatrix();
            
            this.scene.popMatrix();
        }
        
        this.scene.popMatrix();
    }

    update() {
        this.angle += 0.3;
    }
}