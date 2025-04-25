import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MySphere } from '../figures/MySphere.js';
import { MyRotor } from './MyRotor.js';
import { MyLandingBase } from './MyLandingBase.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';
import { MyCabin } from './MyCabin.js';


export class MyHeli extends CGFobject {
    constructor(scene) {
        super(scene);
        
        this.length = 10;
        this.width = this.length * 0.3;
        this.height = this.length * 0.5;
        
        this.mainBody = new MySphere(scene, {
            radius: this.width,
            slices: 32,
            stacks: 32
        });

        this.cabin = new MyCabin(scene, this.width);

        this.backWings = new MySphere(scene, {
            radius: this.width,
            slices: 16,
            stacks: 16
        });


        this.tail = new MyCone(scene, 16, this.width * 0.1, this.width * 0.02, true, true);

        this.helice = new MyRotor(scene, this.length/2, 5);
        
        this.landingBase = new MyLandingBase(scene, this.width * 0.7);
        
        this.bucket = new MyCone(scene, 16, this.width * 0.3, this.width * 0.2, true, true);

        this.rotorConnectorHeight = this.height * 0.25; 
        this.rotorConnector = new MyCone(scene, 16, this.width * 0.02, this.width * 0.02, true, true);
        this.topCylinder = new MyCone(scene, 16, this.width * 0.1, this.width * 0.1, true, true);
        
        this.topConnectBack = new MyCone(scene, 16, this.width * 0.09, this.width * 0.03, true, true);


        this.bodyMaterial = new CGFappearance(scene);
        this.bodyMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.bodyMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.bodyMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.bodyMaterial.setShininess(10);
        this.bodyMaterial.loadTexture('images/sign.png');

        this.glassMaterial = new CGFappearance(scene);
        this.glassMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.glassMaterial.setDiffuse(0.4, 0.4, 0.4, 0.7);
        this.glassMaterial.setSpecular(0.9, 0.9, 0.9, 1);
        this.glassMaterial.setShininess(100);

        
        this.rotorMaterial = new CGFappearance(scene);
        this.rotorMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.rotorMaterial.setDiffuse(0.2, 0.2, 0.2, 1);
        this.rotorMaterial.setSpecular(0.3, 0.3, 0.3, 1);
        this.rotorMaterial.setShininess(30);

        this.backWingsAngle = 0;

    }

    display() {
        this.scene.pushMatrix();
        //this.bodyMaterial.apply();
        this.scene.scale(1.5, 1, 0.7); 
        this.texture?.bind();
        this.mainBody.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, this.width/1.6, 0);
        this.scene.rotate(Math.PI/2 + Math.PI/15, 0, 0, 1);
        this.scene.scale(6, 6, 10);
        this.texture?.bind();
        this.topConnectBack.display();
        this.scene.popMatrix();


        // Cabin
        this.scene.pushMatrix();
        this.scene.translate(this.width, this.width/1.6, 0);
        this.cabin.display();
        this.scene.popMatrix();



        // tail 
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(-this.width, this.width/6, 0);
        this.scene.rotate(Math.PI/2, 0, 0, 1);
        this.scene.scale(5, 5, 5);
        this.texture?.bind();
        this.tail.display();
        
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        
        // Rotor tail
        this.scene.pushMatrix();
        this.scene.translate(0, 0, this.width * 0.3);
        this.scene.rotate(this.backWingsAngle, 0, 0, 1); // Added rotation
        this.scene.rotate(Math.PI/2, 1, 0, 0);
        this.scene.scale(0.015, 0.05, 0.1);
        this.texture?.bind();
        this.backWings.display();
        this.scene.popMatrix();
        
        this.scene.pushMatrix();
        this.scene.translate(0, 0, this.width * 0.3);
        this.scene.rotate(Math.PI/2, 0, 1, 0);
        this.scene.rotate(Math.PI/2, 0, 0, 1);
        this.scene.rotate(this.backWingsAngle, 0, 1, 0); // Added rotation
        this.scene.scale(0.015, 0.05, 0.1);
        this.texture?.bind();
        this.backWings.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
        this.scene.popMatrix();

        // top connector
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(0, this.height * 0.6, 0);
        this.scene.scale(1, this.rotorConnectorHeight, 1);
        this.texture?.bind();
        this.rotorConnector.display();
        this.scene.popMatrix();

        // top rotor
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6 + this.rotorConnectorHeight, 0);
        this.texture?.bind();
        this.helice.display();
        this.scene.popMatrix();

        // Top Cone/cylinder
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.35 + this.rotorConnectorHeight, 0);
        this.scene.scale(1.5, this.rotorConnectorHeight * 0.3, 1.5);
        this.texture?.bind();
        this.topCylinder.display();
        this.scene.popMatrix();

        // water
        this.scene.pushMatrix();
        this.scene.translate(0, -this.height * 2, 0);
        this.scene.rotate(Math.PI, 1, 0, 0);
        this.bucket.display();
        this.scene.popMatrix();

        // landing base
        this.scene.pushMatrix();
        this.scene.translate(0, -this.height * 0.7, 0);
        this.landingBase.display();
        this.scene.popMatrix();
    }

    update(t) {
        this.helice.update();
        this.backWingsAngle += 0.4;
    }
}