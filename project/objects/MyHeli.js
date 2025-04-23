import { CGFappearance, CGFobject, CGFtexture } from '../../lib/CGF.js';
import { MyCone } from '../figures/MyCone.js';
import { MySphere } from '../figures/MySphere.js';
import { MyRotor } from './MyRotor.js';
import { MyLandingGear } from './MyLandingGear.js';
import { MyUnitCubeQuad } from '../figures/MyUnitCubeQuad.js';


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

        this.cabin = new MySphere(scene, {
            radius: this.width * 0.8,
            slices: 32,
            stacks: 32
        });

        this.tail = new MyCone(scene, 16, this.width * 0.1, this.width * 0.05, true, true);

        this.mainRotor = new MyRotor(scene, this.length/2, 5);
        this.tailRotor = new MyRotor(scene, this.width * 0.5, 2);
        
        this.landingGear = new MyLandingGear(scene, this.width * 0.7);
        
        this.bucket = new MyCone(scene, 16, this.width * 0.3, this.width * 0.2, true, true);

        this.rotorConnectorHeight = this.height * 0.25; 
        this.rotorConnector = new MyCone(scene, 16, this.width * 0.02, this.width * 0.02, true, true);
        this.topCone = new MyCone(scene, 16, this.width * 0.1, this.width * 0.1, true, true);
        
        this.bodyMaterial = new CGFappearance(scene);
        this.bodyMaterial.setAmbient(0.2, 0.2, 0.2, 1);
        this.bodyMaterial.setDiffuse(0.8, 0.8, 0.8, 1);
        this.bodyMaterial.setSpecular(0.4, 0.4, 0.4, 1);
        this.bodyMaterial.setShininess(10);
        this.bodyMaterial.loadTexture('images/helicopter_body.jpg');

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

        

        this.mainRotorAngle = 0;
        this.tailRotorAngle = 0;
    }

    display() {
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.scale(1.3, 1, 1); 
        this.mainBody.display();
        this.scene.popMatrix();

        // Cabin
        this.scene.pushMatrix();
        this.glassMaterial.apply();
        this.scene.translate(this.width * 0.6, 0, 0);
        this.scene.scale(1.0, 1.0, 1);
        this.cabin.display();
        this.scene.popMatrix();

        // tail 
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(-this.width + this.width/3, this.width/3, 0);
        this.scene.rotate(Math.PI/2, 0, 0, 1);
        this.scene.scale(5, 7, 3);
        this.tail.display();
        
        this.scene.pushMatrix();
        this.scene.rotate(-Math.PI/2, 1, 0, 0);
        
        // Rotor tail
        this.scene.pushMatrix();
        this.scene.translate(0, 0, this.width * 0.34);
        this.scene.rotate(Math.PI/2, 1, 0, 0);
        this.scene.scale(0.2, 0.2, 0.2);
        this.tailRotor.display();
        this.scene.popMatrix();
        
        this.scene.popMatrix();
        this.scene.popMatrix();

        // top connector
        this.scene.pushMatrix();
        this.bodyMaterial.apply();
        this.scene.translate(0, this.height * 0.6, 0);
        this.scene.scale(1, this.rotorConnectorHeight, 1);
        this.rotorConnector.display();
        this.scene.popMatrix();

        // top rotor
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.6 + this.rotorConnectorHeight, 0);
        this.mainRotor.display();
        this.scene.popMatrix();

        // Top Cone/cylinder
        this.scene.pushMatrix();
        this.scene.translate(0, this.height * 0.35 + this.rotorConnectorHeight, 0);
        this.scene.scale(1.5, this.rotorConnectorHeight * 0.3, 1.5);
        this.topCone.display();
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
        this.landingGear.display();
        this.scene.popMatrix();
    }

    update(t) {
        this.mainRotor.update();
        this.tailRotor.update();
    }
}