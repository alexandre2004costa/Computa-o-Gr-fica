import { CGFobject } from '../../lib/CGF.js';
import { MyCylinder } from './MyCylinder.js';
import { MyCircle } from './MyCircle.js';

export class MyCylinderWithBase extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        
        this.body = new MyCylinder(scene, slices, stacks);
        this.bottomCap = new MyCircle(scene, slices);
        this.topCap = new MyCircle(scene, slices);
    }
    
    display() {
        this.scene.pushMatrix();
        this.body.display();
        this.scene.popMatrix();
    
        this.scene.pushMatrix();
        this.scene.translate(0, 0, 0);            
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);  
        this.scene.scale(2, 2, 1);                 
        this.bottomCap.display();
        this.scene.popMatrix();
    
        this.scene.pushMatrix();
        this.scene.translate(0, 1, 0);            
        this.scene.rotate(-Math.PI / 2, 1, 0, 0); 
        this.scene.scale(2, 2, 1);                 
        this.topCap.display();
        this.scene.popMatrix();
    }
    
}