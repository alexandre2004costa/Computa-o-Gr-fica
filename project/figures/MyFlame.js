import { CGFobject } from '../../lib/CGF.js';
import { MyCone } from './MyCone.js';

export class MyFlame extends CGFobject {
    constructor(scene) {
        super(scene);

        this.centralCone = new MyCone(scene, 8, 1.0, 0.1, false, false, 1.5); 
        this.leftCone = new MyCone(scene, 8, 0.8, 0.1, false, false, 1.0);    
        this.rightCone = new MyCone(scene, 8, 0.8, 0.3, false, false, 1.0);   
        
    }

    display() {
        const s = this.scene;

        s.pushMatrix();
        s.translate(0, 0, 0);
        s.setAmbient(1.0, 1.0, 0.0, 1.0); 
        this.centralCone.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(-0.25, 0.3, 0);
        s.rotate(Math.PI / 6, 0, 0, 1); 
        s.setAmbient(1.0, 0.5, 0.0, 1.0); 
        this.leftCone.display();
        s.popMatrix();

        s.pushMatrix();
        s.translate(0.25, 0.3, 0);
        s.rotate(-Math.PI / 6, 0, 0, 1); 
        s.setAmbient(1.0, 0.3, 0.0, 1.0); 
        this.rightCone.display();
        s.popMatrix();

    }
}


