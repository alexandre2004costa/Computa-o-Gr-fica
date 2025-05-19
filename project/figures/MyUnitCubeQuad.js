import {CGFobject} from '../../lib/CGF.js';
import {MyQuad} from './MyQuad.js';

export class MyUnitCubeQuad extends CGFobject {
    constructor(scene, top, front, right, back, left, bottom, drawTop = true, drawFront = true, 
        drawRight = true, drawBack = true, drawLeft = true, drawBottom = true) {
        super(scene);
        this.quad1 = new MyQuad(scene);

        this.topTexture = top;
        this.frontTexture = front;
        this.rightTexture = right;
        this.backTexture = back;
        this.leftTexture = left;
        this.bottomTexture = bottom;
        this.drawTop = drawTop;
        this.drawFront = drawFront;
        this.drawRight = drawRight;
        this.drawBack = drawBack;
        this.drawLeft = drawLeft;
        this.drawBottom = drawBottom;
    }

    display(filter){

        // Front
        if (this.drawFront) {
            this.scene.pushMatrix();
            this.scene.translate(0, 0, 0.5);
            this.quad1.display();
            this.scene.popMatrix();
        }

        // Left
        if (this.drawLeft) {
            this.scene.pushMatrix();
            this.scene.translate(0, 0.5, 0);
            this.scene.rotate(-Math.PI/2, 1, 0, 0);  
            this.quad1.display();
            this.scene.popMatrix();
        }
        

        //Bottom
        if (this.drawBottom){
            this.scene.pushMatrix();
            this.scene.translate(0, -0.5, 0);
            this.scene.rotate(Math.PI/2, 1, 0, 0);  
            this.quad1.display();
            this.scene.popMatrix();
        }
    

        //Top
        if (this.drawTop){
            this.scene.pushMatrix();
            this.scene.translate(0, 0, -0.5);
            this.scene.rotate(Math.PI, 0, 1, 0);   
            this.quad1.display();
            this.scene.popMatrix();
        }
        

        //Back
        if (this.drawBack){
            this.scene.pushMatrix();
            this.scene.translate(-0.5, 0, 0);
            this.scene.rotate(-Math.PI/2, 0, 1, 0);  
            this.quad1.display();
            this.scene.popMatrix();
        }
        

        //Right
        if (this.drawRight){
            this.scene.pushMatrix();
            this.scene.translate(0.5, 0, 0);
            this.scene.rotate(Math.PI/2, 0, 1, 0);  
            this.quad1.display();
            this.scene.popMatrix();
        }
        
    }
}

